-- BakeBox Supabase Storage Buckets & Policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'product-images',
    'product-images',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'custom-cake-references',
    'custom-cake-references',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'payment-receipts',
    'payment-receipts',
    FALSE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
ON CONFLICT (id) DO NOTHING;

-- Product Images: Public read, Admin upload/delete
CREATE POLICY "Public read product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

CREATE POLICY "Admins manage product images"
  ON storage.objects FOR ALL
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

-- Custom Cake Reference Images: Public read (for admin/order view), authenticated or guest upload via signed/server route
CREATE POLICY "Public read custom cake references"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'custom-cake-references');

CREATE POLICY "Authenticated users upload custom cake references"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'custom-cake-references' AND auth.role() = 'authenticated');

-- Payment Receipts: Owner or Admin read, authenticated upload
CREATE POLICY "Admins read payment receipts"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'payment-receipts' AND public.is_admin());
