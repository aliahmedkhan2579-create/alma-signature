<?php
// ALMA SIGNATURE — DATABASE CONFIGURATION
// Supports cPanel, Local, and Cloud Environments via .env or Direct Values

// 1. Optional .env file parser for cPanel / Shared Hosting
$envFile = __DIR__ . '/../.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($key, $val) = explode('=', $line, 2);
            $key = trim($key);
            $val = trim($val, " \t\n\r\0\x0B\"'");
            if (!isset($_ENV[$key])) $_ENV[$key] = $val;
            putenv("$key=$val");
        }
    }
}

// 2. Resolve Environment Variables
$env = function(string $key, $default = null) {
    return $_ENV[$key] ?? getenv($key) ?: $default;
};

return [
    // On cPanel, DB_HOST is usually 'localhost' or '127.0.0.1'
    'host' => $env('DB_HOST', '127.0.0.1'),
    
    // On standard cPanel/LAMP/MySQL port is 3306; on custom/local environments set DB_PORT in .env
    'port' => (int)$env('DB_PORT', 3306),
    
    // Database name (e.g. cpaneluser_almasignature)
    'database' => $env('DB_DATABASE', 'alma_signature_custom'),
    
    // Database user (e.g. cpaneluser_almaadmin)
    'username' => $env('DB_USERNAME', 'root'),
    
    // Database password
    'password' => $env('DB_PASSWORD', 'root'),
    
    'charset' => 'utf8mb4'
];
