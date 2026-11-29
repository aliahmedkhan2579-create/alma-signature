<?php
namespace App\Models;

use PDO;

class Product {
    public static function all(?string $category = null, ?string $search = null, ?string $sort = null): array {
        $db = Database::getConnection();
        
        $sql = "SELECT p.*, GROUP_CONCAT(c.slug) as category_slugs, GROUP_CONCAT(c.name) as category_names 
                FROM products p 
                LEFT JOIN product_category pc ON p.id = pc.product_id 
                LEFT JOIN categories c ON pc.category_id = c.id";
        
        $where = [];
        $params = [];
        
        if ($category && $category !== 'all') {
            $where[] = "p.id IN (
                SELECT pc2.product_id FROM product_category pc2 
                JOIN categories c2 ON pc2.category_id = c2.id 
                WHERE LOWER(c2.slug) = :category OR LOWER(c2.name) = :category_name
            )";
            $params[':category'] = strtolower($category);
            $params[':category_name'] = strtolower($category);
        }
        
        if ($search) {
            $where[] = "(LOWER(p.title) LIKE :search OR LOWER(p.short_desc) LIKE :search OR LOWER(p.description) LIKE :search OR LOWER(p.top_notes) LIKE :search OR LOWER(p.heart_notes) LIKE :search OR LOWER(p.base_notes) LIKE :search)";
            $params[':search'] = '%' . strtolower($search) . '%';
        }
        
        if (!empty($where)) {
            $sql .= " WHERE " . implode(' AND ', $where);
        }
        
        $sql .= " GROUP BY p.id";
        
        switch ($sort) {
            case 'price_asc':
                $sql .= " ORDER BY p.price ASC";
                break;
            case 'price_desc':
                $sql .= " ORDER BY p.price DESC";
                break;
            case 'name_asc':
                $sql .= " ORDER BY p.title ASC";
                break;
            default:
                $sql .= " ORDER BY p.id ASC";
                break;
        }
        
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $products = $stmt->fetchAll();
        
        foreach ($products as &$p) {
            $p['categories'] = $p['category_names'] ? explode(',', $p['category_names']) : [];
            $p['category_slugs'] = $p['category_slugs'] ? explode(',', $p['category_slugs']) : [];
            $p['price'] = (float)$p['price'];
            $p['regular_price'] = (float)$p['regular_price'];
            $p['sale_price'] = $p['sale_price'] !== null ? (float)$p['sale_price'] : null;
            $p['stock_quantity'] = (int)$p['stock_quantity'];
            $p['is_featured'] = (bool)$p['is_featured'];
            $p['image_url'] = '/uploads/' . $p['thumbnail'];
        }
        
