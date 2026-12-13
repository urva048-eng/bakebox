-- BakeBox Realistic Seed Catalogue Data (Clearly marked as sample catalogue data)
-- Run after 001_initial_schema.sql, 002_rls_policies.sql, and 003_storage_buckets.sql

-- 10 Required Categories
INSERT INTO public.categories (id, name, slug, description, image_url, display_order, is_active) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Birthday Cakes', 'birthday-cakes', 'Hand-frosted buttercream and sponge celebration cakes crafted for unforgettable milestones.', '/images/prod-birthday-floral.jpg', 1, TRUE),
  ('11111111-1111-4111-8111-111111111102', 'Wedding Cakes', 'wedding-cakes', 'Bespoke multi-tiered nikah, walima, and reception centerpieces with pressed sugar florals.', '/images/prod-wedding-tier.jpg', 2, TRUE),
  ('11111111-1111-4111-8111-111111111103', 'Chocolate Cakes', 'chocolate-cakes', 'Intense single-origin Belgian dark chocolate ganache and truffle layer cakes.', '/images/prod-chocolate-truffle.jpg', 3, TRUE),
  ('11111111-1111-4111-8111-111111111104', 'Cupcakes', 'cupcakes', 'Fluffy Madagascar vanilla, rose pistachio, and dark cocoa cupcakes piped to order.', '/images/prod-cupcakes-box.jpg', 4, TRUE),
  ('11111111-1111-4111-8111-111111111105', 'Cookies', 'cookies', 'Thick New York style soft-baked cookies with molten chocolate and roasted nuts.', '/images/prod-cookies-assorted.jpg', 5, TRUE),
  ('11111111-1111-4111-8111-111111111106', 'Brownies', 'brownies', 'Fudgy crackle-top Belgian chocolate brownies finished with sea salt and caramel.', '/images/prod-brownies-fudge.jpg', 6, TRUE),
  ('11111111-1111-4111-8111-111111111107', 'Donuts', 'donuts', 'Pillowy 24-hour fermented brioche donuts filled with custard, pistachio cream, and ganache.', '/images/prod-donuts-brioche.jpg', 7, TRUE),
  ('11111111-1111-4111-8111-111111111108', 'Pastries', 'pastries', 'Laminated French butter croissants, pain au chocolat, and seasonal fruit danishes.', '/images/prod-pastries-croissant.jpg', 8, TRUE),
  ('11111111-1111-4111-8111-111111111109', 'Cheesecakes', 'cheesecakes', 'Velvety baked Lotus Biscoff, Basque burnt, and berry compote cheesecakes.', '/images/prod-cheesecake-lotus.jpg', 9, TRUE),
  ('11111111-1111-4111-8111-111111111110', 'Customized Cakes', 'customized-cakes', 'Made-to-order artisanal creations tailored to your theme, palette, and celebration.', '/images/prod-custom-cake.jpg', 10, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Sample Catalogue Products (PKR pricing)
INSERT INTO public.products (
  id, category_id, title, slug, short_description, description, images,
  base_price_pkr, compare_at_price_pkr, available_sizes, ingredients, allergens,
  preparation_hours, is_featured, is_bestseller, is_new_arrival, is_special_offer,
  is_sample_data, is_active, occasions, dietary_tags
) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Blush Peony Buttercream Celebration Cake',
    'blush-peony-buttercream-cake',
    'Silky Swiss meringue buttercream over Madagascar vanilla sponge with rose compote.',
    'Sample catalogue creation: Hand-layered light vanilla bean sponge filled with delicate rosewater strawberry compote and encased in blush-to-ivory ombré Swiss meringue buttercream, finished with edible 24k gold leaf.',
    ARRAY['/images/prod-birthday-floral.jpg', '/images/hero-cake.jpg'],
    4800, 5400,
    '[{"label":"1 lb","price_pkr":3200},{"label":"2 lb","price_pkr":4800},{"label":"3 lb","price_pkr":6900},{"label":"4 lb","price_pkr":8900}]'::jsonb,
    ARRAY['Belgian white chocolate', 'Organic pasture butter', 'Madagascar vanilla bean', 'Free-range eggs', 'Fresh strawberry compote', 'Edible gold leaf'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)'],
    24, TRUE, TRUE, FALSE, TRUE, TRUE, TRUE,
    ARRAY['Birthday', 'Anniversary', 'Bridal Shower'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111103',
    'Belgian Dark Truffle Ganache Cake',
    'belgian-dark-truffle-ganache',
    '70% Callebaut dark chocolate sponge with roasted hazelnut praline and mirror glaze.',
    'Sample catalogue creation: Three rich layers of dark cocoa buttermilk sponge layered with whipped 70% Belgian dark chocolate truffle ganache, roasted Piedmont hazelnut crunch, and hand-tempered chocolate shards.',
    ARRAY['/images/prod-chocolate-truffle.jpg'],
    4500, NULL,
    '[{"label":"1 lb","price_pkr":2950},{"label":"2 lb","price_pkr":4500},{"label":"3 lb","price_pkr":6400},{"label":"5 lb","price_pkr":10200}]'::jsonb,
    ARRAY['70% Belgian dark chocolate', 'Heavy dairy cream', 'Roasted hazelnuts', 'Dutch-process cocoa', 'Brown sugar', 'Espresso'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts (Hazelnuts)'],
    12, TRUE, TRUE, FALSE, FALSE, TRUE, TRUE,
    ARRAY['Birthday', 'Dinner Party', 'Congratulations'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'Ivory Pearl & Peony Three-Tier Wedding Cake',
    'ivory-pearl-peony-wedding-cake',
    'Three-tier sculpted bridal centerpiece with lemon elderflower and almond sponge.',
    'Sample catalogue creation: Designed for Pakistani nikah and walima receptions. Features alternating tiers of Sicilian lemon curd sponge and toasted almond praline cake, finished in matte ivory fondant with hand-crafted sugar peonies.',
    ARRAY['/images/prod-wedding-tier.jpg'],
    28500, 32000,
    '[{"label":"6 lb (2-Tier)","price_pkr":19500},{"label":"10 lb (3-Tier)","price_pkr":28500},{"label":"14 lb (Grand 3-Tier)","price_pkr":38000}]'::jsonb,
    ARRAY['Toasted almond flour', 'Organic butter', 'Sicilian lemon curd', 'Elderflower syrup', 'Artisan sugar paste', '24k edible gold leaf'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts (Almonds)'],
    72, TRUE, FALSE, FALSE, TRUE, TRUE, TRUE,
    ARRAY['Wedding', 'Nikah', 'Engagement'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111101',
    'Royal Pistachio & Rose Saffron Milk Cake',
    'pistachio-rose-saffron-milk-cake',
    'Cardamom sponge infused with saffron tres leches and crushed Iranian pistachios.',
    'Sample catalogue creation: A BakeBox signature fusion dessert loved across Lahore and Karachi. Warm green cardamom sponge soaked in Kashmiri saffron milk, topped with whipped mascarpone and roasted pistachios.',
    ARRAY['/images/prod-pistachio-rose.jpg'],
    3800, NULL,
    '[{"label":"1.5 lb Tray","price_pkr":3800},{"label":"3 lb Family Tray","price_pkr":6900}]'::jsonb,
    ARRAY['Iranian green pistachios', 'Kashmiri saffron', 'Green cardamom', 'Mascarpone cream', 'Condensed milk', 'Damask rose petals'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts (Pistachios)'],
    12, TRUE, TRUE, TRUE, FALSE, TRUE, TRUE,
    ARRAY['Eid', 'Family Gathering', 'Birthday'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111104',
    'Signature Atelier Cupcake Assortment (Box of 6)',
    'signature-atelier-cupcake-box',
    'Six gourmet cupcakes: Rose Pistachio, Belgian Fudge, and Salted Caramel.',
    'Sample catalogue creation: Baked fresh every morning and nestled in our ribbon-tied ivory presentation box. Includes two Rose Pistachio, two Belgian Chocolate Fudge, and two Salted Caramel Praline cupcakes.',
    ARRAY['/images/prod-cupcakes-box.jpg'],
    2250, 2500,
    '[{"label":"Box of 6","price_pkr":2250},{"label":"Box of 12","price_pkr":4200}]'::jsonb,
    ARRAY['Unsalted butter', 'Callebaut cocoa', 'Fresh cream', 'Pistachio paste', 'Sea salt caramel'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts'],
    6, TRUE, TRUE, FALSE, TRUE, TRUE, TRUE,
    ARRAY['Gift', 'Office Party', 'Birthday'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111105',
    'Artisan Chunky Cookie Collection (Box of 6)',
    'artisan-chunky-cookie-box',
    'Gooey center New York style cookies with dark chocolate chunks and pistachio cream.',
    'Sample catalogue creation: Crisp golden edges with molten centers. Includes Dark Chocolate Sea Salt, Roasted Pistachio White Chocolate, and Double Cocoa Fudge.',
    ARRAY['/images/prod-cookies-assorted.jpg'],
    2400, NULL,
    '[{"label":"Box of 6","price_pkr":2400},{"label":"Box of 12","price_pkr":4500}]'::jsonb,
    ARRAY['Brown butter', '70% chocolate chunks', 'Pistachio cream', 'Muscovado sugar', 'Maldon sea salt'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts'],
    4, FALSE, TRUE, TRUE, FALSE, TRUE, TRUE,
    ARRAY['Gift', 'Tea Time', 'Snack'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '11111111-1111-4111-8111-111111111106',
    'Salted Caramel & Walnut Belgian Brownie Slab',
    'salted-caramel-walnut-brownie-slab',
    'Intensely fudgy crackle-top dark chocolate brownies with toasted walnuts.',
    'Sample catalogue creation: Baked in small batches using melted couverture dark chocolate and French butter, swirled with house-made salted caramel and topped with toasted Kashmiri walnuts.',
    ARRAY['/images/prod-brownies-fudge.jpg'],
    2100, NULL,
    '[{"label":"Box of 6","price_pkr":2100},{"label":"Box of 12","price_pkr":3950}]'::jsonb,
    ARRAY['Couverture dark chocolate', 'French butter', 'Kashmiri walnuts', 'Fleur de sel', 'Cane sugar'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts (Walnuts)'],
    4, FALSE, TRUE, FALSE, FALSE, TRUE, TRUE,
    ARRAY['Gift', 'Congratulations', 'Tea Time'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    '11111111-1111-4111-8111-111111111107',
    'Brioche Filled Gourmet Donuts (Box of 6)',
    'brioche-filled-gourmet-donuts',
    '24-hour fermented pillowy brioche donuts glazed in vanilla bean, pistachio, and chocolate.',
    'Sample catalogue creation: Hand-rolled brioche dough cold-proofed for 24 hours for an ultra-light crumb, generously piped with Madagascar vanilla diplomat cream, pistachio praline, and Belgian milk chocolate.',
    ARRAY['/images/prod-donuts-brioche.jpg'],
    1950, NULL,
    '[{"label":"Box of 6","price_pkr":1950},{"label":"Box of 12","price_pkr":3700}]'::jsonb,
    ARRAY['Brioche flour', 'Madagascar vanilla', 'Whole milk', 'Pistachio cream', 'Belgian milk chocolate'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts'],
    6, FALSE, FALSE, TRUE, FALSE, TRUE, TRUE,
    ARRAY['Brunch', 'Birthday', 'Office Treat'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222209',
    '11111111-1111-4111-8111-111111111108',
    'French Butter Croissant & Danish Morning Box',
    'french-butter-croissant-danish-box',
    'Flaky laminated croissants, pain au chocolat, and raspberry almond danishes.',
    'Sample catalogue creation: Three-day laminated pastry craft using 82% European-style cultured butter. Served warm and crisp for weekend brunches and corporate mornings.',
    ARRAY['/images/prod-pastries-croissant.jpg'],
    2600, NULL,
    '[{"label":"Box of 6","price_pkr":2600},{"label":"Box of 10","price_pkr":4100}]'::jsonb,
    ARRAY['Cultured butter', 'T55 pastry flour', 'Dark chocolate batons', 'Almond frangipane', 'Fresh raspberries'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts (Almonds)'],
    12, FALSE, FALSE, TRUE, FALSE, TRUE, TRUE,
    ARRAY['Brunch', 'Corporate', 'Breakfast'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222210',
    '11111111-1111-4111-8111-111111111109',
    'Caramelized Lotus Biscoff Baked Cheesecake',
    'lotus-biscoff-baked-cheesecake',
    'Creamy Philadelphia & mascarpone cheesecake on speculoos crust with warm Biscoff drip.',
    'Sample catalogue creation: Slow-baked cream cheese and vanilla bean filling over a spiced speculoos biscuit base, crowned with melted Lotus Biscoff spread and crisp biscuit crumble.',
    ARRAY['/images/prod-cheesecake-lotus.jpg'],
    5200, 5800,
    '[{"label":"1.5 lb (6-inch)","price_pkr":3600},{"label":"2.5 lb (8-inch)","price_pkr":5200}]'::jsonb,
    ARRAY['Cream cheese', 'Mascarpone', 'Lotus Biscoff spread', 'Speculoos biscuits', 'Sour cream', 'Vanilla bean'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Soy'],
    18, TRUE, TRUE, FALSE, TRUE, TRUE, TRUE,
    ARRAY['Birthday', 'Anniversary', 'Dinner Party'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222211',
    '11111111-1111-4111-8111-111111111101',
    'Crimson Velvet & Cream Cheese Layer Cake',
    'crimson-velvet-cream-cheese-cake',
    'Velvety cocoa-kissed red velvet sponge paired with tangy whipped cream cheese frosting.',
    'Sample catalogue creation: Soft buttermilk crimson sponge balanced with delicate cocoa notes and silky whipped cream cheese frosting, finished with fresh raspberries and velvet crumbs.',
    ARRAY['/images/prod-red-velvet.jpg'],
    4400, NULL,
    '[{"label":"1 lb","price_pkr":2900},{"label":"2 lb","price_pkr":4400},{"label":"3 lb","price_pkr":6300}]'::jsonb,
    ARRAY['Buttermilk', 'Cream cheese', 'Light cocoa powder', 'Organic butter', 'Fresh raspberries'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)'],
    16, FALSE, TRUE, FALSE, FALSE, TRUE, TRUE,
    ARRAY['Anniversary', 'Birthday', 'Valentine'],
    ARRAY['Halal Certified']
  ),
  (
    '22222222-2222-4222-8222-222222222212',
    '11111111-1111-4111-8111-111111111110',
    'Palette-Knife Floral Bespoke Atelier Cake',
    'palette-knife-floral-atelier-cake',
    'Hand-painted buttercream floral cake customizable in flavor, color palette, and inscription.',
    'Sample catalogue creation: Each cake is individually sculpted by our senior pastry artists using palette-knife buttercream strokes and gold accents. Ideal for bespoke gifting or launch via our Custom Cake Designer.',
    ARRAY['/images/prod-custom-cake.jpg'],
    6500, NULL,
    '[{"label":"2 lb","price_pkr":6500},{"label":"3 lb","price_pkr":8900},{"label":"4 lb","price_pkr":11500}]'::jsonb,
    ARRAY['Swiss meringue buttercream', 'Choice of sponge', 'Edible gold paint', 'French macarons'],
    ARRAY['Dairy', 'Eggs', 'Wheat (Gluten)', 'Tree Nuts (Almonds in Macarons)'],
    48, TRUE, FALSE, TRUE, FALSE, TRUE, TRUE,
    ARRAY['Birthday', 'Bridal Shower', 'Anniversary'],
    ARRAY['Halal Certified']
  )
ON CONFLICT (slug) DO NOTHING;

-- Inventory for seeded products
INSERT INTO public.inventory (product_id, sku, stock_quantity, low_stock_threshold, is_available)
SELECT id, 'BB-' || LPAD(ROW_NUMBER() OVER (ORDER BY created_at)::text, 4, '0'), 18, 5, TRUE
FROM public.products
ON CONFLICT (product_id) DO NOTHING;

-- Sample Coupons
INSERT INTO public.coupons (code, description, discount_type, discount_value, min_order_pkr, max_discount_pkr, usage_limit, is_active) VALUES
  ('BAKE10', 'Welcome 10% off on orders above PKR 3,000', 'percentage', 10, 3000, 1500, 500, TRUE),
  ('SWEET500', 'Flat PKR 500 off on celebration orders above PKR 5,000', 'fixed', 500, 5000, 500, 250, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Clearly marked sample reviews
INSERT INTO public.reviews (product_id, author_name, rating, title, comment, is_verified_purchase, is_sample_review, status) VALUES
  ('22222222-2222-4222-8222-222222222201', 'Ayesha Siddiqui (Sample Review)', 5, 'Stunning craftsmanship in Lahore', 'Sample customer review: Ordered the 2 lb Blush Peony cake for my sister''s birthday in DHA Lahore. Arrived chilled and intact with delicate buttercream texture.', TRUE, TRUE, 'approved'),
  ('22222222-2222-4222-8222-222222222202', 'Hamza Tariq (Sample Review)', 5, 'Pure Belgian chocolate bliss', 'Sample customer review: Not overly sweet — rich 70% dark chocolate ganache and roasted hazelnut crunch. Everyone at the dinner asked where it was from.', TRUE, TRUE, 'approved'),
  ('22222222-2222-4222-8222-222222222204', 'Zainab Raza (Sample Review)', 5, 'Best pistachio milk cake in town', 'Sample customer review: Saffron milk soak and crushed Iranian pistachios felt indulgent without feeling heavy. Packaging looked like a boutique gift.', TRUE, TRUE, 'approved'),
  ('22222222-2222-4222-8222-222222222210', 'Bilal Mahmood (Sample Review)', 5, 'Creamy Lotus perfection', 'Sample customer review: Delivered right on time in Islamabad. The speculoos crust stayed crisp and the cheesecake texture was velvety.', TRUE, TRUE, 'approved')
ON CONFLICT DO NOTHING;
