-- Optional schema enhancement if you wish to add dedicated SQL columns on orders.
-- Application totals and server-side calculations already record bundle discounts accurately
-- via (subtotal - total_amount + shipping_amount) and order notes even before running this migration.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10,2) DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS bundle_tier text;
