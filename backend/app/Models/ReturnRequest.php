<?php
namespace App\Models;

use PDO;
use Exception;

class ReturnRequest {
    public static function create(array $data): array {
        $db = Database::getConnection();
        
        $orderNumber = trim($data['order_number'] ?? '');
        $orderId = (int)($data['order_id'] ?? 0);
        $order = null;

        if (!empty($orderNumber)) {
            $order = Order::findByNumber($orderNumber);
        } elseif ($orderId > 0) {
            $stmt = $db->prepare("SELECT * FROM orders WHERE id = :id LIMIT 1");
            $stmt->execute([':id' => $orderId]);
            $order = $stmt->fetch() ?: null;
            if ($order) {
                $orderNumber = $order['order_number'];
            }
        }

        $customerName = trim($data['customer_name'] ?? ($order['customer_name'] ?? ''));
        $customerPhone = trim($data['customer_phone'] ?? ($order['customer_phone'] ?? ''));
        $productTitle = trim($data['product_title'] ?? ($data['product_name'] ?? ''));
        $reason = trim($data['reason'] ?? '');
        $usage = trim((string)($data['usage_percentage'] ?? '<= 10%'));
        $condition = trim($data['condition_notes'] ?? ($data['notes'] ?? ''));
        $tracking = trim($data['tracking_proof'] ?? ($data['tracking'] ?? ''));
        
        if (empty($orderNumber) || empty($productTitle) || empty($reason)) {
            throw new Exception("Order reference, perfume title, and reason are required.");
        }
        
        if (empty($customerName)) $customerName = 'Valued Client';
        if (empty($customerPhone)) $customerPhone = 'N/A';
        
        $stmt = $db->prepare("INSERT INTO return_requests 
            (order_number, customer_name, customer_phone, product_title, reason, usage_percentage, condition_notes, tracking_proof, status) 
            VALUES (:onum, :cname, :cphone, :title, :reason, :usage, :cond, :track, 'pending')");
            
        $stmt->execute([
            ':onum' => $orderNumber,
            ':cname' => $customerName,
            ':cphone' => $customerPhone,
            ':title' => $productTitle,
            ':reason' => $reason,
            ':usage' => $usage,
            ':cond' => $condition,
            ':track' => $tracking
        ]);
        
        return [
            'id' => (int)$db->lastInsertId(),
            'order_number' => $orderNumber,
            'status' => 'pending',
            'message' => 'Return request submitted successfully. Our concierge team will review your request within 24 hours.'
        ];
    }

    public static function all(): array {
        $db = Database::getConnection();
        $stmt = $db->query("SELECT * FROM return_requests ORDER BY id DESC");
        return $stmt->fetchAll();
    }

    public static function updateStatus(int $id, string $status): bool {
        $db = Database::getConnection();
        $stmt = $db->prepare("UPDATE return_requests SET status = :status WHERE id = :id");
        return $stmt->execute([':status' => $status, ':id' => $id]);
    }
}
