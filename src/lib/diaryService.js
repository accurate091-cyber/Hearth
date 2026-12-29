import { supabase, DIARY_IMAGE_BUCKET, isSupabaseConfigured } from './supabase';
import { DEFAULT_SCORE_BY_GROUP } from '../utils/moodConfig';

async function attachSignedImageUrls(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return [];

  const paths = [];
  for (const entry of entries) {
    const imgs = Array.isArray(entry.entry_images) ? entry.entry_images : [];
    for (const img of imgs) {
      if (img?.storage_path) paths.push(img.storage_path);
    }
  }

  const signedMap = new Map();
  if (paths.length > 0) {
    const uniquePaths = Array.from(new Set(paths));
    const { data: signedList, error: signError } = await supabase.storage
      .from(DIARY_IMAGE_BUCKET)
      .createSignedUrls(uniquePaths, 60 * 60); // อายุ 1 ชั่วโมง

    if (!signError && Array.isArray(signedList)) {
      for (const item of signedList) {
        if (item?.path && item?.signedUrl) {
          signedMap.set(item.path, item.signedUrl);
        }
      }
    }
  }

  return entries.map((entry) => {
    const imgs = Array.isArray(entry.entry_images) ? entry.entry_images : [];
    return {
      ...entry,
      entry_images: imgs.map((img) => ({
        ...img,
        display_url:
          (img?.storage_path && signedMap.get(img.storage_path)) ||
          img?.image_url ||
          '',
      })),
    };
  });
}

// แปลงแถวจากตาราง custom_moods ให้หน้าตาตรงกับ MOOD_OPTIONS ใน moodConfig.js
function normalizeCustomMood(row) {
  const groupId = row.group_id || 'calm';
  const fallbackScore = DEFAULT_SCORE_BY_GROUP[groupId] || [5, 7];

  return {
    id: row.id,
    key: row.key,
    shortLabel: row.short_label,
    label: row.label || row.short_label,
    emoji: row.emoji || '✨',
    group: groupId,
    color: row.color || '#A986F7',
    bgSoft: row.bg_soft || `${row.color || '#A986F7'}24`,
    scoreRange: [
      Number.isFinite(row.score_min) ? row.score_min : fallbackScore[0],
      Number.isFinite(row.score_max) ? row.score_max : fallbackScore[1],
    ],
    nuance: row.nuance || '',
    isCustom: true,
  };
}

// ========================
// Custom Moods (Supabase)
// ========================

export async function fetchCustomMoods(profileId = null) {
  if (!isSupabaseConfigured) {
    return [];
  }

  let query = supabase
    .from('custom_moods')
    .select('*')
    .order('created_at', { ascending: true });

  if (profileId) {
    query = query.eq('profile_id', profileId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching custom moods:', error.message);
    return [];
  }

  return (data || []).map(normalizeCustomMood);
}

export async function createCustomMood(
  { shortLabel, emoji = '✨', group = 'calm', color = '#A986F7', nuance = '' },
  profileId = null
) {
  if (!isSupabaseConfigured) {
    throw new Error('ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase');
  }

  const cleanedLabel = shortLabel.trim();
  if (!cleanedLabel) {
    throw new Error('กรุณาใส่ชื่ออารมณ์');
  }

  const scoreRange = DEFAULT_SCORE_BY_GROUP[group] || [5, 7];
  const uniqueKey = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const payload = {
    profile_id: profileId,
    key: uniqueKey,
    short_label: cleanedLabel,
    label: cleanedLabel,
    emoji: emoji.trim() || '✨',
    group_id: group,
    color,
    bg_soft: `${color}24`,
    score_min: scoreRange[0],
    score_max: scoreRange[1],
    nuance: nuance.trim(),
  };

  const { data, error } = await supabase
    .from('custom_moods')
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(`เพิ่มอารมณ์ไม่สำเร็จ: ${error.message}`);
  }

  return normalizeCustomMood(data);
}

export async function deleteCustomMood(id) {
  if (!isSupabaseConfigured) {
    throw new Error('ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase');
  }

  const { error } = await supabase.from('custom_moods').delete().eq('id', id);

  if (error) {
    throw new Error(`ลบอารมณ์ไม่สำเร็จ: ${error.message}`);
  }
}

// ========================
// Diary Entries & Images
// ========================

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

  const normalizedDate = entry_date || new Date().toISOString().split('T')[0];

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

export async function fetchDiaryEntries(options = 30) {
  if (!isSupabaseConfigured) {
    return [];
  }

  const opts = typeof options === 'number' ? { days: options } : options || {};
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

  return attachSignedImageUrls(data || []);
}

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
