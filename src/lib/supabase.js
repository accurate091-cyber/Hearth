import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^["']|["']$/g, '');

// เช็กว่าต้องขึ้นต้นด้วย https:// หรือ http:// เท่านั้น ไม่งั้น fallback กันเว็บล้ม
const isValidUrl = /^https?:\/\//i.test(rawUrl);
const supabaseUrl = isValidUrl ? rawUrl : '';
const supabaseAnonKey = rawKey;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    '⚠️ VITE_SUPABASE_URL หรือ VITE_SUPABASE_ANON_KEY ไม่ถูกต้อง กรุณาตรวจสอบใน GitHub Secrets (URL ต้องขึ้นต้นด้วย https://)'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

export const DIARY_IMAGE_BUCKET = 'diary-images';

export async function getSignedImageUrl(storagePath, expiresIn = 3600) {
  if (!isSupabaseConfigured || !storagePath) return null;

  const { data, error } = await supabase.storage
    .from(DIARY_IMAGE_BUCKET)
    .createSignedUrl(storagePath, expiresIn);

  if (error) {
    console.error('Error creating signed URL:', error.message);
    return null;
  }

  return data?.signedUrl || null;
}
