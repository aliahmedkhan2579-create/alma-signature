<?php
namespace App\Models;

use PDO;
use Exception;

class User {
    public static function findById(int $id): ?array {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT id, name, email, phone, city, address, role, created_at FROM users WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        return $stmt->fetch() ?: null;
    }

    public static function findByEmail(string $email): ?array {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM users WHERE LOWER(email) = :email LIMIT 1");
        $stmt->execute([':email' => strtolower(trim($email))]);
        return $stmt->fetch() ?: null;
    }

    public static function findByToken(string $token): ?array {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT id, name, email, phone, city, address, role, created_at FROM users WHERE api_token = :token LIMIT 1");
        $stmt->execute([':token' => $token]);
        return $stmt->fetch() ?: null;
    }

    public static function register(array $data): array {
        $db = Database::getConnection();
        $email = strtolower(trim($data['email'] ?? ''));
        $name = trim($data['name'] ?? '');
        $password = $data['password'] ?? '';
        
        if (empty($name) || empty($email) || empty($password)) {
            throw new Exception("Name, email, and password are required.");
        }
        
        if (self::findByEmail($email)) {
            throw new Exception("An account with this email address already exists.");
        }
        
        $hash = password_hash($password, PASSWORD_BCRYPT);
        $token = 'usr-' . bin2hex(random_bytes(24));
        
        $stmt = $db->prepare("INSERT INTO users (name, email, password, phone, city, address, role, api_token) 
                              VALUES (:name, :email, :pass, :phone, :city, :addr, 'customer', :token)");
        $stmt->execute([
            ':name' => $name,
            ':email' => $email,
            ':pass' => $hash,
            ':phone' => $data['phone'] ?? null,
            ':city' => $data['city'] ?? null,
            ':addr' => $data['address'] ?? null,
            ':token' => $token
        ]);
        
        $id = (int)$db->lastInsertId();
        
        return [
            'id' => $id,
            'name' => $name,
            'email' => $email,
            'role' => 'customer',
            'api_token' => $token
        ];
    }

    public static function authenticate(string $email, string $password): ?array {
        $user = self::findByEmail($email);
        if (!$user) return null;
        
        if (!password_verify($password, $user['password'])) {
            return null;
        }
        
        // Refresh token if needed
        $token = $user['api_token'];
        if (empty($token)) {
            $token = ($user['role'] === 'admin' ? 'adm-' : 'usr-') . bin2hex(random_bytes(24));
            $db = Database::getConnection();
            $db->prepare("UPDATE users SET api_token = :token WHERE id = :id")->execute([':token' => $token, ':id' => $user['id']]);
        }
        
        return [
            'id' => (int)$user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'phone' => $user['phone'],
            'city' => $user['city'],
            'address' => $user['address'],
            'role' => $user['role'],
            'api_token' => $token
        ];
    }

    public static function createPasswordReset(string $email): ?string {
        $user = self::findByEmail($email);
        if (!$user) return null;
        
        $db = Database::getConnection();
        $token = sprintf("%06d", random_int(100000, 999999));
        $stmt = $db->prepare("INSERT INTO password_resets (email, token, created_at) VALUES (:email, :token, NOW())");
        $stmt->execute([':email' => $user['email'], ':token' => $token]);
        return $token;
    }

    public static function resetPassword(string $email, string $token, string $newPassword): bool {
        if (strlen($newPassword) < 8) {
            throw new Exception("Password must be at least 8 characters long.");
        }
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM password_resets WHERE email = :email AND token = :token AND created_at >= NOW() - INTERVAL 1 HOUR ORDER BY id DESC LIMIT 1");
        $stmt->execute([':email' => strtolower(trim($email)), ':token' => trim($token)]);
        $row = $stmt->fetch();
        if (!$row) {
            throw new Exception("Invalid or expired password reset verification code.");
        }
        
        $hash = password_hash($newPassword, PASSWORD_BCRYPT);
        $updateStmt = $db->prepare("UPDATE users SET password = :hash, api_token = NULL WHERE email = :email");
        $updateStmt->execute([':hash' => $hash, ':email' => strtolower(trim($email))]);
        
        $db->prepare("DELETE FROM password_resets WHERE email = :email")->execute([':email' => strtolower(trim($email))]);
        return true;
    }
}
