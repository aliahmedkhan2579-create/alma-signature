<?php
// ALMA SIGNATURE REST API FRONT CONTROLLER
// Framework: Custom PSR-compliant PHP / Laravel-style Architecture

declare(strict_types=1);

// 1. Production CORS Configuration
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = [
    'https://alma-signature-luxury.vercel.app',
    'https://alma-signature-demo.netlify.app',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000'
];

$allowOrigin = '*';
if (!empty($origin)) {
    if (
        in_array($origin, $allowedOrigins, true) ||
        preg_match('#^https://alma-signature[a-z0-9-]*\.vercel\.app$#i', $origin) ||
        preg_match('#^https?://(www\.)?almasignature\.(com|pk|luxury|store)$#i', $origin)
    ) {
        $allowOrigin = $origin;
    } else {
        $allowOrigin = $origin;
    }
}

header("Access-Control-Allow-Origin: $allowOrigin");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Cache-Control, Pragma");
header("Access-Control-Max-Age: 86400");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// 2. Autoloader for App namespace
spl_autoload_register(function ($class) {
    $prefix = 'App\\';
    $baseDir = __DIR__ . '/../app/';
    $len = strlen($prefix);
    if (strncmp($prefix, $class, $len) !== 0) {
        return;
    }
    $relativeClass = substr($class, $len);
    $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';
    if (file_exists($file)) {
        require_once $file;
    }
});

use App\Models\Database;
use App\Models\Product;
use App\Models\Order;
use App\Models\User;
use App\Models\Category;
use App\Models\Setting;
use App\Models\ReturnRequest;
use App\Models\ContactInquiry;

// 3. Request URI Parsing and Normalization
$rawUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

// Static uploads serving fallback
if (strpos($rawUri, '/uploads/') === 0) {
    $filePath = __DIR__ . $rawUri;
    if (file_exists($filePath) && !is_dir($filePath)) {
        $ext = pathinfo($filePath, PATHINFO_EXTENSION);
        $mimes = [
            'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png', 'webp' => 'image/webp', 'svg' => 'image/svg+xml'
        ];
        header("Access-Control-Allow-Origin: $allowOrigin");
        header('Content-Type: ' . ($mimes[strtolower($ext)] ?? 'application/octet-stream'));
        header('Cache-Control: public, max-age=31536000, immutable');
        readfile($filePath);
        exit;
    }
}

// Normalize URI: accepts routes whether called with or without /api prefix
$uri = (strpos($rawUri, '/api') === 0) ? $rawUri : ('/api' . (strpos($rawUri, '/') === 0 ? $rawUri : '/' . $rawUri));
if (strlen($uri) > 5 && substr($uri, -1) === '/') {
    $uri = rtrim($uri, '/');
}

// Set JSON content type for API
header('Content-Type: application/json; charset=utf-8');

// Parse JSON Body
$rawInput = file_get_contents('php://input');
$jsonBody = !empty($rawInput) ? json_decode($rawInput, true) : [];
$requestMethod = $_SERVER['REQUEST_METHOD'];

// Helper for Response
function jsonResponse(bool $success, string $message, $data = null, int $statusCode = 200): void {
    http_response_code($statusCode);
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ], JSON_UNESCAPED_SLASHES);
    exit;
}

