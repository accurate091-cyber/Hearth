import { useState } from 'react';
import { saveDiaryEntry } from './lib/diaryService';
import QuickCheckIn from './features/journal/QuickCheckIn';

const [isSaving, setIsSaving] = useState(false);

const handleSaveEntry = async (entryData) => {
  try {
    setIsSaving(true);
    await saveDiaryEntry(entryData); // ถ้ามีระบบ PIN ให้ส่ง profileId เป็นตัวที่ 2
    alert('บันทึกไว้ในห้องพักใจเรียบร้อยแล้ว 🍵');
  } catch (err) {
    alert(err.message);
  } finally {
    setIsSaving(false);
  }
};

// ส่งให้คอมโพเนนต์
<QuickCheckIn onSave={handleSaveEntry} isSaving={isSaving} />
