-- SEED DATA FOR ALMA SIGNATURE CUSTOM APPLICATION
SET NAMES utf8mb4;

-- Default Admin User (Password set via secure environment seed)
INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `city`, `address`, `role`, `api_token`) VALUES
(1, 'Alma Admin', 'admin@almasignature.com', '$2y$12$ZQvRo6Rx5U5IYAHB552lFOJn9WfBKCAzWZhyCCmPaOo0CLulXGV4K', '0336 3468045', 'Karachi', 'Alma Signature Boutique, Karachi', 'admin', 'admin-token-c89493b6d495479ccf9f27229863dac6bf8d544c5c39aa7d')
ON DUPLICATE KEY UPDATE `password` = VALUES(`password`);

-- Categories
INSERT INTO `categories` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Premium', 'premium', 'Ultra-luxury, high-concentration private reserve extrait de parfum editions.'),
(2, 'Classic', 'classic', 'Accessible everyday luxury signature fragrances crafted with imported oils.'),
(3, 'Men', 'men', 'Distinctive masculine fragrances crafted with bold woods, leather, and fresh aromatics.'),
(4, 'Women', 'women', 'Enchanting feminine fragrances showcasing opulent florals, velvety fruits, and sweet ambers.'),
(5, 'Unisex', 'unisex', 'Artisan master blends balanced harmoniously for all sophisticated connoisseurs.')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- Products
INSERT INTO `products` (`id`, `title`, `slug`, `short_desc`, `description`, `top_notes`, `heart_notes`, `base_notes`, `concentration`, `volume`, `regular_price`, `sale_price`, `price`, `sku`, `stock_quantity`, `stock_status`, `thumbnail`, `is_featured`) VALUES
(1, 'Casaroma', 'casaroma-extrait-de-parfum', 'Pure Kashmiri saffron, green cardamom, and golden honeyed resins in an amber octagonal bottle.', 'Casaroma is an exquisite spice-market tapestry woven with pure golden saffron, roasted cardamom, and rich oriental resins. Presented in a warm amber octagonal bottle with gold leaf lettering.', 'Pure Kashmiri Saffron, Green Cardamom Pods, Dried Fruits', 'Golden Oriental Resins, Honeyed Amber, Star Jasmine', 'Precious Agarwood, Sweet Tobacco Leaf, Bourbon Vanilla', 'Extrait de Parfum', '50ml / 1.7 fl oz', 10500, NULL, 10500, 'ALMA-CAS-50', 9, 'instock', 'casaroma.jpg', 1),
(2, 'Dream Night', 'dream-night-extrait-de-parfum', 'Amethyst flacon filled with powdery purple iris, night-blooming jasmine, and silky white sandalwood.', 'Dream Night transports you into a twilight garden of hypnotic purple blossoms. Housed in an ethereal amethyst glass bottle, it exudes a serene, powdery elegance that calms and captivates in equal measure.', 'Night-blooming Jasmine, Florentine Iris, Pink Freesia', 'Velvet Black Plum, Lilac, Sweet Heliotrope', 'Cashmere Sandalwood, Creamy Vanilla, Sheer Musk', 'Extrait de Parfum', '50ml / 1.7 fl oz', 7900, 7200, 7200, 'ALMA-DRN-50', 16, 'instock', 'dream-night.jpg', 0),
(3, 'Extreme Black', 'extreme-black-extrait-de-parfum', 'Our most intense nocturnal creation: smoked birch, midnight black rose, and dark Assamese oud with immense longevity.', 'The crown jewel of our nocturnal fragrances. Extreme Black is housed in an impenetrable black flacon with a heavy gold crown, offering an enigmatic blend of smoked birch, rare black rose, and dense resinous oud.', 'Crushed Black Pepper, Dark Frankincense, Elemi', 'Tuscan Leather, Smoked Patchouli, Guaiac Wood', 'Midnight Amber, Haitian Vetiver, Ebony Tree', 'Extrait de Parfum', '50ml / 1.7 fl oz', 12500, NULL, 12500, 'ALMA-EXB-50', 8, 'instock', 'extreme-black.jpg', 1),
(4, 'Millionaire', 'millionaire-extrait-de-parfum', 'An opulent statement fragrance featuring warm cognac, spiced leather, and aged Cambodian agarwood.', 'Millionaire represents the ultimate statement of luxury and distinction. Featuring a rich cognac-toned bottle with liquid gold reflections, it radiates confidence through notes of aged spirits, rich leather, and rare resins.', 'Frosted Blood Mandarin, Sparkling Grapefruit, Peppermint', 'Warm Cinnamon Bark, Moroccan Rose Absolute, Spicy Amber', 'Rich Blond Leather, White Woods, Tonka Bean', 'Extrait de Parfum', '50ml / 1.7 fl oz', 11500, NULL, 11500, 'ALMA-MIL-50', 10, 'instock', 'millionaire.jpg', 1),
(5, 'Senorita', 'senorita-extrait-de-parfum', 'Curved ruby decanter holding an intoxicating blend of wild peach, velvety damask rose, and rich Tahitian vanilla.', 'Senorita is an intoxicating tribute to passionate romance. Housed in a curving ruby flacon with polished gold accents, it wraps the senses in sweet berries, velvety damask rose, and decadent praline.', 'Sun-kissed Blood Orange, Neroli Petals, Pear Blossom', 'Tahitian Gardenia, Ylang Ylang, Golden Apricot', 'Bourbon Vanilla Bean, Warm Amber, Sensual Musk', 'Extrait de Parfum', '50ml / 1.7 fl oz', 7900, NULL, 7900, 'ALMA-SEN-50', 14, 'instock', 'senorita.jpg', 0),
(6, 'Blue Secrets', 'blue-secrets-extrait-de-parfum', 'Crisp lime zest, oceanic sea spray, aromatic lavender, and spicy cinnamon in a deep cobalt decanter.', 'An invigorating maritime odyssey captured in deep cobalt glass. Blue Secrets marries crisp citrus and aromatic lavender with warm cinnamon bark and marine depths for magnetic everyday versatility.', 'Mediterranean Sea Salt, Zesty Bergamot, Crushed Mint', 'French Lavender, Blue Cypress, Aquatic Calone', 'Mineral Amber, Atlas Cedar, Sun-bleached Driftwood', 'Extrait de Parfum', '50ml / 1.7 fl oz', 7500, 6900, 6900, 'ALMA-BLS-50', 20, 'instock', 'blue-secrets.jpg', 0),
(7, 'Mauve', 'mauve-extrait-de-parfum', 'A mesmerizing sapphire jewel Extrait de Parfum blending midnight rose, dark plum, and sensual white amber.', 'Encased in a multi-faceted sapphire jewel bottle crowned with an artisanal crystal stopper, Mauve is a luminous feminine creation that merges deep midnight blossoms with an ethereal musk trail.', 'Candied Violet Petals, French Peony, Dewy Greens', 'May Rose, Iris Butter, Powdery Musk', 'Blonde Woods, Soft Cashmeran, Golden Honey', 'Extrait de Parfum', '50ml / 1.7 fl oz', 7800, NULL, 7800, 'ALMA-MAU-50', 18, 'instock', 'mauve.jpg', 0),
(8, 'Royal Vale', 'royal-vale-extrait-de-parfum', 'A majestic golden Extrait de Parfum uniting white lilies, delicate Grasse rose, and sacred Indian sandalwood.', 'Royal Vale captures the timeless grandeur of royal valleys in bloom. Its golden hue shimmers in a hand-polished cylindrical crystal decanter, radiating purity, refined floral opulence, and an enduring woody dry-down.', 'Imperial Violet Leaves, Italian Bergamot, Cardamom', 'Damascus Rose, Orris Root, Heliotrope', 'Mysore Sandalwood, Silky Amber, White Musk', 'Extrait de Parfum', '50ml / 1.7 fl oz', 9800, 8900, 8900, 'ALMA-RVL-50', 12, 'instock', 'royal-vale.jpg', 1),
(9, 'Executive', 'executive-extrait-de-parfum', 'An authoritative Extrait de Parfum combining smoked cardamom, rich tobacco, and precious aged agarwood. High concentration with immense projection.', 'Executive is an authoritative, commanding Extrait de Parfum crafted for the modern visionary. Formulated with 100% pure imported perfume oils for an unforgettable, lasting impression. Features a stately obsidian flacon mounted with a warm gold neck.', 'Calabrian Bergamot, Rare Saffron, Cardamom', 'Bulgarian Rose, Smoked Amber, Cedarwood', '25-Year Aged Cambodian Oud, White Musk, Leather', 'Extrait de Parfum', '50ml / 1.7 fl oz', 9500, NULL, 9500, 'ALMA-EXE-50', 15, 'instock', 'executive.jpg', 1)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- Product Category Pivot
INSERT INTO `product_category` (`product_id`, `category_id`) VALUES
(1, 1),
(1, 5),
(2, 2),
(2, 4),
(3, 1),
(3, 5),
(4, 1),
(4, 3),
(5, 2),
(5, 4),
(6, 2),
(6, 3),
(7, 2),
(7, 4),
(8, 1),
(8, 5),
(9, 1),
(9, 3)
ON DUPLICATE KEY UPDATE `category_id` = VALUES(`category_id`);

-- Settings
INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('site_name', 'Alma Signature'),
('site_tagline', 'Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression.'),
('contact_email', 'alma.signatureperfumes@gmail.com'),
('contact_phone', '0336 3468045'),
('country', 'Pakistan'),
('currency', 'PKR'),
('currency_symbol', 'Rs.'),
('delivery_fee_karachi', '0'),
('delivery_fee_other', '250'),
('delivery_time', '3–4 working days'),
('delivery_service', 'Client\'s own delivery service'),
('cod_enabled', '1'),
('bank_transfer_enabled', '1'),
('bank_name', 'Awaiting Client Approval'),
('bank_account_title', 'Awaiting Client Approval'),
('bank_account_number', 'Awaiting Client Approval'),
('bank_iban', 'Awaiting Client Approval'),
('return_policy_days', '15'),
('return_usage_limit', '10%'),
('whatsapp_number', '+923363468045')
ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`);