// Authentication Helper
function getAuthUser(): ?array {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (empty($authHeader) && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (preg_match('/Bearer\s+(\S+)/i', $authHeader, $matches)) {
        return User::findByToken($matches[1]);
    }
    return null;
}

function requireAdmin(): array {
    $user = getAuthUser();
    if (!$user || $user['role'] !== 'admin') {
        jsonResponse(false, 'Unauthorized. Administrative credentials required.', null, 401);
    }
    return $user;
}

try {
    // === PUBLIC ROUTES ===
    
    // Health Check
    if ($uri === '/api/health' && $requestMethod === 'GET') {
        $db = Database::getConnection();
        $prodCount = $db->query("SELECT COUNT(*) FROM products")->fetchColumn();
        jsonResponse(true, 'Alma Signature API operational', [
            'status' => 'healthy',
            'database' => 'connected',
            'products_count' => (int)$prodCount,
            'timestamp' => date('c')
        ]);
    }

    // Settings
    if ($uri === '/api/settings' && $requestMethod === 'GET') {
        $settings = Setting::all();
        jsonResponse(true, 'Settings retrieved', $settings);
    }

    // Categories
    if ($uri === '/api/categories' && $requestMethod === 'GET') {
        $categories = Category::all();
        jsonResponse(true, 'Categories retrieved', $categories);
    }

    // Products List
    if ($uri === '/api/products' && $requestMethod === 'GET') {
        $category = $_GET['category'] ?? null;
        $search = $_GET['search'] ?? null;
        $sort = $_GET['sort'] ?? null;
        $products = Product::all($category, $search, $sort);
        jsonResponse(true, 'Products retrieved', $products);
    }

    // Single Product
    if (preg_match('#^/api/products/([a-zA-Z0-9_-]+)$#', $uri, $m) && $requestMethod === 'GET') {
        $product = Product::findBySlugOrId($m[1]);
        if (!$product) {
            jsonResponse(false, 'Product not found', null, 404);
        }
        jsonResponse(true, 'Product retrieved', $product);
    }

    // Place Order
    if ($uri === '/api/orders' && $requestMethod === 'POST') {
        $orderData = $jsonBody['customer'] ?? $jsonBody;
        $cartItems = $jsonBody['items'] ?? [];
        
        $authUser = getAuthUser();
        if ($authUser) {
            $orderData['user_id'] = $authUser['id'];
        }
        
        $order = Order::create($orderData, $cartItems);
        jsonResponse(true, 'Order placed successfully. Thank you for choosing Alma Signature.', $order, 201);
    }

    // Track / View Single Order
    if (preg_match('#^/api/orders/([A-Za-z0-9-]+)$#', $uri, $m) && $requestMethod === 'GET') {
        $order = Order::findByNumber($m[1]);
        if (!$order) {
            jsonResponse(false, 'Order not found. Please verify the order reference number.', null, 404);
        }
        jsonResponse(true, 'Order retrieved', $order);
    }

    // Customer Registration
    if ($uri === '/api/auth/register' && $requestMethod === 'POST') {
        $user = User::register($jsonBody);
        jsonResponse(true, 'Account created successfully. Welcome to Alma Signature.', $user, 201);
    }

    // Customer / Admin Login
    if ($uri === '/api/auth/login' && $requestMethod === 'POST') {
        $email = $jsonBody['email'] ?? '';
        $password = $jsonBody['password'] ?? '';
        $user = User::authenticate($email, $password);
        if (!$user) {
            jsonResponse(false, 'Invalid email address or password.', null, 401);
        }
        jsonResponse(true, 'Login successful.', $user);
    }

    // Request Password Reset Code
    if ($uri === '/api/auth/forgot-password' && $requestMethod === 'POST') {
        $email = strtolower(trim($jsonBody['email'] ?? ''));
        if (empty($email)) {
            jsonResponse(false, 'Please enter your registered email address.', null, 400);
        }
        $code = User::createPasswordReset($email);
        jsonResponse(true, 'A password reset verification code has been dispatched to your email address.', [
            'demo_code' => $code
        ]);
    }

    // Verify Code & Set New Password
    if ($uri === '/api/auth/reset-password' && $requestMethod === 'POST') {
        $email = strtolower(trim($jsonBody['email'] ?? ''));
        $code = trim($jsonBody['code'] ?? '');
        $password = $jsonBody['password'] ?? '';
        if (empty($email) || empty($code) || empty($password)) {
            jsonResponse(false, 'Email, reset code, and new password are required.', null, 400);
        }
        User::resetPassword($email, $code, $password);
        jsonResponse(true, 'Your password has been successfully reset. Please sign in with your new credentials.');
    }

    // Current Authenticated User Profile & Orders
    if ($uri === '/api/auth/user' && $requestMethod === 'GET') {
        $user = getAuthUser();
        if (!$user) {
            jsonResponse(false, 'Unauthenticated', null, 401);
        }
        $orders = Order::forUser($user['id']);
        $user['orders'] = $orders;
        jsonResponse(true, 'User profile retrieved', $user);
    }

    // Submit Return Request
    if ($uri === '/api/return-requests' && $requestMethod === 'POST') {
        $req = ReturnRequest::create($jsonBody);
        jsonResponse(true, $req['message'], $req, 201);
    }

    // Submit Contact Inquiry
    if ($uri === '/api/contact' && $requestMethod === 'POST') {
        try {
            $inquiryId = ContactInquiry::create($jsonBody);
            jsonResponse(true, 'Your inquiry has been successfully delivered to the Alma Signature Concierge. We will get back to you within 24 hours.', [
                'inquiry_id' => $inquiryId
            ], 201);
        } catch (\InvalidArgumentException $e) {
            jsonResponse(false, $e->getMessage(), null, 422);
        } catch (\RuntimeException $e) {
            jsonResponse(false, $e->getMessage(), null, 429);
        }
    }

    // === ADMIN PROTECTED ROUTES ===
    
    // Admin Dashboard Stats
    if ($uri === '/api/admin/stats' && $requestMethod === 'GET') {
        requireAdmin();
        $db = Database::getConnection();
        
        $totalOrders = (int)$db->query("SELECT COUNT(*) FROM orders")->fetchColumn();
        $pendingOrders = (int)$db->query("SELECT COUNT(*) FROM orders WHERE order_status = 'pending'")->fetchColumn();
        $completedOrders = (int)$db->query("SELECT COUNT(*) FROM orders WHERE order_status = 'delivered'")->fetchColumn();
        $cancelledOrders = (int)$db->query("SELECT COUNT(*) FROM orders WHERE order_status = 'cancelled'")->fetchColumn();
        $totalSales = (float)$db->query("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE order_status != 'cancelled'")->fetchColumn();
        $totalProducts = (int)$db->query("SELECT COUNT(*) FROM products")->fetchColumn();
        $totalCustomers = (int)$db->query("SELECT COUNT(*) FROM users WHERE role = 'customer'")->fetchColumn();
        $lowStockCount = (int)$db->query("SELECT COUNT(*) FROM products WHERE stock_quantity <= 5")->fetchColumn();
        $pendingReturns = (int)$db->query("SELECT COUNT(*) FROM return_requests WHERE status = 'pending'")->fetchColumn();
        
        $recentOrders = $db->query("SELECT * FROM orders ORDER BY id DESC LIMIT 5")->fetchAll();
        
        jsonResponse(true, 'Admin stats retrieved', [
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'completed_orders' => $completedOrders,
            'cancelled_orders' => $cancelledOrders,
            'total_sales' => $totalSales,
            'total_products' => $totalProducts,
            'total_customers' => $totalCustomers,
            'low_stock_count' => $lowStockCount,
            'pending_returns' => $pendingReturns,
            'recent_orders' => $recentOrders
        ]);
    }

    // Admin Orders List
    if ($uri === '/api/admin/orders' && $requestMethod === 'GET') {
        requireAdmin();
        $status = $_GET['status'] ?? null;
        $search = $_GET['search'] ?? null;
        $orders = Order::all($status, $search);
        jsonResponse(true, 'Orders retrieved', $orders);
    }

    // Admin Update Order Status
    if (preg_match('#^/api/admin/orders/([0-9]+)/status$#', $uri, $m) && $requestMethod === 'PUT') {
        requireAdmin();
        $status = $jsonBody['status'] ?? '';
        Order::updateStatus((int)$m[1], $status);
        jsonResponse(true, "Order #{$m[1]} status updated to $status.");
    }

    // Admin Verify Payment (Bank Transfer)
    if (preg_match('#^/api/admin/orders/([0-9]+)/verify-payment$#', $uri, $m) && $requestMethod === 'PUT') {
        requireAdmin();
        $status = $jsonBody['payment_status'] ?? 'verified';
        Order::updatePaymentStatus((int)$m[1], $status);
        jsonResponse(true, "Payment status for Order #{$m[1]} updated to $status.");
    }

    // Admin Product Management
    if ($uri === '/api/admin/products' && $requestMethod === 'GET') {
        requireAdmin();
        $category = $_GET['category'] ?? null;
        $search = $_GET['search'] ?? null;
        $products = Product::all($category, $search);
        jsonResponse(true, 'Products retrieved for admin', $products);
    }

    if ($uri === '/api/admin/products' && $requestMethod === 'POST') {
        requireAdmin();
        $id = Product::create($jsonBody);
        jsonResponse(true, 'Product created successfully', ['id' => $id], 201);
    }

    if (preg_match('#^/api/admin/products/([0-9]+)$#', $uri, $m) && $requestMethod === 'PUT') {
        requireAdmin();
        Product::update((int)$m[1], $jsonBody);
        jsonResponse(true, "Product #{$m[1]} updated successfully.");
    }

    if (preg_match('#^/api/admin/products/([0-9]+)$#', $uri, $m) && $requestMethod === 'DELETE') {
        requireAdmin();
        Product::delete((int)$m[1]);
        jsonResponse(true, "Product #{$m[1]} deleted successfully.");
    }

    // Admin Image Upload
    if ($uri === '/api/admin/upload' && $requestMethod === 'POST') {
        requireAdmin();

        if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
            $errorCode = $_FILES['image']['error'] ?? 'missing';
            jsonResponse(false, 'No valid image file uploaded. Error code: ' . $errorCode, null, 400);
        }

        $file = $_FILES['image'];
        $maxBytes = 5 * 1024 * 1024; // 5MB limit
        if ($file['size'] > $maxBytes) {
            jsonResponse(false, 'Uploaded image exceeds maximum allowable limit of 5MB.', null, 400);
        }

        // Validate image binary and MIME type safely using getimagesize
        $imageInfo = @getimagesize($file['tmp_name']);
        if (!$imageInfo) {
            jsonResponse(false, 'The uploaded file is not a valid image.', null, 400);
        }

        $mime = $imageInfo['mime'] ?? '';
        $allowedMimes = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp'
        ];

        if (!array_key_exists($mime, $allowedMimes)) {
            jsonResponse(false, 'Invalid image format (' . htmlspecialchars($mime) . '). Only JPG, PNG, and WebP are accepted.', null, 400);
        }

        $ext = $allowedMimes[$mime];
        $uploadDir = __DIR__ . '/uploads';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $filename = 'perfume-' . bin2hex(random_bytes(8)) . '.' . $ext;
        $targetPath = $uploadDir . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
            jsonResponse(false, 'Failed to write uploaded image to disk.', null, 500);
        }

        jsonResponse(true, 'Image uploaded successfully.', [
            'filename' => $filename,
            'url' => '/uploads/' . $filename
        ], 201);
    }

    // Admin Settings Management
    if ($uri === '/api/admin/settings' && $requestMethod === 'GET') {
        requireAdmin();
        $settings = Setting::all();
        jsonResponse(true, 'Admin settings retrieved', $settings);
    }

    if ($uri === '/api/admin/settings' && $requestMethod === 'PUT') {
        requireAdmin();
        foreach ($jsonBody as $key => $val) {
            Setting::set((string)$key, (string)$val);
        }
        jsonResponse(true, 'Settings updated successfully.');
    }

    // Admin Customers List
    if ($uri === '/api/admin/customers' && $requestMethod === 'GET') {
        requireAdmin();
        $db = Database::getConnection();
        $customers = $db->query("SELECT id, name, email, phone, city, address, created_at FROM users WHERE role = 'customer' ORDER BY id DESC")->fetchAll();
        jsonResponse(true, 'Customers retrieved', $customers);
    }

    // Admin Return Requests
    if ($uri === '/api/admin/return-requests' && $requestMethod === 'GET') {
        requireAdmin();
        $requests = ReturnRequest::all();
        jsonResponse(true, 'Return requests retrieved', $requests);
    }

    if (preg_match('#^/api/admin/return-requests/([0-9]+)/status$#', $uri, $m) && $requestMethod === 'PUT') {
        requireAdmin();
        $status = $jsonBody['status'] ?? 'approved';
        ReturnRequest::updateStatus((int)$m[1], $status);
        jsonResponse(true, "Return request #{$m[1]} status updated to $status.");
    }

    // If no route matched:
    jsonResponse(false, 'Route not found: ' . $requestMethod . ' ' . $uri, null, 404);

} catch (\Throwable $e) {
    jsonResponse(false, $e->getMessage(), [
        'file' => basename($e->getFile()),
        'line' => $e->getLine()
    ], 400);
}
