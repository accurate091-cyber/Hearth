import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ ไม่พบ VITE_SUPABASE_URL หรือ VITE_SUPABASE_ANON_KEY กรุณาตรวจสอบการตั้งค่า Environment Variables บน Vercel หรือไฟล์ .env'
  );
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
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
  const { data, error } = await supabase.storage
    .from(DIARY_IMAGE_BUCKET)
    .createSignedUrl(storagePath, expiresIn);

  if (error) {
    console.error('Error creating signed URL:', error.message);
    return null;
  }

  return data?.signedUrl || null;
}
