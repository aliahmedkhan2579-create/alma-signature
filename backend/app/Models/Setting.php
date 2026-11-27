<?php
namespace App\Models;

use PDO;

class Setting {
    public static function all(): array {
        $db = Database::getConnection();
        $stmt = $db->query("SELECT setting_key, setting_value FROM settings");
        $results = [];
        while ($row = $stmt->fetch()) {
            $results[$row['setting_key']] = $row['setting_value'];
        }
        return $results;
    }

    public static function get(string $key, $default = null): ?string {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $stmt->execute([':k' => $key]);
        $val = $stmt->fetchColumn();
        return $val !== false ? $val : $default;
    }

    public static function set(string $key, string $value): bool {
        $db = Database::getConnection();
        $stmt = $db->prepare("INSERT INTO settings (setting_key, setting_value) VALUES (:k, :v) 
                              ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
        return $stmt->execute([':k' => $key, ':v' => $value]);
    }
}