        return $products;
    }

    public static function findBySlugOrId(string $identifier): ?array {
        $db = Database::getConnection();
        $isId = is_numeric($identifier);
        
        $clean = strtolower(trim($identifier));
        $sql = "SELECT p.*, GROUP_CONCAT(c.slug) as category_slugs, GROUP_CONCAT(c.name) as category_names 
                FROM products p 
                LEFT JOIN product_category pc ON p.id = pc.product_id 
                LEFT JOIN categories c ON pc.category_id = c.id 
                WHERE " . ($isId ? "p.id = :id" : "(p.slug = :slug OR p.slug LIKE :slug_prefix OR LOWER(p.title) = :title)") . " 
                GROUP BY p.id LIMIT 1";
                
        $stmt = $db->prepare($sql);
        $stmt->execute($isId ? [':id' => $identifier] : [
            ':slug' => $clean,
            ':slug_prefix' => $clean . '-%',
            ':title' => $clean
        ]);
        $p = $stmt->fetch();
        
        if (!$p) return null;
        
        $p['categories'] = $p['category_names'] ? explode(',', $p['category_names']) : [];
        $p['category_slugs'] = $p['category_slugs'] ? explode(',', $p['category_slugs']) : [];
        $p['price'] = (float)$p['price'];
        $p['regular_price'] = (float)$p['regular_price'];
        $p['sale_price'] = $p['sale_price'] !== null ? (float)$p['sale_price'] : null;
        $p['stock_quantity'] = (int)$p['stock_quantity'];
        $p['is_featured'] = (bool)$p['is_featured'];
        $p['image_url'] = '/uploads/' . $p['thumbnail'];
        
        // Related products
        $relatedStmt = $db->prepare("SELECT id, title, slug, price, regular_price, sale_price, thumbnail, concentration, volume 
                                      FROM products WHERE id != :current_id ORDER BY RAND() LIMIT 4");
        $relatedStmt->execute([':current_id' => $p['id']]);
        $related = $relatedStmt->fetchAll();
        foreach ($related as &$r) {
            $r['price'] = (float)$r['price'];
            $r['regular_price'] = (float)$r['regular_price'];
            $r['sale_price'] = $r['sale_price'] !== null ? (float)$r['sale_price'] : null;
            $r['image_url'] = '/uploads/' . $r['thumbnail'];
        }
        $p['related_products'] = $related;
        
        return $p;
    }

    public static function create(array $data): int {
        $db = Database::getConnection();
        
        $title = trim($data['title'] ?? $data['name'] ?? '');
        if (empty($title)) {
            throw new \InvalidArgumentException("Fragrance title is required.");
        }
        
        $slug = !empty($data['slug']) ? trim($data['slug']) : strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title)));
        $shortDesc = $data['short_desc'] ?? $data['short_description'] ?? null;
        $thumbnail = $data['thumbnail'] ?? $data['image'] ?? 'executive.jpg';
        
        $stmt = $db->prepare("INSERT INTO products 
            (title, slug, short_desc, description, top_notes, heart_notes, base_notes, concentration, volume, regular_price, sale_price, price, sku, stock_quantity, stock_status, thumbnail, is_featured) 
            VALUES (:title, :slug, :short_desc, :description, :top_notes, :heart_notes, :base_notes, :concentration, :volume, :regular_price, :sale_price, :price, :sku, :stock_quantity, :stock_status, :thumbnail, :is_featured)");
            
        $regular = (float)($data['regular_price'] ?? $data['price'] ?? 0);
        $sale = !empty($data['sale_price']) ? (float)$data['sale_price'] : null;
        $price = $sale !== null ? $sale : $regular;
        
        $stmt->execute([
            ':title' => $title,
            ':slug' => $slug,
            ':short_desc' => $shortDesc,
            ':description' => $data['description'] ?? null,
            ':top_notes' => $data['top_notes'] ?? null,
            ':heart_notes' => $data['heart_notes'] ?? null,
            ':base_notes' => $data['base_notes'] ?? null,
            ':concentration' => $data['concentration'] ?? 'Extrait de Parfum',
            ':volume' => $data['volume'] ?? '50ml / 1.7 fl oz',
            ':regular_price' => $regular,
            ':sale_price' => $sale,
            ':price' => $price,
            ':sku' => $data['sku'] ?? null,
            ':stock_quantity' => (int)($data['stock_quantity'] ?? 50),
            ':stock_status' => (int)($data['stock_quantity'] ?? 50) > 0 ? 'instock' : 'outofstock',
            ':thumbnail' => $thumbnail,
            ':is_featured' => !empty($data['is_featured']) ? 1 : 0
        ]);
        
        $id = (int)$db->lastInsertId();
        
        $categoryIds = !empty($data['category_ids']) 
            ? (array)$data['category_ids'] 
            : (!empty($data['category_id']) ? [(int)$data['category_id']] : []);
            
        if (!empty($categoryIds)) {
            $catStmt = $db->prepare("INSERT INTO product_category (product_id, category_id) VALUES (:pid, :cid)");
            foreach ($categoryIds as $cid) {
                if ((int)$cid > 0) {
                    $catStmt->execute([':pid' => $id, ':cid' => (int)$cid]);
                }
            }
        }
        
        return $id;
    }

    public static function update(int $id, array $data): bool {
        $db = Database::getConnection();
        
        // Map frontend alias keys
        if (isset($data['name']) && !isset($data['title'])) $data['title'] = $data['name'];
        if (isset($data['image']) && !isset($data['thumbnail'])) $data['thumbnail'] = $data['image'];
        if (isset($data['short_description']) && !isset($data['short_desc'])) $data['short_desc'] = $data['short_description'];
        if (isset($data['category_id']) && !isset($data['category_ids'])) $data['category_ids'] = [(int)$data['category_id']];
        
        $fields = [];
        $params = [':id' => $id];
        
        $allowed = ['title', 'slug', 'short_desc', 'description', 'top_notes', 'heart_notes', 'base_notes', 'concentration', 'volume', 'regular_price', 'sale_price', 'price', 'sku', 'stock_quantity', 'stock_status', 'thumbnail', 'is_featured'];
        
        foreach ($allowed as $f) {
            if (array_key_exists($f, $data)) {
                $fields[] = "`$f` = :$f";
                $params[":$f"] = $data[$f];
            }
        }
        
        if (isset($data['regular_price']) && !isset($data['price'])) {
            $reg = (float)$data['regular_price'];
            $sale = !empty($data['sale_price']) ? (float)$data['sale_price'] : null;
            $params[':price'] = ($sale !== null) ? $sale : $reg;
            $fields[] = "`price` = :price";
        }
        
        if (isset($data['stock_quantity']) && !array_key_exists('stock_status', $data)) {
            $stock = (int)$data['stock_quantity'];
            $status = $stock > 0 ? 'instock' : 'outofstock';
            $fields[] = "`stock_status` = :stock_status";
            $params[':stock_status'] = $status;
        }
        
        if (empty($fields)) return false;
        
        $sql = "UPDATE products SET " . implode(', ', $fields) . " WHERE id = :id";
        $stmt = $db->prepare($sql);
        $success = $stmt->execute($params);
        
        if ($success && isset($data['category_ids'])) {
            $db->prepare("DELETE FROM product_category WHERE product_id = :pid")->execute([':pid' => $id]);
            $categoryIds = (array)$data['category_ids'];
            if (!empty($categoryIds)) {
                $catStmt = $db->prepare("INSERT INTO product_category (product_id, category_id) VALUES (:pid, :cid)");
                foreach ($categoryIds as $cid) {
                    if ((int)$cid > 0) {
                        $catStmt->execute([':pid' => $id, ':cid' => (int)$cid]);
                    }
                }
            }
        }
        
        return $success;
    }

    public static function delete(int $id): bool {
        $db = Database::getConnection();
        $stmt = $db->prepare("DELETE FROM products WHERE id = :id");
        return $stmt->execute([':id' => $id]);
    }
}
