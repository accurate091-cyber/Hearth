import { useState } from 'react';
import { Check, Sparkles, Plus } from 'lucide-react';
import {
  MOOD_OPTIONS,
  MOOD_GROUPS,
  DEFAULT_TAGS,
} from '../../utils/moodConfig';
import ImageDropzone from './ImageDropzone';

export default function QuickCheckIn({ onSave, isSaving = false }) {
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split('T')[0]
  );
  const [activeGroup, setActiveGroup] = useState('all');
  const [moodKey, setMoodKey] = useState('indescribable');
  const [moodScore, setMoodScore] = useState(5);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customTag, setCustomTag] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);

  const activeMood =
    MOOD_OPTIONS.find((m) => m.key === moodKey) || MOOD_OPTIONS[0];

  const visibleMoods =
    activeGroup === 'all'
      ? MOOD_OPTIONS
      : MOOD_OPTIONS.filter((m) => m.group === activeGroup);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned) return;
    const formatted = cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
    if (!selectedTags.includes(formatted)) {
      setSelectedTags((prev) => [...prev, formatted]);
    }
    setCustomTag('');
  };

  const allDisplayTags = Array.from(
    new Set([...DEFAULT_TAGS, ...selectedTags])
  );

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

    setContent('');
    setSelectedTags([]);
    setCustomTag('');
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
            ไม่ต้องนิยามให้สวยหรู แค่เลือกคำที่ใกล้เคียงกับใจตอนนี้ที่สุด
          </p>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FAF7F2] dark:bg-[#2A2520] px-3 py-1.5 text-sm text-[#4A4036] dark:text-[#E8E2D9] focus:outline-none focus:border-[#C89B6E]"
        />
      </div>

      {/* เลือกอารมณ์เชิงลึก */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
            ตอนนี้ใจเป็นแบบไหน?
          </label>
          <div className="flex flex-wrap gap-1.5">
            {MOOD_GROUPS.map((group) => {
              const active = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroup(group.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                    active
                      ? 'bg-[#6E5641] border-[#6E5641] text-[#FFFDF9]'
                      : 'bg-transparent border-[#E0D8CC] dark:border-[#3D362E] text-[#7A6E62] dark:text-[#B5ABA0] hover:border-[#C89B6E]'
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {visibleMoods.map((mood) => {
            const isSelected = mood.key === moodKey;
            return (
              <button
                key={mood.key}
                type="button"
                onClick={() => {
                  setMoodKey(mood.key);
                  const mid = Math.round(
                    (mood.scoreRange[0] + mood.scoreRange[1]) / 2
                  );
                  setMoodScore(mid);
                }}
                style={{
                  borderColor: isSelected ? mood.color : undefined,
                  backgroundColor: isSelected ? mood.bgSoft : undefined,
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 transition text-center ${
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

        {/* คำอธิบายเฉดอารมณ์ที่เลือก */}
        {activeMood?.nuance && (
          <div
            style={{ borderColor: activeMood.color }}
            className="rounded-2xl border-l-4 bg-[#FAF7F2] dark:bg-[#26221E] px-3.5 py-2.5 text-xs text-[#5C4E41] dark:text-[#D9CFC2]"
          >
            <span className="font-semibold">
              {activeMood.emoji} {activeMood.shortLabel}:
            </span>{' '}
            {activeMood.nuance}
          </div>
        )}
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

      {/* แท็ก + เพิ่มแฮชแท็กเอง */}
      <div className="space-y-2.5">
        <label className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
          เกี่ยวข้องกับเรื่องหรือภาวะอะไรบ้าง?
        </label>
        <div className="flex flex-wrap gap-2">
          {allDisplayTags.map((tag) => {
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

        <div className="flex gap-2 pt-1">
          <input
            type="text"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomTag();
              }
            }}
            placeholder="พิมพ์แท็กเพิ่มเอง เช่น #คิดถึงบ้าน"
            className="flex-1 rounded-xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FAF7F2] dark:bg-[#26221E] px-3 py-2 text-xs text-[#3A322A] dark:text-[#F0EAE1] placeholder:text-[#A3988C] focus:outline-none focus:border-[#C89B6E]"
          />
          <button
            type="button"
            onClick={handleAddCustomTag}
            className="inline-flex items-center gap-1 rounded-xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FFFDF9] dark:bg-[#2A2520] px-3 py-2 text-xs font-medium text-[#6E5641] dark:text-[#E5D5C0] hover:border-[#C89B6E] transition"
          >
            <Plus className="w-3.5 h-3.5" />
            เพิ่ม
          </button>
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
          placeholder="ไม่ต้องเรียบเรียงสวยก็ได้ แปะแค่คำสั้นๆ หรือสิ่งที่ติดอยู่ในหัวตอนนี้..."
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
