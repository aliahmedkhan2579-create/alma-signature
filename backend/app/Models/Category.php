<?php
namespace App\Models;

use PDO;

class Category {
    public static function all(): array {
        $db = Database::getConnection();
        $stmt = $db->query("SELECT c.*, COUNT(pc.product_id) as product_count 
                            FROM categories c 
                            LEFT JOIN product_category pc ON c.id = pc.category_id 
                            GROUP BY c.id ORDER BY c.id ASC");
        return $stmt->fetchAll();
    }
}
