-- ====================================================================
-- ALMA SIGNATURE LUXURY PERFUMES — SUPABASE CLOUD DATABASE SETUP
-- ====================================================================
-- Run this script in your Supabase Dashboard: SQL Editor -> New Query -> Run
-- ====================================================================

-- 1. Drop existing table if needed
drop table if exists public.products cascade;

-- 2. Create products table
create table public.products (
  id bigint primary key,
  title text not null,
  name text not null,
  slug text unique not null,
  short_desc text,
  short_description text,
  description text,
  top_notes text,
  heart_notes text,
  base_notes text,
  concentration text default 'Extrait de Parfum',
  volume text default '50ml / 1.7 fl oz',
  regular_price numeric(10,2) not null,
  sale_price numeric(10,2),
  price numeric(10,2) not null,
  sku text,
  stock_quantity integer default 50,
  stock_status text default 'instock',
  thumbnail text default 'executive.jpg',
  image text default 'executive.jpg',
  image_url text default '/uploads/executive.jpg',
  is_featured boolean default false,
  category_slugs text[] default array['classic'],
  category_names text default 'Classic',
  categories text[] default array['Classic'],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enable Row Level Security (RLS)
alter table public.products enable row level security;

-- 4. Set RLS Policies (Allows public storefront reading and admin modifications)
create policy "Public Read Access" on public.products for select using (true);
create policy "Public All Operations" on public.products for all using (true) with check (true);

-- 5. Seed Official Master Catalog (With Latest Approved Prices & Descriptions)
insert into public.products (
  id, title, name, slug, short_desc, short_description, description,
  top_notes, heart_notes, base_notes, concentration, volume,
  regular_price, sale_price, price, sku, stock_quantity, stock_status,
  thumbnail, image, image_url, is_featured, category_slugs, category_names, categories
) values
(
  1, 'Casaroma', 'Casaroma', 'casaroma-extrait-de-parfum',
  'Pure Kashmiri saffron, green cardamom, and golden honeyed resins in an amber octagonal bottle.',
  'Pure Kashmiri saffron, green cardamom, and golden honeyed resins in an amber octagonal bottle.',
  'Casaroma is an exquisite spice-market tapestry woven with pure golden saffron, roasted cardamom, and rich oriental resins. Presented in a warm amber octagonal bottle with gold leaf lettering.',
  'Pure Kashmiri Saffron, Green Cardamom Pods, Dried Fruits',
  'Golden Oriental Resins, Honeyed Amber, Star Jasmine',
  'Precious Agarwood, Sweet Tobacco Leaf, Bourbon Vanilla',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  4300.00, 3500.00, 3500.00, 'ALMA-CAS-50', 44, 'instock',
  'casaroma.jpg', 'casaroma.jpg', '/uploads/casaroma.jpg', true,
  array['premium', 'unisex'], 'Premium,Unisex', array['Premium', 'Unisex']
),
(
  2, 'Dream Night', 'Dream Night', 'dream-night-extrait-de-parfum',
  'A captivating blend of exotic oud and sensual richness. Specially crafted for couples, romantic dates and dinner gatherings, creating an irresistible aura of passion and sophistication. Make Every Night Unforgettable.',
  'A captivating blend of exotic oud and sensual richness. Specially crafted for couples, romantic dates and dinner gatherings, creating an irresistible aura of passion and sophistication. Make Every Night Unforgettable.',
  E'A captivating blend of exotic oud and sensual richness.\n\nSpecially crafted for couples, romantic dates and dinner gatherings, creating an irresistible aura of passion and sophistication.\n\nMake Every Night Unforgettable.',
  'Exotic Cambodian Oud, Night-blooming Jasmine, Pink Freesia',
  'Velvet Black Plum, Sensual Amber, Sweet Heliotrope',
  'Cashmere Sandalwood, Bourbon Vanilla, Sheer Musk',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  4500.00, 3700.00, 3700.00, 'ALMA-DRN-50', 49, 'instock',
  'dream-night.jpg', 'dream-night.jpg', '/uploads/dream-night.jpg', false,
  array['classic', 'women'], 'Classic,Women', array['Classic', 'Women']
),
(
  3, 'Extreme Black', 'Extreme Black', 'extreme-black-extrait-de-parfum',
  'Our most intense nocturnal creation: smoked birch, midnight black rose, and dark Assamese oud with immense longevity.',
  'Our most intense nocturnal creation: smoked birch, midnight black rose, and dark Assamese oud with immense longevity.',
  'The crown jewel of our nocturnal fragrances. Extreme Black is housed in an impenetrable black flacon with a heavy gold crown, offering an enigmatic blend of smoked birch, rare black rose, and dense resinous oud.',
  'Crushed Black Pepper, Dark Frankincense, Elemi',
  'Tuscan Leather, Smoked Patchouli, Guaiac Wood',
  'Midnight Amber, Haitian Vetiver, Ebony Tree',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  4900.00, 4100.00, 4100.00, 'ALMA-EXB-50', 49, 'instock',
  'extreme-black.jpg', 'extreme-black.jpg', '/uploads/extreme-black.jpg', true,
  array['premium', 'unisex'], 'Premium,Unisex', array['Premium', 'Unisex']
),
(
  4, 'Millionaire', 'Millionaire', 'millionaire-extrait-de-parfum',
  'An opulent statement fragrance featuring warm cognac, spiced leather, and aged Cambodian agarwood.',
  'An opulent statement fragrance featuring warm cognac, spiced leather, and aged Cambodian agarwood.',
  'Millionaire represents the ultimate statement of luxury and distinction. Featuring a rich cognac-toned bottle with liquid gold reflections, it radiates confidence through notes of aged spirits, rich leather, and rare resins.',
  'Frosted Blood Mandarin, Sparkling Grapefruit, Peppermint',
  'Spicy Cinnamon Bark, Rose Absolute, Blond Leather',
  'White Woods, Warm Amber Resins, Indonesian Patchouli',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  3700.00, 3100.00, 3100.00, 'ALMA-MIL-50', 50, 'instock',
  'millionaire.jpg', 'millionaire.jpg', '/uploads/millionaire.jpg', true,
  array['premium', 'men'], 'Premium,Men', array['Premium', 'Men']
),
(
  5, 'Senorita', 'Senorita', 'senorita-extrait-de-parfum',
  'A graceful, feminine fragrance of Jasmine. A radiant blend of floral sophistication and sensual charm. Elegance That Speaks. Beauty That Lasts.',
  'A graceful, feminine fragrance of Jasmine. A radiant blend of floral sophistication and sensual charm. Elegance That Speaks. Beauty That Lasts.',
  E'A graceful, feminine fragrance of Jasmine. A radiant blend of floral sophistication and sensual charm, created for women who love to feel confident, beautiful, and unforgettable.\n\nElegance That Speaks. Beauty That Lasts.',
  'Sun-kissed Jasmine Blossoms, Candied Lychee, Pink Champagne',
  'Damascus Rose, Radiant Magnolia, Sweet Peony',
  'Madagascar Vanilla Bean, White Cedar, Sensual Musk',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  3500.00, 3000.00, 3000.00, 'ALMA-SEN-50', 50, 'instock',
  'senorita.jpg', 'senorita.jpg', '/uploads/senorita.jpg', false,
  array['classic', 'women'], 'Classic,Women', array['Classic', 'Women']
),
(
  6, 'Blue Secret', 'Blue Secret', 'blue-secrets-extrait-de-parfum',
  'A captivating blend of freshness, sophistication and timeless elegance. Two Souls. One Signature Scent.',
  'A captivating blend of freshness, sophistication and timeless elegance. Two Souls. One Signature Scent.',
  E'A captivating blend of freshness, sophistication and timeless elegance.\n\nDesigned for couples who wear it together, creating a shared aura of attraction, confidence, and unforgettable love.\n\nTwo Souls. One Signature Scent.',
  'Mediterranean Sea Salt, Zesty Bergamot, Crushed Mint',
  'Blue Cypress, Aquatic Lotus, Crisp Green Apple',
  'Sun-bleached Driftwood, Ambergris, Mineral Musk',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  3800.00, 3200.00, 3200.00, 'ALMA-BLS-50', 50, 'instock',
  'blue-secrets.jpg', 'blue-secrets.jpg', '/uploads/blue-secrets.jpg', false,
  array['classic', 'men'], 'Classic,Men', array['Classic', 'Men']
),
(
  7, 'Mauve', 'Mauve', 'mauve-extrait-de-parfum',
  'A captivating floral fragrance blending feminine charm, freshness, and sophistication. Perfect for office wear, parties, gatherings, and weddings—leaving a graceful, unforgettable impression wherever you go. Grace in Every Scent. Elegance in Every Moment.',
  'A captivating floral fragrance blending feminine charm, freshness, and sophistication. Perfect for office wear, parties, gatherings, and weddings—leaving a graceful, unforgettable impression wherever you go. Grace in Every Scent. Elegance in Every Moment.',
  E'A captivating floral fragrance blending feminine charm, freshness, and sophistication. Perfect for office wear, parties, gatherings, and weddings—leaving a graceful, unforgettable impression wherever you go.\n\nGrace in Every Scent. Elegance in Every Moment.',
  'Candied Violet Petals, French Peony, Dewy Greens',
  'May Rose, Iris Butter, Powdery Musk',
  'Blonde Woods, Soft Cashmeran, Golden Honey',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  3700.00, 3100.00, 3100.00, 'ALMA-MAU-50', 50, 'instock',
  'mauve.jpg', 'mauve.jpg', '/uploads/mauve.jpg', false,
  array['classic', 'women'], 'Classic,Women', array['Classic', 'Women']
),
(
  8, 'Royal Vale', 'Royal Vale', 'royal-vale-extrait-de-parfum',
  'A bold, powerful fragrance crafted for men those who love intense scents and commanding presence. Own the Presence. Leave the Aura.',
  'A bold, powerful fragrance crafted for men those who love intense scents and commanding presence. Own the Presence. Leave the Aura.',
  E'A bold, powerful fragrance crafted for men those who love intense scents and commanding presence.\n\nIt leaves a magnetic aura that speaks of confidence, strength, and luxury.\n\nOwn the Presence. Leave the Aura.',
  'Imperial Violet Leaves, Italian Bergamot, Cardamom',
  'Damascus Rose, Orris Root, Heliotrope',
  'Mysore Sandalwood, Silky Amber, White Musk',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  4900.00, 4100.00, 4100.00, 'ALMA-RVL-50', 50, 'instock',
  'royal-vale.jpg', 'royal-vale.jpg', '/uploads/royal-vale.jpg', true,
  array['premium', 'unisex'], 'Premium,Unisex', array['Premium', 'Unisex']
),
(
  9, 'Executive', 'Executive', 'executive-extrait-de-parfum',
  'Crafted for men who lead with confidence and elegance. Specially designed for office environments, delivering a refined, sophisticated, and long-lasting impression. The perfect fragrance for professionals who carry authority and class.',
  'Crafted for men who lead with confidence and elegance. Specially designed for office environments, delivering a refined, sophisticated, and long-lasting impression. The perfect fragrance for professionals who carry authority and class.',
  E'Crafted for men who lead with confidence and elegance.\n\nSpecially designed for office environments, delivering a refined, sophisticated, and long-lasting impression.\n\nThe perfect fragrance for professionals who carry authority and class.',
  'Calabrian Bergamot, Rare Saffron, Cardamom',
  'Bulgarian Rose, Smoked Amber, Cedarwood',
  '25-Year Aged Cambodian Oud, White Musk, Leather',
  'Extrait de Parfum', '50ml / 1.7 fl oz',
  9500.00, null, 9500.00, 'ALMA-EXE-50', 49, 'instock',
  'executive.jpg', 'executive.jpg', '/uploads/executive.jpg', true,
  array['premium', 'men'], 'Premium,Men', array['Premium', 'Men']
);
