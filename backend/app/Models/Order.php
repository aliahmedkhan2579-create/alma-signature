<?php
namespace App\Models;

use PDO;
use Exception;

class Order {
    public static function create(array $orderData, array $cartItems): array {
        $db = Database::getConnection();
        
        // 1. Validate customer and city
        $city = trim($orderData['city'] ?? '');
        if (empty($city)) {
            throw new Exception("City is required for delivery calculation.");
        }
        
        $customerName = trim($orderData['customer_name'] ?? '');
        $customerPhone = trim($orderData['customer_phone'] ?? '');
        $shippingAddress = trim($orderData['shipping_address'] ?? '');
        
        if (empty($customerName) || empty($customerPhone) || empty($shippingAddress)) {
            throw new Exception("Customer name, phone, and delivery address are required.");
        }
        
        if (empty($cartItems)) {
            throw new Exception("Your shopping cart is empty.");
        }
        
        // 2. Fetch delivery rate setting
        $deliveryFee = 250.00; // Default for non-Karachi
        $karachiSetting = Setting::get('delivery_fee_karachi', '0');
        $otherSetting = Setting::get('delivery_fee_other', '250');
        
        if (strcasecmp($city, 'karachi') === 0) {
            $deliveryFee = (float)$karachiSetting;
        } else {
            $deliveryFee = (float)$otherSetting;
        }
        
        // 3. Compute Subtotal securely from Database & Eligible Bundle Quantity
        $subtotal = 0.00;
        $totalEligibleQty = 0;
        $validatedItems = [];
        
        foreach ($cartItems as $item) {
            $productId = (int)($item['id'] ?? $item['product_id'] ?? 0);
            $qty = max(1, (int)($item['quantity'] ?? 1));
            
            $stmt = $db->prepare("SELECT id, title, price, stock_quantity FROM products WHERE id = :id");
            $stmt->execute([':id' => $productId]);
            $prod = $stmt->fetch();
            
            if (!$prod) {
                throw new Exception("Product ID #{$productId} is invalid or no longer available.");
            }
            
            if ($prod['stock_quantity'] < $qty) {
                throw new Exception("Insufficient stock for '{$prod['title']}'. Only {$prod['stock_quantity']} units available.");
            }
            
            $itemPrice = (float)$prod['price'];
            $lineSubtotal = $itemPrice * $qty;
            $subtotal += $lineSubtotal;
            $totalEligibleQty += $qty;
            
            $validatedItems[] = [
                'product_id' => $prod['id'],
                'product_title' => $prod['title'],
                'price' => $itemPrice,
                'quantity' => $qty,
                'subtotal' => $lineSubtotal
            ];
        }

        // Server-side Bundle Offer calculation (max 1 bundle discount per order, never stackable)
        $discountAmount = 0.00;
        $bundleTier = null;
        if ($totalEligibleQty >= 3) {
            $discountAmount = min(700.00, $subtotal);
            $bundleTier = '3-Perfume Bundle (Rs. 700 Off)';
        } elseif ($totalEligibleQty === 2) {
            $discountAmount = min(400.00, $subtotal);
            $bundleTier = '2-Perfume Bundle (Rs. 400 Off)';
        }

        $discountedSubtotal = max(0.00, $subtotal - $discountAmount);
        $totalAmount = $discountedSubtotal + $deliveryFee;
        $orderNumber = 'ALMA-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -5));
        $paymentMethod = in_array($orderData['payment_method'] ?? 'cod', ['cod', 'bank_transfer']) ? $orderData['payment_method'] : 'cod';
        $userId = !empty($orderData['user_id']) ? (int)$orderData['user_id'] : null;
        $bankRef = !empty($orderData['bank_payment_reference']) ? trim($orderData['bank_payment_reference']) : null;
        $userNotes = !empty($orderData['notes']) ? trim($orderData['notes']) : '';
        $bundleNote = $discountAmount > 0 ? "Bundle Applied: {$bundleTier} (-Rs. " . number_format($discountAmount, 0) . ")" : '';
        $notes = trim(implode(' | ', array_filter([$userNotes, $bundleNote]))) ?: null;
        
        // Begin Transaction
        $db->beginTransaction();
        
        try {
            $orderStmt = $db->prepare("INSERT INTO orders 
                (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, city, subtotal, delivery_fee, total_amount, payment_method, payment_status, order_status, bank_payment_reference, notes) 
                VALUES (:onum, :uid, :cname, :cemail, :cphone, :addr, :city, :sub, :fee, :total, :pmethod, :pstatus, :ostatus, :bref, :notes)");
                
            $orderStmt->execute([
                ':onum' => $orderNumber,
                ':uid' => $userId,
                ':cname' => $customerName,
                ':cemail' => $orderData['customer_email'] ?? null,
                ':cphone' => $customerPhone,
                ':addr' => $shippingAddress,
                ':city' => $city,
                ':sub' => $subtotal,
                ':fee' => $deliveryFee,
                ':total' => $totalAmount,
                ':pmethod' => $paymentMethod,
                ':pstatus' => 'pending',
                ':ostatus' => 'pending',
                ':bref' => $bankRef,
                ':notes' => $notes
            ]);
            
            $orderId = (int)$db->lastInsertId();
            
            // Insert Items & Deduct Stock
            $itemStmt = $db->prepare("INSERT INTO order_items (order_id, product_id, product_title, price, quantity, subtotal) 
                                      VALUES (:oid, :pid, :ptitle, :price, :qty, :sub)");
            $stockStmt = $db->prepare("UPDATE products SET stock_quantity = stock_quantity - :qty, 
                                       stock_status = IF(stock_quantity - :qty2 <= 0, 'outofstock', 'instock') 
                                       WHERE id = :pid");
                                       
            foreach ($validatedItems as $vItem) {
                $itemStmt->execute([
                    ':oid' => $orderId,
                    ':pid' => $vItem['product_id'],
                    ':ptitle' => $vItem['product_title'],
                    ':price' => $vItem['price'],
                    ':qty' => $vItem['quantity'],
                    ':sub' => $vItem['subtotal']
                ]);
                
                $stockStmt->execute([
                    ':qty' => $vItem['quantity'],
                    ':qty2' => $vItem['quantity'],
                    ':pid' => $vItem['product_id']
                ]);
            }
            
            $db->commit();
            
            return [
                'id' => $orderId,
                'order_number' => $orderNumber,
                'customer_name' => $customerName,
                'city' => $city,
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'total_amount' => $totalAmount,
                'payment_method' => $paymentMethod,
                'order_status' => 'pending',
                'items' => $validatedItems
            ];
            
        } catch (Exception $e) {
            $db->rollBack();
            throw $e;
        }
    }

    public static function findByNumber(string $orderNumber): ?array {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM orders WHERE order_number = :onum LIMIT 1");
        $stmt->execute([':onum' => $orderNumber]);
        $order = $stmt->fetch();
        if (!$order) return null;
        
        $itemStmt = $db->prepare("SELECT oi.*, p.thumbnail FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = :oid");
        $itemStmt->execute([':oid' => $order['id']]);
        $order['items'] = $itemStmt->fetchAll();
        
        $order['subtotal'] = (float)$order['subtotal'];
        $order['delivery_fee'] = (float)$order['delivery_fee'];
        $order['total_amount'] = (float)$order['total_amount'];
        
        return $order;
    }

    public static function all(?string $status = null, ?string $search = null): array {
        $db = Database::getConnection();
        $sql = "SELECT * FROM orders";
        $where = [];
        $params = [];
        
        if ($status && $status !== 'all') {
            $where[] = "order_status = :status";
            $params[':status'] = $status;
        }
        if ($search) {
            $where[] = "(order_number LIKE :search OR customer_name LIKE :search OR customer_phone LIKE :search OR city LIKE :search)";
            $params[':search'] = '%' . $search . '%';
        }
        
        if (!empty($where)) {
            $sql .= " WHERE " . implode(' AND ', $where);
        }
        $sql .= " ORDER BY id DESC";
        
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $orders = $stmt->fetchAll();
        
        foreach ($orders as &$o) {
            $itemStmt = $db->prepare("SELECT COUNT(*) as count, SUM(quantity) as total_qty FROM order_items WHERE order_id = :oid");
            $itemStmt->execute([':oid' => $o['id']]);
            $stats = $itemStmt->fetch();
            $o['item_count'] = (int)($stats['total_qty'] ?? 0);
            $o['subtotal'] = (float)$o['subtotal'];
            $o['delivery_fee'] = (float)$o['delivery_fee'];
            $o['total_amount'] = (float)$o['total_amount'];
        }
        
        return $orders;
    }

    public static function updateStatus(int $id, string $status): bool {
        $db = Database::getConnection();
        $validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!in_array($status, $validStatuses)) {
            throw new Exception("Invalid order status: $status");
        }
        $stmt = $db->prepare("UPDATE orders SET order_status = :status WHERE id = :id");
        return $stmt->execute([':status' => $status, ':id' => $id]);
    }

    public static function updatePaymentStatus(int $id, string $status): bool {
        $db = Database::getConnection();
        $valid = ['pending', 'verified', 'paid', 'failed'];
        if (!in_array($status, $valid)) {
            throw new Exception("Invalid payment status: $status");
        }
        $stmt = $db->prepare("UPDATE orders SET payment_status = :status WHERE id = :id");
        return $stmt->execute([':status' => $status, ':id' => $id]);
    }

    public static function forUser(int $userId): array {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM orders WHERE user_id = :uid ORDER BY id DESC");
        $stmt->execute([':uid' => $userId]);
        $orders = $stmt->fetchAll();
        foreach ($orders as &$o) {
            $iStmt = $db->prepare("SELECT * FROM order_items WHERE order_id = :oid");
            $iStmt->execute([':oid' => $o['id']]);
            $o['items'] = $iStmt->fetchAll();
            $o['subtotal'] = (float)$o['subtotal'];
            $o['delivery_fee'] = (float)$o['delivery_fee'];
            $o['total_amount'] = (float)$o['total_amount'];
        }
        return $orders;
    }
}
