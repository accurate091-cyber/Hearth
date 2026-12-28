import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    '⚠️ ไม่พบ VITE_SUPABASE_URL หรือ VITE_SUPABASE_ANON_KEY กรุณาตรวจสอบใน GitHub Settings → Secrets and variables → Actions'
  );
}

// ใช้ค่า fallback เพื่อป้องกัน createClient โยน Error ตอนเปิดหน้าเว็บหากยังไม่ได้ตั้งค่า Secrets
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

/**
 * ชื่อ Bucket สำหรับเก็บรูปภาพไดอารี่และภาพแคปหน้าจอ
 */
export const DIARY_IMAGE_BUCKET = 'diary-images';

/**
 * สร้าง Signed URL ชั่วคราวสำหรับแสดงรูปใน Private Bucket
 * @param {string} storagePath - path ของไฟล์ใน Supabase Storage
 * @param {number} expiresIn - อายุของลิงก์ (วินาที) ค่าเริ่มต้น 1 ชั่วโมง
 */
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
