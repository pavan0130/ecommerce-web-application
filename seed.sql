-- ============================================================
-- Seed Data: Sample products for the e-commerce app
-- ============================================================

-- Insert sample products only if the table is empty
INSERT INTO products (name, description, price, image_url, category, stock)
SELECT * FROM (VALUES
    ('Wireless Bluetooth Headphones', 'Premium noise-cancelling headphones with 30-hour battery life. Crystal clear sound and comfortable over-ear design.', 79.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', 'Electronics', 50),
    ('Classic Leather Backpack', 'Handcrafted genuine leather backpack with padded laptop compartment and multiple pockets.', 129.99, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', 'Accessories', 30),
    ('Organic Green Tea Set', 'Premium Japanese green tea collection with 3 varieties. Includes elegant ceramic teapot.', 34.99, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', 'Food & Drink', 100),
    ('Minimalist Desk Lamp', 'LED desk lamp with adjustable brightness, color temperature, and wireless charging base.', 49.99, 'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400', 'Home', 75),
    ('Running Shoes Pro', 'Lightweight performance running shoes with responsive cushioning and breathable mesh upper.', 89.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 'Sports', 40),
    ('Smart Water Bottle', 'Temperature-displaying water bottle with hydration reminder and insulated double-wall design.', 24.99, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400', 'Accessories', 200),
    ('Mechanical Keyboard', 'RGB backlit mechanical keyboard with Cherry MX switches and aluminum frame.', 119.99, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400', 'Electronics', 25),
    ('Yoga Mat Premium', 'Non-slip extra thick yoga mat with alignment lines. Eco-friendly TPE material.', 39.99, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', 'Sports', 60),
    ('French Press Coffee Maker', 'Stainless steel French press with 4-level filtration system. Makes 8 cups.', 29.99, 'https://images.unsplash.com/photo-1566379427582-1a46b7c218d6?w=400', 'Home', 80),
    ('Sunglasses Aviator', 'Classic aviator sunglasses with UV400 protection and gold-tone metal frame.', 59.99, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', 'Accessories', 45)
) AS v(name, description, price, image_url, category, stock)
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);
