import { supabase, DIARY_IMAGE_BUCKET, isSupabaseConfigured } from './supabase';

/**
 * บันทึกไดอารี่ลงตาราง diary_entries
 * จากนั้นอัปโหลดรูปทั้งหมดใน images[] ขึ้น Supabase Storage (bucket: diary-images)
 * และบันทึกข้อมูลรูปภาพลงตาราง entry_images
 */
export async function saveDiaryEntry(entryData, profileId = null) {
  if (!isSupabaseConfigured) {
    throw new Error('ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase');
  }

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

  const normalizedDate =
    entry_date || new Date().toISOString().split('T')[0];

  const { data: entry, error: entryError } = await supabase
    .from('diary_entries')
    .insert({
      profile_id: profileId,
      entry_date: normalizedDate,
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

  if (!images || images.length === 0) {
    return { entry, savedImages: [] };
  }

  const uploadedRows = [];

  for (const img of images) {
    if (!img.file) continue;

    const ext = img.file.name?.split('.').pop() || 'png';
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const folder = profileId ? `${profileId}/${normalizedDate}` : normalizedDate;
    const storagePath = `${folder}/${entry.id}_${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(DIARY_IMAGE_BUCKET)
      .upload(storagePath, img.file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('อัปโหลดรูปไม่สำเร็จ:', uploadError.message);
      continue;
    }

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
 * ดึงบันทึกความรู้สึกย้อนหลังสำหรับหน้ารีแคป (พร้อมรูปภาพถ้ามี)
 * @param {Object|number} options - จำนวนวันย้อนหลัง หรือ { days, date, monthPrefix }
 */
export async function fetchDiaryEntries(options = 30) {
  if (!isSupabaseConfigured) {
    return [];
  }

  const opts =
    typeof options === 'number' ? { days: options } : options || {};
  const { days = 30, date = null, monthPrefix = null } = opts;

  let query = supabase
    .from('diary_entries')
    .select(
      `
      id,
      entry_date,
      mode,
      mood_key,
      mood_score,
      tags,
      prompt_used,
      content,
      created_at,
      entry_images (
        id,
        storage_path,
        image_url,
        caption
      )
    `
    )
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (date) {
    query = query.eq('entry_date', date);
  } else if (monthPrefix) {
    query = query
      .gte('entry_date', `${monthPrefix}-01`)
      .lte('entry_date', `${monthPrefix}-31`);
  } else if (days > 0) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);
    const fromIso = fromDate.toISOString().split('T')[0];
    query = query.gte('entry_date', fromIso);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching diary entries:', error.message);
    throw error;
  }

  return data || [];
}

/**
 * ดึงรายการวันที่ที่มีบันทึก เพื่อใช้ทำจุด/ไฮไลต์บนปฏิทินย้อนหลัง
 */
export async function fetchEntryDates(days = 90) {
  if (!isSupabaseConfigured) {
    return [];
  }

  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  const fromIso = fromDate.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('diary_entries')
    .select('entry_date, mood_key')
    .gte('entry_date', fromIso)
    .order('entry_date', { ascending: false });

  if (error) {
    console.error('Error fetching entry dates:', error.message);
    throw error;
  }

  return data || [];
}

/**
 * ลบบันทึกย้อนหลังตาม id
 */
export async function deleteDiaryEntry(entryId) {
  if (!isSupabaseConfigured) {
    throw new Error('ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase');
  }

  const { error } = await supabase
    .from('diary_entries')
    .delete()
    .eq('id', entryId);

  if (error) {
    throw new Error(`ลบบันทึกไม่สำเร็จ: ${error.message}`);
  }
}
