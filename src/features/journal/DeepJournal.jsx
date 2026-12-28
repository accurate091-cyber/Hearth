import { useState } from 'react';
import { RefreshCw, Feather, Check } from 'lucide-react';
import { MOOD_OPTIONS } from '../../utils/moodConfig';
import { getRandomPrompt } from '../../utils/prompts';
import ImageDropzone from './ImageDropzone';

/**
 * โหมดระบายยาว (Deep Journal) สำหรับโปรเจกต์ Hearth
 * Props:
 * - onSave: async (entryData) => void
 * - isSaving: boolean
 */
export default function DeepJournal({ onSave, isSaving = false }) {
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split('T')[0]
  );
  const [moodKey, setMoodKey] = useState('calm');
  const [prompt, setPrompt] = useState(() => getRandomPrompt());
  const [usePrompt, setUsePrompt] = useState(true);
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);

  const handleShufflePrompt = () => {
    setPrompt((prev) => getRandomPrompt(prev));
    setUsePrompt(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!onSave || (!content.trim() && images.length === 0)) return;

    const moodObj = MOOD_OPTIONS.find((m) => m.key === moodKey);
    const defaultScore = moodObj
      ? Math.round((moodObj.scoreRange[0] + moodObj.scoreRange[1]) / 2)
      : 6;

    await onSave({
      entry_date: selectedDate,
      mode: 'deep',
      mood_key: moodKey,
      mood_score: defaultScore,
      tags: [],
      prompt_used: usePrompt ? prompt : null,
      content: content.trim(),
      images,
    });

    setContent('');
    setImages([]);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 sm:p-8 shadow-sm"
    >
      {/* แถบบน: หัวข้อ + วันที่ + เลือกอารมณ์แบบกะทัดรัด */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEAE0] dark:border-[#332D27] pb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#3A322A] dark:text-[#F0EAE1] flex items-center gap-2">
            <Feather className="w-4 h-4 text-[#C89B6E]" />
            พื้นที่ระบายยาว
          </h2>
          <p className="text-xs text-[#8C7F72] mt-0.5">
            ไม่ต้องเรียบเรียงให้สวยหรู พิมพ์ทุกอย่างที่อยากวางลงตรงนี้ได้เลย
          </p>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FAF7F2] dark:bg-[#2A2520] px-3 py-1.5 text-sm text-[#4A4036] dark:text-[#E8E2D9] focus:outline-none focus:border-[#C89B6E]"
        />
      </div>

      {/* เลือกสีอารมณ์แบบแถวเดียว */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#8C7F72] mr-1">โทนอารมณ์วันนี้:</span>
        {MOOD_OPTIONS.map((mood) => {
          const active = mood.key === moodKey;
          return (
            <button
              key={mood.key}
              type="button"
              onClick={() => setMoodKey(mood.key)}
              style={{
                borderColor: active ? mood.color : undefined,
                backgroundColor: active ? mood.bgSoft : undefined,
              }}
              className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition ${
                active
                  ? 'font-medium text-[#3A322A]'
                  : 'border-[#E6DFD3] dark:border-[#363029] text-[#7A6E62] dark:text-[#B5ABA0] hover:border-[#C89B6E]'
              }`}
            >
              <span>{mood.emoji}</span>
              <span>{mood.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* กล่องสุ่มคำถามชวนคิด */}
      <div className="rounded-2xl bg-[#F7F1E6] dark:bg-[#28231D] border border-[#EAE0CE] dark:border-[#3C342B] p-4 flex items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[11px] font-medium uppercase tracking-wide text-[#B08357]">
            คำถามชวนคิด
          </span>
          <p className="text-sm text-[#4A4036] dark:text-[#EDE6DC] leading-relaxed">
            {usePrompt ? prompt : 'ปิดคำถามชวนคิดอยู่ — เขียนเรื่องที่คุณอยากเล่าได้อิสระเลย'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleShufflePrompt}
            title="สุ่มคำถามใหม่"
            className="p-2 rounded-xl bg-[#FFFDF9] dark:bg-[#1F1B18] border border-[#E0D5C3] dark:border-[#3F372E] text-[#6E5641] dark:text-[#E0C8A8] hover:border-[#C89B6E] transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* พื้นที่เขียนยาวเน้นสมาธิ */}
      <div className="space-y-1.5">
        <textarea
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="ค่อยๆ เริ่มพิมพ์ตรงนี้... วันนี้มีอะไรที่อยากเล่า หรืออยากวางทิ้งไว้ก่อนนอนไหม?"
          className="w-full rounded-2xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FAF7F2]/50 dark:bg-[#24201C] p-5 text-[15px] leading-relaxed text-[#3A322A] dark:text-[#F0EAE1] placeholder:text-[#A3988C] focus:outline-none focus:border-[#C89B6E] resize-y"
        />
        <div className="flex justify-end text-[11px] text-[#9C9083]">
          {content.length} ตัวอักษร
        </div>
      </div>

      {/* แนบ/แปะรูปแคปหน้าจอ */}
      <ImageDropzone images={images} onChange={setImages} maxImages={4} />

      {/* ปุ่มบันทึก */}
      <button
        type="submit"
        disabled={isSaving || (!content.trim() && images.length === 0)}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#6E5641] hover:bg-[#5B4634] disabled:opacity-50 text-[#FFFDF9] py-3 text-sm font-medium transition shadow-sm"
      >
        <Check className="w-4 h-4" />
        {isSaving ? 'กำลังเก็บไว้ใน Hearth...' : 'เก็บบันทึกนี้ไว้ในห้องพักใจ'}
      </button>
    </form>
  );
}
