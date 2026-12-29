import { useState } from 'react';
import { RefreshCw, Feather, Check, Plus, X } from 'lucide-react';
import {
  MOOD_OPTIONS,
  MOOD_GROUPS,
  CUSTOM_MOOD_COLORS,
} from '../../utils/moodConfig';
import { getRandomPrompt } from '../../utils/prompts';
import ImageDropzone from './ImageDropzone';

const QUICK_EMOJIS = [
  '✨',
  '🌙',
  '💭',
  '🫂',
  '🫧',
  '🔥',
  '🌈',
  '🍵',
  '🦋',
  '💫',
  '😵‍💫',
  '🥳',
];

/**
 * โหมดระบายยาว (Deep Journal) สำหรับโปรเจกต์ Hearth
 * ใช้ตัวแปรธีม --hearth-* ชุดเดียวกับ App.tsx และ QuickCheckIn.jsx
 */
export default function DeepJournal({
  selectedDate: propDate,
  onSelectDate,
  onSave,
  isSaving = false,
  moodOptions = MOOD_OPTIONS,
  onAddMood,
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

  const allMoods = moodOptions.length > 0 ? moodOptions : MOOD_OPTIONS;

  const [selectedMoods, setSelectedMoods] = useState(['calm']);
  const [prompt, setPrompt] = useState(() => getRandomPrompt());
  const [usePrompt, setUsePrompt] = useState(true);
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);

  // state สำหรับฟอร์มเพิ่ม Mood เอง
  const [showAddMood, setShowAddMood] = useState(false);
  const [newMoodLabel, setNewMoodLabel] = useState('');
  const [newMoodEmoji, setNewMoodEmoji] = useState('✨');
  const [newMoodGroup, setNewMoodGroup] = useState('calm');
  const [newMoodColor, setNewMoodColor] = useState(CUSTOM_MOOD_COLORS[0]);
  const [newMoodNuance, setNewMoodNuance] = useState('');
  const [isAddingMood, setIsAddingMood] = useState(false);

  const primaryMoodKey = selectedMoods[0] || 'calm';
  const selectedMoodObjects = selectedMoods
    .map((key) => allMoods.find((m) => m.key === key))
    .filter(Boolean);

  const toggleMood = (moodKey) => {
    setSelectedMoods((prev) => {
      if (prev.includes(moodKey)) {
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== moodKey);
      }
      return [...prev, moodKey];
    });
  };

  const removeMood = (moodKey) => {
    setSelectedMoods((prev) =>
      prev.length <= 1 ? prev : prev.filter((k) => k !== moodKey)
    );
  };

  const handleCreateMood = async () => {
    if (!onAddMood || !newMoodLabel.trim()) return;
    try {
      setIsAddingMood(true);
      const created = await onAddMood({
        shortLabel: newMoodLabel.trim(),
        emoji: newMoodEmoji.trim() || '✨',
        group: newMoodGroup,
        color: newMoodColor,
        nuance: newMoodNuance.trim(),
      });
      if (created?.key) {
        setSelectedMoods((prev) => [...prev, created.key]);
      }
      setNewMoodLabel('');
      setNewMoodEmoji('✨');
      setNewMoodNuance('');
      setShowAddMood(false);
    } finally {
      setIsAddingMood(false);
    }
  };

  const handleShufflePrompt = () => {
    setPrompt((prev) => getRandomPrompt(prev));
    setUsePrompt(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!onSave || (!content.trim() && images.length === 0)) return;

    const scores = selectedMoodObjects.map((m) =>
      m.scoreRange
        ? Math.round((m.scoreRange[0] + m.scoreRange[1]) / 2)
        : 6
    );
    const avgScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 6;

    const extraMoodTags = selectedMoodObjects
      .slice(1)
      .map((m) => `#${m.shortLabel}`);

    await onSave({
      entry_date: activeDate,
      mode: 'deep',
      mood_key: primaryMoodKey,
      mood_score: avgScore,
      tags: Array.from(new Set(extraMoodTags)),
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

      {/* เลือกอารมณ์ได้หลายอัน */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            style={{ color: 'var(--hearth-muted)' }}
            className="text-xs mr-1"
          >
            โทนอารมณ์วันนี้ (เลือกได้หลายอัน):
          </span>
          {allMoods.map((mood) => {
            const active = selectedMoods.includes(mood.key);
            return (
              <button
                key={mood.key}
                type="button"
                onClick={() => toggleMood(mood.key)}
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
                  active
                    ? 'font-medium ring-2 ring-[#A986F7]/25'
                    : 'hover:opacity-90'
                }`}
              >
                <span>{mood.emoji}</span>
                <span>{mood.shortLabel}</span>
              </button>
            );
          })}

          {onAddMood && (
            <button
              type="button"
              onClick={() => setShowAddMood((prev) => !prev)}
              style={{
                borderColor: 'var(--hearth-accent)',
                backgroundColor: 'var(--hearth-surface-soft)',
                color: 'var(--hearth-accent)',
              }}
              className="inline-flex items-center gap-1 rounded-full border border-dashed px-3 py-1 text-xs font-medium transition hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" />
              เพิ่ม Mood
            </button>
          )}
        </div>

        {/* แถบสรุปอารมณ์ที่เลือกไว้ */}
        {selectedMoodObjects.length > 0 && (
          <div
            style={{
              backgroundColor: 'var(--hearth-surface-soft)',
              borderColor: 'var(--hearth-border)',
            }}
            className="flex flex-wrap items-center gap-2 rounded-2xl border px-3 py-2"
          >
            <span
              className="text-[11px] font-medium"
              style={{ color: 'var(--hearth-muted)' }}
            >
              เลือกไว้ ({selectedMoodObjects.length}):
            </span>
            {selectedMoodObjects.map((mood) => (
              <span
                key={mood.key}
                style={{
                  borderColor: mood.color,
                  backgroundColor: 'var(--hearth-surface)',
                  color: 'var(--hearth-text)',
                }}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium"
              >
                <span>{mood.emoji}</span>
                <span>{mood.shortLabel}</span>
                {selectedMoodObjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMood(mood.key)}
                    aria-label={`เอา ${mood.shortLabel} ออก`}
                    className="ml-0.5 opacity-60 hover:opacity-100 hover:text-rose-500 transition"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {/* ฟอร์มเพิ่ม Mood เอง (ซิงก์ขึ้น Supabase) */}
        {showAddMood && onAddMood && (
          <div
            style={{
              backgroundColor: 'var(--hearth-surface-soft)',
              borderColor: 'var(--hearth-border)',
            }}
            className="rounded-2xl border p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">สร้าง Mood ใหม่ของคุณ</span>
              <button
                type="button"
                onClick={() => setShowAddMood(false)}
                className="opacity-60 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newMoodLabel}
                onChange={(e) => setNewMoodLabel(e.target.value)}
                placeholder="ชื่ออารมณ์ เช่น เหงา ๆ"
                style={{
                  backgroundColor: 'var(--hearth-bg)',
                  borderColor: 'var(--hearth-border)',
                  color: 'var(--hearth-text)',
                }}
                className="sm:col-span-2 rounded-xl border px-3 py-2 text-xs focus:outline-none"
              />
              <input
                type="text"
                value={newMoodEmoji}
                onChange={(e) => setNewMoodEmoji(e.target.value)}
                placeholder="อิโมจิ"
                maxLength={4}
                style={{
                  backgroundColor: 'var(--hearth-bg)',
                  borderColor: 'var(--hearth-border)',
                  color: 'var(--hearth-text)',
                }}
                className="rounded-xl border px-3 py-2 text-xs text-center focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setNewMoodEmoji(em)}
                  style={{
                    backgroundColor: 'var(--hearth-bg)',
                    borderColor:
                      newMoodEmoji === em
                        ? 'var(--hearth-accent)'
                        : 'var(--hearth-border)',
                  }}
                  className="w-7 h-7 rounded-lg border text-sm hover:opacity-90 transition"
                >
                  {em}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[11px]"
                style={{ color: 'var(--hearth-muted)' }}
              >
                กลุ่ม:
              </span>
              {MOOD_GROUPS.filter((g) => g.id !== 'all').map((g) => {
                const active = newMoodGroup === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setNewMoodGroup(g.id)}
                    style={
                      active
                        ? {
                            background:
                              'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
                            color: '#FFFFFF',
                            borderColor: 'transparent',
                          }
                        : {
                            backgroundColor: 'var(--hearth-bg)',
                            borderColor: 'var(--hearth-border)',
                            color: 'var(--hearth-muted)',
                          }
                    }
                    className="px-2.5 py-1 rounded-full border text-[11px] font-medium transition"
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[11px]"
                style={{ color: 'var(--hearth-muted)' }}
              >
                สี:
              </span>
              {CUSTOM_MOOD_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setNewMoodColor(hex)}
                  style={{
                    backgroundColor: hex,
                    outline:
                      newMoodColor === hex
                        ? '2px solid var(--hearth-text)'
                        : 'none',
                    outlineOffset: '2px',
                  }}
                  className="w-5 h-5 rounded-full transition"
                />
              ))}
            </div>

            <input
              type="text"
              value={newMoodNuance}
              onChange={(e) => setNewMoodNuance(e.target.value)}
              placeholder="คำอธิบายสั้น ๆ (ไม่บังคับ)"
              style={{
                backgroundColor: 'var(--hearth-bg)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
            />

            <button
              type="button"
              onClick={handleCreateMood}
              disabled={isAddingMood || !newMoodLabel.trim()}
              style={{
                background:
                  'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
              }}
              className="w-full rounded-xl py-2 text-xs font-medium text-white disabled:opacity-50 transition"
            >
              {isAddingMood ? 'กำลังบันทึก...' : 'บันทึก Mood ใหม่'}
            </button>
          </div>
        )}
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
