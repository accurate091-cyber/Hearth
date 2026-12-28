import { supabase, DIARY_IMAGE_BUCKET, isSupabaseConfigured } from './supabase';

/**
 * บันทึกไดอารี่ลงตาราง diary_entries
 * จากนั้นอัปโหลดรูปทั้งหมดใน images[] ขึ้น Supabase Storage (bucket: diary-images)
 * และบันทึกข้อมูลรูปภาพลงตาราง entry_images
 *
 * @param {Object} entryData - ข้อมูลที่ส่งมาจาก QuickCheckIn หรือ DeepJournal
 * @param {string|null} profileId - id ของผู้ใช้จากตาราง profiles (ถ้ามี)
 */
export async function saveDiaryEntry(entryData, profileId = null) {
  const {
    entry_date,
    mode,
    mood_key,
    mood_score,
    tags = [],
    prompt_used = null,
    content = '',
    images = [],
  } = entryData;

  // 1. บันทึกข้อความและอารมณ์ลงตาราง diary_entries ก่อน เพื่อเอา id มาผูกกับรูป
  const { data: entry, error: entryError } = await supabase
    .from('diary_entries')
    .insert({
      profile_id: profileId,
      entry_date,
      mode,
      mood_key,
      mood_score,
      tags,
      prompt_used,
      content,
    })
    .select()
    .single();

  if (entryError) {
    throw new Error(`บันทึกข้อความไม่สำเร็จ: ${entryError.message}`);
  }

  // 2. ถ้าไม่มีรูปแนบมา ส่งผลลัพธ์กลับได้เลย
  if (!images || images.length === 0) {
    return { entry, savedImages: [] };
  }

  // 3. อัปโหลดรูปภาพขึ้น Storage bucket 'diary-images'
  const uploadedRows = [];

  for (const img of images) {
    if (!img.file) continue;

    // ตั้งชื่อไฟล์ไม่ให้ซ้ำกัน แยกตามโฟลเดอร์วันที่/entry_id
    const ext = img.file.name?.split('.').pop() || 'png';
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const folder = profileId ? `${profileId}/${entry_date}` : entry_date;
    const storagePath = `${folder}/${entry.id}_${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(DIARY_IMAGE_BUCKET)
      .upload(storagePath, img.file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('อัปโหลดรูปไม่สำเร็จ:', uploadError.message);
      continue; // ข้ามรูปที่พลาด เพื่อให้รูปอื่นและข้อความยังถูกบันทึกต่อได้
    }

    // ดึง Public URL (กรณีตั้ง Private Bucket ให้เก็บ storage_path ไว้สร้าง Signed URL ตอนแสดงผล)
    const { data: publicUrlData } = supabase.storage
      .from(DIARY_IMAGE_BUCKET)
      .getPublicUrl(storagePath);

    uploadedRows.push({
      entry_id: entry.id,
      storage_path: storagePath,
      image_url: publicUrlData?.publicUrl || storagePath,
      caption: img.caption || '',
    });
  }

  // 4. บันทึกข้อมูลรูปภาพทั้งหมดลงตาราง entry_images
  let savedImages = [];
  if (uploadedRows.length > 0) {
    const { data: imgData, error: imgInsertError } = await supabase
      .from('entry_images')
      .insert(uploadedRows)
      .select();

    if (imgInsertError) {
      console.error('บันทึกข้อมูลรูปลงตารางไม่สำเร็จ:', imgInsertError.message);
    } else {
      savedImages = imgData || [];
    }
  }

  return { entry, savedImages };
}

/**
 * ดึงบันทึกความรู้สึกย้อนหลังสำหรับหน้ารีแคป
 * @param {number} days - จำนวนวันย้อนหลัง (ค่าเริ่มต้น 30 วัน)
 */
export async function fetchDiaryEntries(days = 30) {
  if (!isSupabaseConfigured) {
    return [];
  }

  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  const fromIso = fromDate.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('diary_entries')
    .select('id, entry_date, mode, mood_key, mood_score, tags, content, created_at')
    .gte('entry_date', fromIso)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching diary entries:', error.message);
    throw error;
  }

  return data || [];
}
