<?php
namespace App\Models;

use PDO;

class ContactInquiry {
    /**
     * Maximum permitted submissions per IP address within 10 minutes
     */
    private const RATE_LIMIT_COUNT = 5;
    private const RATE_LIMIT_MINUTES = 10;

    public static function create(array $data): int {
        $db = Database::getConnection();
        
        // 1. Anti-bot honeypot check (hidden fields that humans do not fill)
        if (!empty($data['hp_field']) || !empty($data['website']) || !empty($data['company_fax'])) {
            // Silently reject or throw error for automated bot submission
            throw new \InvalidArgumentException('Automated submission detected. Request rejected.');
        }

        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

        // 2. IP-based rate limiting protection
        $rateStmt = $db->prepare(
            "SELECT COUNT(*) FROM contact_inquiries WHERE ip_address = ? AND created_at >= NOW() - INTERVAL ? MINUTE"
        );
        $rateStmt->execute([$ip, self::RATE_LIMIT_MINUTES]);
        $recentCount = (int)$rateStmt->fetchColumn();

        if ($recentCount >= self::RATE_LIMIT_COUNT) {
            throw new \RuntimeException('Too many inquiry requests from your connection. Please wait 10 minutes before submitting again.');
        }

        // 3. String trimming and sanitization
        $name = trim((string)($data['name'] ?? ''));
        $email = trim((string)($data['email'] ?? ''));
        $phone = trim((string)($data['phone'] ?? ''));
        $subject = trim((string)($data['subject'] ?? ''));
        $message = trim((string)($data['message'] ?? ''));

        // 4. Strict server-side input validation and length limits
        if (empty($name) || strlen($name) < 2) {
            throw new \InvalidArgumentException('Full Name must be at least 2 characters.');
        }
        if (strlen($name) > 150) {
            throw new \InvalidArgumentException('Full Name cannot exceed 150 characters.');
        }

        if (empty($email) || strlen($email) > 191 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException('A valid email address is required (maximum 191 characters).');
        }

        if (!empty($phone) && strlen($phone) > 50) {
            throw new \InvalidArgumentException('Phone number cannot exceed 50 characters.');
        }

        if (empty($subject) || strlen($subject) < 2) {
            throw new \InvalidArgumentException('Please select or specify a subject for your inquiry.');
        }
        if (strlen($subject) > 150) {
            throw new \InvalidArgumentException('Inquiry subject cannot exceed 150 characters.');
        }

        if (empty($message) || strlen($message) < 10) {
            throw new \InvalidArgumentException('Inquiry message must be at least 10 characters.');
        }
        if (strlen($message) > 5000) {
            throw new \InvalidArgumentException('Inquiry message cannot exceed 5,000 characters.');
        }

        // 5. Secure PDO Prepared Statement (prevent SQL injection)
        $stmt = $db->prepare(
            "INSERT INTO contact_inquiries (name, email, phone, subject, message, ip_address, status) 
             VALUES (?, ?, ?, ?, ?, ?, 'new')"
        );
        
        $stmt->execute([
            $name,
            $email,
            $phone ?: null,
            $subject,
            $message,
            $ip
        ]);

        return (int)$db->lastInsertId();
    }

    public static function all(): array {
        $db = Database::getConnection();
        return $db->query("SELECT * FROM contact_inquiries ORDER BY created_at DESC")->fetchAll();
    }
}

