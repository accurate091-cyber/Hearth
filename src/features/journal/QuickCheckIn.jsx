import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { MOOD_OPTIONS, DEFAULT_TAGS } from '../../utils/moodConfig';
import ImageDropzone from './ImageDropzone';

/**
 * โหมดจดไว (Quick Check-in) สำหรับโปรเจกต์ Hearth
 * Props:
 * - onSave: async (entryData) => void  ฟังก์ชันรับข้อมูลไปบันทึกลง Supabase
 * - isSaving: boolean
 */
export default function QuickCheckIn({ onSave, isSaving = false }) {
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split('T')[0]
  );
  const [moodKey, setMoodKey] = useState('calm');
  const [moodScore, setMoodScore] = useState(7);
  const [selectedTags, setSelectedTags] = useState([]);
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);

  const activeMood =
    MOOD_OPTIONS.find((m) => m.key === moodKey) || MOOD_OPTIONS[1];

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!onSave) return;

    await onSave({
      entry_date: selectedDate,
      mode: 'quick',
      mood_key: moodKey,
      mood_score: moodScore,
      tags: selectedTags,
      content: content.trim(),
      prompt_used: null,
      images,
    });

    // ล้างค่าหลังบันทึกเสร็จ (ยกเว้นวันที่)
    setContent('');
    setSelectedTags([]);
    setImages([]);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 sm:p-7 shadow-sm"
    >
      {/* หัวข้อ & เลือกวันที่ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#3A322A] dark:text-[#F0EAE1] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C89B6E]" />
            เช็กอินความรู้สึกไวๆ
          </h2>
          <p className="text-xs text-[#8C7F72] mt-0.5">
            ใช้เวลาไม่กี่วินาที เก็บเฉดสีอารมณ์ของวันนี้ไว้
          </p>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FAF7F2] dark:bg-[#2A2520] px-3 py-1.5 text-sm text-[#4A4036] dark:text-[#E8E2D9] focus:outline-none focus:border-[#C89B6E]"
        />
      </div>

      {/* เลือกอารมณ์หลัก */}
      <div className="space-y-2.5">
        <label className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
          ตอนนี้ใจเป็นแบบไหน?
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {MOOD_OPTIONS.map((mood) => {
            const isSelected = mood.key === moodKey;
            return (
              <button
                key={mood.key}
                type="button"
                onClick={() => {
                  setMoodKey(mood.key);
                  // ปรับคะแนนเริ่มต้นให้อยู่กลางช่วงของอารมณ์นั้น
                  const mid = Math.round(
                    (mood.scoreRange[0] + mood.scoreRange[1]) / 2
                  );
                  setMoodScore(mid);
                }}
                style={{
                  borderColor: isSelected ? mood.color : undefined,
                  backgroundColor: isSelected ? mood.bgSoft : undefined,
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 transition ${
                  isSelected
                    ? 'ring-2 ring-offset-1 ring-[#C89B6E]/30 dark:bg-opacity-20'
                    : 'border-[#E6DFD3] dark:border-[#363029] bg-[#FAF7F2]/60 dark:bg-[#26221E] hover:border-[#C89B6E]'
                }`}
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-xs font-medium text-[#4A4036] dark:text-[#EAE3D9]">
                  {mood.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* สเกลระดับความรู้สึก 1-10 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-[#4A4036] dark:text-[#E8E2D9]">
            ระดับพลังงาน / ความสบายใจ
          </span>
          <span
            style={{ color: activeMood.color }}
            className="font-semibold text-base"
          >
            {moodScore} / 10
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="10"
          value={moodScore}
          onChange={(e) => setMoodScore(Number(e.target.value))}
          style={{ accentColor: activeMood.color }}
          className="w-full cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#9C9083]">
          <span>หน่วงมาก (1)</span>
          <span>กลางๆ (5)</span>
          <span>เต็มอิ่ม (10)</span>
        </div>
      </div>

      {/* แท็กสั้นๆ */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
          เกี่ยวข้องกับเรื่องอะไรบ้าง?
        </label>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? 'bg-[#6E5641] border-[#6E5641] text-[#FFFDF9]'
                    : 'bg-[#FAF7F2] dark:bg-[#28231F] border-[#E0D8CC] dark:border-[#3D362E] text-[#66594D] dark:text-[#CFC6BA] hover:border-[#C89B6E]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* โน้ตสั้นๆ */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
          บันทึกสั้นๆ ถึงวันนี้
        </label>
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="เขียนออกมาสั้นๆ 1-2 บรรทัด หรือเรื่องเล็กๆ ที่ทำให้ยิ้มได้..."
          className="w-full rounded-2xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FAF7F2] dark:bg-[#26221E] px-4 py-3 text-sm text-[#3A322A] dark:text-[#F0EAE1] placeholder:text-[#A3988C] focus:outline-none focus:border-[#C89B6E] resize-none"
        />
      </div>

      {/* แนบหรือกด Ctrl+V แปะรูปแคปหน้าจอ */}
      <ImageDropzone images={images} onChange={setImages} maxImages={4} />

      {/* ปุ่มบันทึก */}
      <button
        type="submit"
        disabled={isSaving}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#6E5641] hover:bg-[#5B4634] disabled:opacity-60 text-[#FFFDF9] py-3 text-sm font-medium transition shadow-sm"
      >
        <Check className="w-4 h-4" />
        {isSaving ? 'กำลังเก็บไว้ใน Hearth...' : 'บันทึกความรู้สึกวันนี้'}
      </button>
    </form>
  );
}
