<?php
// Database Configuration (Environment variable support with local fallback)
return [
    'host' => getenv('DB_HOST') ?: '127.0.0.1',
    'port' => (int)(getenv('DB_PORT') ?: 10041),
    'database' => getenv('DB_DATABASE') ?: 'alma_signature_custom',
    'username' => getenv('DB_USERNAME') ?: 'root',
    'password' => getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : 'root',
    'charset' => 'utf8mb4'
];
