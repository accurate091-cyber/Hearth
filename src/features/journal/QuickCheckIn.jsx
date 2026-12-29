import { useState } from 'react';
import { Check, Sparkles, Plus, X, Trash2 } from 'lucide-react';
import {
  MOOD_OPTIONS,
  MOOD_GROUPS,
  DEFAULT_TAGS,
  CUSTOM_MOOD_COLORS,
} from '../../utils/moodConfig';
import ImageDropzone from './ImageDropzone';

const QUICK_EMOJIS = ['✨', '🌙', '💭', '🫂', '🫧', '🔥', '🌈', '🍵', '🦋', '💫', '😵‍💫', '🥳'];

export default function QuickCheckIn({
  selectedDate: propDate,
  onSelectDate,
  onSave,
  isSaving = false,
  moodOptions = MOOD_OPTIONS,
  onAddMood,
  onDeleteMood,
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

  const [activeGroup, setActiveGroup] = useState('all');
  const [selectedMoods, setSelectedMoods] = useState(['indescribable']);
  const [moodScore, setMoodScore] = useState(5);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customTag, setCustomTag] = useState('');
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

  const allMoods = moodOptions.length > 0 ? moodOptions : MOOD_OPTIONS;

  const primaryMoodKey = selectedMoods[0] || 'indescribable';
  const activeMood =
    allMoods.find((m) => m.key === primaryMoodKey) || allMoods[0];

  const selectedMoodObjects = selectedMoods
    .map((key) => allMoods.find((m) => m.key === key))
    .filter(Boolean);

  const visibleMoods =
    activeGroup === 'all'
      ? allMoods
      : allMoods.filter((m) => m.group === activeGroup);

  const toggleMood = (mood) => {
    setSelectedMoods((prev) => {
      const exists = prev.includes(mood.key);
      if (exists) {
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== mood.key);
      }
      const next = [...prev, mood.key];
      const avg = Math.round(
        next.reduce((sum, key) => {
          const item = allMoods.find((m) => m.key === key);
          if (!item) return sum + 5;
          return sum + (item.scoreRange[0] + item.scoreRange[1]) / 2;
        }, 0) / next.length
      );
      setMoodScore(avg);
      return next;
    });
  };

  const removeMood = (key) => {
    setSelectedMoods((prev) =>
      prev.length <= 1 ? prev : prev.filter((k) => k !== key)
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

  const handleDeleteCustomMood = async (e, mood) => {
    e.stopPropagation();
    if (!onDeleteMood || !mood.id) return;
    const confirmed = window.confirm(
      `ต้องการลบอารมณ์ "${mood.emoji} ${mood.shortLabel}" ใช่ไหม?`
    );
    if (!confirmed) return;
    await onDeleteMood(mood.id);
    setSelectedMoods((prev) => {
      const next = prev.filter((k) => k !== mood.key);
      return next.length > 0 ? next : ['indescribable'];
    });
  };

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

    const extraMoodTags = selectedMoodObjects
      .slice(1)
      .map((m) => `#${m.shortLabel}`);

    const mergedTags = Array.from(new Set([...selectedTags, ...extraMoodTags]));

    await onSave({
      entry_date: activeDate,
      mode: 'quick',
      mood_key: primaryMoodKey,
      mood_score: moodScore,
      tags: mergedTags,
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
      style={{
        backgroundColor: 'var(--hearth-surface)',
        borderColor: 'var(--hearth-border)',
        color: 'var(--hearth-text)',
      }}
      className="space-y-6 rounded-3xl border p-5 sm:p-7 shadow-sm transition-colors"
    >
      {/* หัวข้อ & เลือกวันที่ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles
              className="w-4 h-4"
              style={{ color: 'var(--hearth-accent)' }}
            />
            เช็กอินความรู้สึกไวๆ
          </h2>
          <p
            className="text-xs mt-0.5"
            style={{ color: 'var(--hearth-muted)' }}
          >
            เลือกได้หลายอารมณ์พร้อมกัน สลับหมวดแล้วที่เลือกไว้ไม่หาย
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

      {/* เลือกอารมณ์เชิงลึก (เลือกได้หลายอัน) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-medium">
            ตอนนี้ใจเป็นแบบไหน? (เลือกได้หลายอัน)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {MOOD_GROUPS.map((group) => {
              const active = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroup(group.id)}
                  style={
                    active
                      ? {
                          background:
                            'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
                          borderColor: 'transparent',
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: 'transparent',
                          borderColor: 'var(--hearth-border)',
                          color: 'var(--hearth-muted)',
                        }
                  }
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition"
                >
                  {group.label}
                </button>
              );
            })}
          </div>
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

        {/* กริดปุ่มอารมณ์ + ปุ่มเพิ่ม Mood */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {visibleMoods.map((mood) => {
            const isSelected = selectedMoods.includes(mood.key);
            return (
              <button
                key={mood.key}
                type="button"
                onClick={() => toggleMood(mood)}
                style={{
                  borderColor: isSelected
                    ? 'var(--hearth-accent)'
                    : 'var(--hearth-border)',
                  backgroundColor: isSelected
                    ? 'var(--hearth-surface-soft)'
                    : 'var(--hearth-bg)',
                  color: 'var(--hearth-text)',
                }}
                className={`relative flex flex-col items-center gap-1 rounded-2xl border p-3 transition text-center ${
                  isSelected ? 'ring-2 ring-[#A986F7]/30' : 'hover:opacity-90'
                }`}
              >
                {mood.isCustom && onDeleteMood && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => handleDeleteCustomMood(e, mood)}
                    title="ลบอารมณ์นี้"
                    className="absolute top-2 left-2 p-0.5 rounded-md opacity-45 hover:opacity-100 hover:text-rose-500 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </span>
                )}
                {isSelected && (
                  <span
                    style={{
                      background:
                        'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
                    }}
                    className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center text-white"
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-xs font-medium">{mood.shortLabel}</span>
              </button>
            );
          })}

          {onAddMood && (
            <button
              type="button"
              onClick={() => {
                setNewMoodGroup(activeGroup === 'all' ? 'calm' : activeGroup);
                setShowAddMood((prev) => !prev);
              }}
              style={{
                borderColor: 'var(--hearth-accent)',
                backgroundColor: 'var(--hearth-surface-soft)',
                color: 'var(--hearth-accent)',
              }}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-dashed p-3 transition hover:opacity-90"
            >
              <Plus className="w-5 h-5" />
              <span className="text-xs font-medium">เพิ่ม Mood</span>
            </button>
          )}
        </div>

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
              <span className="text-[11px]" style={{ color: 'var(--hearth-muted)' }}>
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
              <span className="text-[11px]" style={{ color: 'var(--hearth-muted)' }}>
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
                      newMoodColor === hex ? '2px solid var(--hearth-text)' : 'none',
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

        {/* คำอธิบายเฉดอารมณ์หลักที่เลือก */}
        {activeMood?.nuance && (
          <div
            style={{
              borderColor: 'var(--hearth-accent)',
              backgroundColor: 'var(--hearth-surface-soft)',
              color: 'var(--hearth-text)',
            }}
            className="rounded-2xl border-l-4 px-3.5 py-2.5 text-xs opacity-90"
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
          <span className="font-medium">ระดับพลังงาน / ความสบายใจ</span>
          <span
            style={{ color: 'var(--hearth-accent)' }}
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
          style={{ accentColor: 'var(--hearth-accent)' }}
          className="w-full cursor-pointer"
        />
        <div
          className="flex justify-between text-[11px]"
          style={{ color: 'var(--hearth-muted)' }}
        >
          <span>หน่วงมาก (1)</span>
          <span>กลางๆ (5)</span>
          <span>เต็มอิ่ม (10)</span>
        </div>
      </div>

      {/* แท็ก + เพิ่มแฮชแท็กเอง */}
      <div className="space-y-2.5">
        <label className="text-sm font-medium">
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
                style={
                  active
                    ? {
                        background:
                          'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
                        borderColor: 'transparent',
                        color: '#FFFFFF',
                      }
                    : {
                        backgroundColor: 'var(--hearth-bg)',
                        borderColor: 'var(--hearth-border)',
                        color: 'var(--hearth-muted)',
                      }
                }
                className="px-3 py-1.5 rounded-full text-xs font-medium border transition"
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
            style={{
              backgroundColor: 'var(--hearth-bg)',
              borderColor: 'var(--hearth-border)',
              color: 'var(--hearth-text)',
            }}
            className="flex-1 rounded-xl border px-3 py-2 text-xs focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustomTag}
            style={{
              backgroundColor: 'var(--hearth-surface-soft)',
              borderColor: 'var(--hearth-border)',
              color: 'var(--hearth-text)',
            }}
            className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-medium hover:opacity-90 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            เพิ่ม
          </button>
        </div>
      </div>

      {/* โน้ตสั้นๆ */}
      <div className="space-y-2">
        <label className="text-sm font-medium">บันทึกสั้นๆ ถึงวันนี้</label>
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="ไม่ต้องเรียบเรียงสวยก็ได้ แปะแค่คำสั้นๆ หรือสิ่งที่ติดอยู่ในหัวตอนนี้..."
          style={{
            backgroundColor: 'var(--hearth-bg)',
            borderColor: 'var(--hearth-border)',
            color: 'var(--hearth-text)',
          }}
          className="w-full rounded-2xl border px-4 py-3 text-sm focus:outline-none resize-none"
        />
      </div>

      {/* แนบหรือกด Ctrl+V แปะรูปแคปหน้าจอ */}
      <ImageDropzone images={images} onChange={setImages} maxImages={4} />

      {/* ปุ่มบันทึก */}
      <button
        type="submit"
        disabled={isSaving}
        style={{
          background:
            'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
        }}
        className="w-full flex items-center justify-center gap-2 rounded-2xl disabled:opacity-60 text-white py-3 text-sm font-medium transition shadow-sm hover:opacity-95"
      >
        <Check className="w-4 h-4" />
        {isSaving
          ? 'กำลังเก็บไว้ใน Hearth...'
          : activeDate === todayISO
          ? 'บันทึกความรู้สึกวันนี้'
          : `บันทึกความรู้สึกวันที่ ${activeDate}`}
      </button>
    </form>
  );
}
