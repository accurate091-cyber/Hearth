import { useState } from 'react';
import { RefreshCw, Feather, Check } from 'lucide-react';
import { MOOD_OPTIONS } from '../../utils/moodConfig';
import { getRandomPrompt } from '../../utils/prompts';
import ImageDropzone from './ImageDropzone';

/**
 * โหมดระบายยาว (Deep Journal) สำหรับโปรเจกต์ Hearth
 * ใช้ตัวแปรธีม --hearth-* ชุดเดียวกับ App.tsx และ QuickCheckIn.jsx
 */
export default function DeepJournal({
  selectedDate: propDate,
  onSelectDate,
  onSave,
  isSaving = false,
}) {
  const todayISO = new Date().toISOString().split('T')[0];
  const [localDate, setLocalDate] = useState(todayISO);

  const activeDate = propDate || localDate;
  const handleDateChange = (nextDate) => {
    const validDate = nextDate || todayISO;
    if (onSelectDate) {
      onSelectDate(validDate);
    } else {
      setLocalDate(validDate);
    }
  };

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
      entry_date: activeDate,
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
      style={{
        backgroundColor: 'var(--hearth-surface)',
        borderColor: 'var(--hearth-border)',
        color: 'var(--hearth-text)',
      }}
      className="space-y-6 rounded-3xl border p-5 sm:p-8 shadow-sm transition-colors"
    >
      {/* แถบบน: หัวข้อ + วันที่ */}
      <div
        style={{ borderColor: 'var(--hearth-border)' }}
        className="flex flex-wrap items-center justify-between gap-4 border-b pb-4"
      >
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Feather
              className="w-4 h-4"
              style={{ color: 'var(--hearth-accent)' }}
            />
            พื้นที่ระบายยาว
          </h2>
          <p
            style={{ color: 'var(--hearth-muted)' }}
            className="text-xs mt-0.5"
          >
            ไม่ต้องเรียบเรียงให้สวยหรู พิมพ์ทุกอย่างที่อยากวางลงตรงนี้ได้เลย
          </p>
        </div>

        <input
          type="date"
          value={activeDate}
          max={todayISO}
          onChange={(e) => handleDateChange(e.target.value)}
          style={{
            backgroundColor: 'var(--hearth-surface-soft)',
            borderColor: 'var(--hearth-border)',
            color: 'var(--hearth-text)',
          }}
          className="rounded-xl border px-3 py-1.5 text-sm focus:outline-none"
        />
      </div>

      {/* เลือกสีอารมณ์แบบแถวเดียว */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          style={{ color: 'var(--hearth-muted)' }}
          className="text-xs mr-1"
        >
          โทนอารมณ์วันนี้:
        </span>
        {MOOD_OPTIONS.map((mood) => {
          const active = mood.key === moodKey;
          return (
            <button
              key={mood.key}
              type="button"
              onClick={() => setMoodKey(mood.key)}
              style={
                active
                  ? {
                      borderColor: 'var(--hearth-accent)',
                      backgroundColor: 'var(--hearth-surface-soft)',
                      color: 'var(--hearth-text)',
                    }
                  : {
                      borderColor: 'var(--hearth-border)',
                      backgroundColor: 'var(--hearth-bg)',
                      color: 'var(--hearth-muted)',
                    }
              }
              className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition ${
                active ? 'font-medium ring-2 ring-[#A986F7]/25' : 'hover:opacity-90'
              }`}
            >
              <span>{mood.emoji}</span>
              <span>{mood.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* กล่องสุ่มคำถามชวนคิด */}
      <div
        style={{
          backgroundColor: 'var(--hearth-surface-soft)',
          borderColor: 'var(--hearth-border)',
        }}
        className="rounded-2xl border p-4 flex items-start justify-between gap-3"
      >
        <div className="space-y-1">
          <span
            style={{ color: 'var(--hearth-accent)' }}
            className="text-[11px] font-medium uppercase tracking-wide"
          >
            คำถามชวนคิด
          </span>
          <p
            style={{ color: 'var(--hearth-text)' }}
            className="text-sm leading-relaxed"
          >
            {usePrompt
              ? prompt
              : 'ปิดคำถามชวนคิดอยู่ — เขียนเรื่องที่คุณอยากเล่าได้อิสระเลย'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleShufflePrompt}
            title="สุ่มคำถามใหม่"
            style={{
              backgroundColor: 'var(--hearth-surface)',
              borderColor: 'var(--hearth-border)',
              color: 'var(--hearth-accent)',
            }}
            className="p-2 rounded-xl border hover:opacity-90 transition"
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
          style={{
            backgroundColor: 'var(--hearth-bg)',
            borderColor: 'var(--hearth-border)',
            color: 'var(--hearth-text)',
          }}
          className="w-full rounded-2xl border p-5 text-[15px] leading-relaxed focus:outline-none resize-y"
        />
        <div
          style={{ color: 'var(--hearth-muted)' }}
          className="flex justify-end text-[11px]"
        >
          {content.length} ตัวอักษร
        </div>
      </div>

      {/* แนบ/แปะรูปแคปหน้าจอ */}
      <ImageDropzone images={images} onChange={setImages} maxImages={4} />

      {/* ปุ่มบันทึก */}
      <button
        type="submit"
        disabled={isSaving || (!content.trim() && images.length === 0)}
        style={{
          background:
            'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
        }}
        className="w-full flex items-center justify-center gap-2 rounded-2xl disabled:opacity-50 text-white py-3 text-sm font-medium transition shadow-sm hover:opacity-95"
      >
        <Check className="w-4 h-4" />
        {isSaving
          ? 'กำลังเก็บไว้ใน Hearth...'
          : activeDate === todayISO
          ? 'เก็บบันทึกนี้ไว้ในห้องพักใจ'
          : `เก็บบันทึกวันที่ ${activeDate} ไว้ในห้องพักใจ`}
      </button>
    </form>
  );
}
