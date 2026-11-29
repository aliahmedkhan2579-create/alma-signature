-- MySQL dump 10.13  Distrib 8.4.0, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: alma_signature_custom
-- ------------------------------------------------------
-- Server version	8.4.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Premium','premium','Ultra-luxury, high-concentration private reserve extrait de parfum editions.','2026-11-23 18:41:50'),(2,'Classic','classic','Accessible everyday luxury signature fragrances crafted with imported oils.','2026-11-23 18:41:50'),(3,'Men','men','Distinctive masculine fragrances crafted with bold woods, leather, and fresh aromatics.','2026-11-23 18:41:50'),(4,'Women','women','Enchanting feminine fragrances showcasing opulent florals, velvety fruits, and sweet ambers.','2026-11-23 18:41:50'),(5,'Unisex','unisex','Artisan master blends balanced harmoniously for all sophisticated connoisseurs.','2026-11-23 18:41:50');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_inquiries`
--

DROP TABLE IF EXISTS `contact_inquiries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_inquiries` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('new','read','replied') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'new',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_inquiries`
--

LOCK TABLES `contact_inquiries` WRITE;
/*!40000 ALTER TABLE `contact_inquiries` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_inquiries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `order_id` int unsigned NOT NULL,
  `product_id` int unsigned NOT NULL,
  `product_title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int unsigned NOT NULL DEFAULT '1',
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `order_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int unsigned DEFAULT NULL,
  `customer_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_phone` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shipping_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `delivery_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cod','bank_transfer') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cod',
  `payment_status` enum('pending','verified','failed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `order_status` enum('pending','processing','shipped','delivered','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `bank_payment_reference` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `email` (`email`),
  KEY `token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_category`
--

DROP TABLE IF EXISTS `product_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_category` (
  `product_id` int unsigned NOT NULL,
  `category_id` int unsigned NOT NULL,
  PRIMARY KEY (`product_id`,`category_id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `product_category_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_category_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_category`
--

LOCK TABLES `product_category` WRITE;
/*!40000 ALTER TABLE `product_category` DISABLE KEYS */;
INSERT INTO `product_category` VALUES (1,1),(3,1),(4,1),(8,1),(9,1),(2,2),(5,2),(6,2),(7,2),(4,3),(6,3),(9,3),(2,4),(5,4),(7,4),(1,5),(3,5),(8,5);
/*!40000 ALTER TABLE `product_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_desc` text COLLATE utf8mb4_unicode_ci,
  `description` text COLLATE utf8mb4_unicode_ci,
  `top_notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `heart_notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `base_notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `concentration` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Extrait de Parfum',
  `volume` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '50ml / 1.7 fl oz',
  `regular_price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `sku` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `stock_quantity` int NOT NULL DEFAULT '50',
  `stock_status` enum('instock','outofstock') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'instock',
  `thumbnail` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'Casaroma','casaroma-extrait-de-parfum','Pure Kashmiri saffron, green cardamom, and golden honeyed resins in an amber octagonal bottle.','Casaroma is an exquisite spice-market tapestry woven with pure golden saffron, roasted cardamom, and rich oriental resins. Presented in a warm amber octagonal bottle with gold leaf lettering.','Pure Kashmiri Saffron, Green Cardamom Pods, Dried Fruits','Golden Oriental Resins, Honeyed Amber, Star Jasmine','Precious Agarwood, Sweet Tobacco Leaf, Bourbon Vanilla','Extrait de Parfum','50ml / 1.7 fl oz',4300.00,3500.00,3500.00,'ALMA-CAS-50',44,'instock','casaroma.jpg',1,'2026-11-23 18:41:50','2026-11-24 10:35:33'),(2,'Dream Night','dream-night-extrait-de-parfum','A captivating blend of exotic oud and sensual richness. Specially crafted for couples, romantic dates and dinner gatherings, creating an irresistible aura of passion and sophistication. Make Every Night Unforgettable.','A captivating blend of exotic oud and sensual richness.\n\nSpecially crafted for couples, romantic dates and dinner gatherings, creating an irresistible aura of passion and sophistication.\n\nMake Every Night Unforgettable.','Night-blooming Jasmine, Florentine Iris, Pink Freesia','Velvet Black Plum, Lilac, Sweet Heliotrope','Cashmere Sandalwood, Creamy Vanilla, Sheer Musk','Extrait de Parfum','50ml / 1.7 fl oz',4500.00,3700.00,3700.00,'ALMA-DRN-50',49,'instock','dream-night.jpg',0,'2026-11-23 18:41:50','2026-11-29 13:36:29'),(3,'Extreme Black','extreme-black-extrait-de-parfum','Our most intense nocturnal creation: smoked birch, midnight black rose, and dark Assamese oud with immense longevity.','The crown jewel of our nocturnal fragrances. Extreme Black is housed in an impenetrable black flacon with a heavy gold crown, offering an enigmatic blend of smoked birch, rare black rose, and dense resinous oud.','Crushed Black Pepper, Dark Frankincense, Elemi','Tuscan Leather, Smoked Patchouli, Guaiac Wood','Midnight Amber, Haitian Vetiver, Ebony Tree','Extrait de Parfum','50ml / 1.7 fl oz',4900.00,4100.00,4100.00,'ALMA-EXB-50',49,'instock','extreme-black.jpg',1,'2026-11-23 18:41:50','2026-11-24 09:52:28'),(4,'Millionaire','millionaire-extrait-de-parfum','An opulent statement fragrance featuring warm cognac, spiced leather, and aged Cambodian agarwood.','Millionaire represents the ultimate statement of luxury and distinction. Featuring a rich cognac-toned bottle with liquid gold reflections, it radiates confidence through notes of aged spirits, rich leather, and rare resins.','Frosted Blood Mandarin, Sparkling Grapefruit, Peppermint','Warm Cinnamon Bark, Moroccan Rose Absolute, Spicy Amber','Rich Blond Leather, White Woods, Tonka Bean','Extrait de Parfum','50ml / 1.7 fl oz',3700.00,3100.00,3100.00,'ALMA-MIL-50',50,'instock','millionaire.jpg',1,'2026-11-23 18:41:50','2026-11-23 18:46:05'),(5,'Senorita','senorita-extrait-de-parfum','A graceful, feminine fragrance of Jasmine. A radiant blend of floral sophistication and sensual charm. Elegance That Speaks. Beauty That Lasts.','A graceful, feminine fragrance of Jasmine. A radiant blend of floral sophistication and sensual charm, created for women who love to feel confident, beautiful, and unforgettable.\n\nElegance That Speaks. Beauty That Lasts.','Sun-kissed Blood Orange, Neroli Petals, Pear Blossom','Tahitian Gardenia, Ylang Ylang, Golden Apricot','Bourbon Vanilla Bean, Warm Amber, Sensual Musk','Extrait de Parfum','50ml / 1.7 fl oz',3500.00,3000.00,3000.00,'ALMA-SEN-50',50,'instock','senorita.jpg',0,'2026-11-23 18:41:50','2026-11-29 13:36:29'),(6,'Blue Secret','blue-secrets-extrait-de-parfum','A captivating blend of freshness, sophistication and timeless elegance. Two Souls. One Signature Scent.','A captivating blend of freshness, sophistication and timeless elegance.\n\nDesigned for couples who wear it together, creating a shared aura of attraction, confidence, and unforgettable love.\n\nTwo Souls. One Signature Scent.','Mediterranean Sea Salt, Zesty Bergamot, Crushed Mint','French Lavender, Blue Cypress, Aquatic Calone','Mineral Amber, Atlas Cedar, Sun-bleached Driftwood','Extrait de Parfum','50ml / 1.7 fl oz',3800.00,3200.00,3200.00,'ALMA-BLS-50',50,'instock','blue-secrets.jpg',0,'2026-11-23 18:41:50','2026-11-29 13:36:29'),(7,'Mauve','mauve-extrait-de-parfum','A captivating floral fragrance blending feminine charm, freshness, and sophistication. Perfect for office wear, parties, gatherings, and weddings—leaving a graceful, unforgettable impression wherever you go. Grace in Every Scent. Elegance in Every Moment.','A captivating floral fragrance blending feminine charm, freshness, and sophistication. Perfect for office wear, parties, gatherings, and weddings—leaving a graceful, unforgettable impression wherever you go.\n\nGrace in Every Scent. Elegance in Every Moment.','Candied Violet Petals, French Peony, Dewy Greens','May Rose, Iris Butter, Powdery Musk','Blonde Woods, Soft Cashmeran, Golden Honey','Extrait de Parfum','50ml / 1.7 fl oz',3700.00,3100.00,3100.00,'ALMA-MAU-50',50,'instock','mauve.jpg',0,'2026-11-23 18:41:50','2026-11-29 13:36:29'),(8,'Royal Vale','royal-vale-extrait-de-parfum','A bold, powerful fragrance crafted for men those who love intense scents and commanding presence. Own the Presence. Leave the Aura.','A bold, powerful fragrance crafted for men those who love intense scents and commanding presence.\n\nIt leaves a magnetic aura that speaks of confidence, strength, and luxury.\n\nOwn the Presence. Leave the Aura.','Imperial Violet Leaves, Italian Bergamot, Cardamom','Damascus Rose, Orris Root, Heliotrope','Mysore Sandalwood, Silky Amber, White Musk','Extrait de Parfum','50ml / 1.7 fl oz',4900.00,4100.00,4100.00,'ALMA-RVL-50',50,'instock','royal-vale.jpg',1,'2026-11-23 18:41:50','2026-11-29 13:36:29'),(9,'Executive','executive-extrait-de-parfum','Crafted for men who lead with confidence and elegance. Specially designed for office environments, delivering a refined, sophisticated, and long-lasting impression. The perfect fragrance for professionals who carry authority and class.','Crafted for men who lead with confidence and elegance.\n\nSpecially designed for office environments, delivering a refined, sophisticated, and long-lasting impression.\n\nThe perfect fragrance for professionals who carry authority and class.','Calabrian Bergamot, Rare Saffron, Cardamom','Bulgarian Rose, Smoked Amber, Cedarwood','25-Year Aged Cambodian Oud, White Musk, Leather','Extrait de Parfum','50ml / 1.7 fl oz',9500.00,NULL,9500.00,'ALMA-EXE-50',49,'instock','executive.jpg',1,'2026-11-23 18:41:50','2026-11-29 13:36:29');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `return_requests`
--

DROP TABLE IF EXISTS `return_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `return_requests` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `order_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_phone` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `usage_percentage` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '<= 10%',
  `condition_notes` text COLLATE utf8mb4_unicode_ci,
  `tracking_proof` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','approved','rejected','inspected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `return_requests`
--

LOCK TABLES `return_requests` WRITE;
/*!40000 ALTER TABLE `return_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `return_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'site_name','Alma Signature','2026-11-23 18:41:50','2026-11-23 18:41:50'),(2,'site_tagline','Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression.','2026-11-23 18:41:50','2026-11-23 18:41:50'),(3,'contact_email','alma.signatureperfumes@gmail.com','2026-11-23 18:41:50','2026-11-23 18:41:50'),(4,'contact_phone','0336 3468045','2026-11-23 18:41:50','2026-11-23 18:41:50'),(5,'country','Pakistan','2026-11-23 18:41:50','2026-11-23 18:41:50'),(6,'currency','PKR','2026-11-23 18:41:50','2026-11-23 18:41:50'),(7,'currency_symbol','Rs.','2026-11-23 18:41:50','2026-11-23 18:41:50'),(8,'delivery_fee_karachi','0','2026-11-23 18:41:50','2026-11-23 18:41:50'),(9,'delivery_fee_other','250','2026-11-23 18:41:50','2026-11-23 18:41:50'),(10,'delivery_time','3–4 working days','2026-11-23 18:41:50','2026-11-23 18:41:50'),(11,'delivery_service','Client\'s own delivery service','2026-11-23 18:41:50','2026-11-23 18:41:50'),(12,'cod_enabled','1','2026-11-23 18:41:50','2026-11-23 18:41:50'),(13,'bank_transfer_enabled','1','2026-11-23 18:41:50','2026-11-23 18:41:50'),(14,'bank_name','Awaiting Client Approval','2026-11-23 18:41:50','2026-11-23 18:41:50'),(15,'bank_account_title','Awaiting Client Approval','2026-11-23 18:41:50','2026-11-23 18:41:50'),(16,'bank_account_number','Awaiting Client Approval','2026-11-23 18:41:50','2026-11-23 18:41:50'),(17,'bank_iban','Awaiting Client Approval','2026-11-23 18:41:50','2026-11-23 18:41:50'),(18,'return_policy_days','15','2026-11-23 18:41:50','2026-11-23 18:41:50'),(19,'return_usage_limit','10%','2026-11-23 18:41:50','2026-11-23 18:41:50'),(20,'whatsapp_number','+923363468045','2026-11-23 18:41:50','2026-11-23 18:41:50');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `role` enum('customer','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'customer',
  `api_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `api_token` (`api_token`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Alma Admin','admin@almasignature.com','$2y$12$ZQvRo6Rx5U5IYAHB552lFOJn9WfBKCAzWZhyCCmPaOo0CLulXGV4K','0336 3468045','Karachi','Alma Signature Boutique, Karachi','admin','admin-token-c89493b6d495479ccf9f27229863dac6bf8d544c5c39aa7d','2026-11-23 18:41:50','2026-11-28 05:53:12');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-29 18:39:05
