import { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Feather,
  BarChart3,
  Sun,
  Moon,
  Lock,
  Calendar,
} from 'lucide-react';
import PinLock from './components/PinLock';
import MoodCardExport from './components/MoodCardExport';
import QuickCheckIn from './features/journal/QuickCheckIn';
import DeepJournal from './features/journal/DeepJournal';
import RecapView from './features/recap/RecapView';
import {
  saveDiaryEntry,
  fetchCustomMoods,
  createCustomMood,
  deleteCustomMood,
} from './lib/diaryService';
import { MOOD_OPTIONS, buildMoodMap } from './utils/moodConfig';

const PIN_STORAGE_KEY = 'hearth_pin_v1';
const THEME_STORAGE_KEY = 'hearth_theme_v1';

const getTodayISO = () => new Date().toISOString().split('T')[0];

export default function App() {
  const [savedPin, setSavedPin] = useState(() =>
    localStorage.getItem(PIN_STORAGE_KEY)
  );
  const [unlocked, setUnlocked] = useState(false);
  const [activeMode, setActiveMode] = useState('quick');
  const [selectedDate, setSelectedDate] = useState(getTodayISO);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark';
  });
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [lastSavedEntry, setLastSavedEntry] = useState(null);

  // เก็บ Custom Moods ที่ดึงจาก Supabase
  const [customMoods, setCustomMoods] = useState([]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'light');
    }
  }, [isDark]);

  // โหลด Custom Moods เมื่อปลดล็อกแอป
  useEffect(() => {
    if (!unlocked) return;
    fetchCustomMoods()
      .then((rows) => setCustomMoods(rows))
      .catch((err) => console.error('โหลดอารมณ์ที่เพิ่มเองไม่สำเร็จ:', err));
  }, [unlocked]);

  const allMoods = useMemo(
    () => [...MOOD_OPTIONS, ...customMoods],
    [customMoods]
  );

  const moodMap = useMemo(() => buildMoodMap(customMoods), [customMoods]);

  const handleSetPin = (pin) => {
    localStorage.setItem(PIN_STORAGE_KEY, pin);
    setSavedPin(pin);
  };

  const handleAddCustomMood = async (payload) => {
    try {
      const created = await createCustomMood(payload);
      setCustomMoods((prev) => [...prev, created]);
      setToast(`เพิ่มอารมณ์ "${created.emoji} ${created.shortLabel}" เรียบร้อยแล้ว ✨`);
      return created;
    } catch (err) {
      setToast(err.message || 'เพิ่มอารมณ์ไม่สำเร็จ');
      throw err;
    }
  };

  const handleDeleteCustomMood = async (moodId) => {
    try {
      await deleteCustomMood(moodId);
      setCustomMoods((prev) => prev.filter((m) => m.id !== moodId));
      setToast('ลบอารมณ์ที่เพิ่มเองเรียบร้อยแล้ว');
    } catch (err) {
      setToast(err.message || 'ลบอารมณ์ไม่สำเร็จ');
    }
  };

  const handleSaveEntry = async (entryData) => {
    try {
      setIsSaving(true);
      setToast('');
      const entryDate = entryData.entry_date || selectedDate;
      const payload = {
        ...entryData,
        entry_date: entryDate,
      };
      const { entry } = await saveDiaryEntry(payload);
      setLastSavedEntry({
        ...entry,
        entry_date: entry?.entry_date || entryDate,
        tags: entryData.tags || [],
      });
      setRefreshKey((prev) => prev + 1);
      setToast(`เก็บความรู้สึกของวันที่ ${entryDate} ไว้ใน Hearth เรียบร้อยแล้ว 🦄`);
    } catch (err) {
      setToast(err.message || 'บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  if (!unlocked) {
    return (
      <PinLock
        savedPin={savedPin}
        onSetPin={handleSetPin}
        onUnlock={() => setUnlocked(true)}
      />
    );
  }

  const todayISO = getTodayISO();

  return (
    <div
      style={{ backgroundColor: 'var(--hearth-bg)', color: 'var(--hearth-text)' }}
      className="min-h-screen"
    >
      <header
        style={{
          backgroundColor: isDark
            ? 'rgba(19, 15, 31, 0.82)'
            : 'rgba(247, 243, 255, 0.82)',
          borderColor: 'var(--hearth-border)',
        }}
        className="sticky top-0 z-10 backdrop-blur border-b"
      >
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              style={{
                background: isDark
                  ? 'linear-gradient(135deg, #3B245E, #233B63)'
                  : 'linear-gradient(135deg, #F5DCFF, #DCEEFF)',
                color: isDark ? '#E9D5FF' : '#6D47C7',
              }}
              className="w-9 h-9 rounded-2xl flex items-center justify-center text-base shadow-sm"
            >
              🦄
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">Hearth</h1>
              <p style={{ color: 'var(--hearth-muted)' }} className="text-[11px]">
                {isDark ? 'ยูนิคอร์นดาร์ก · ห้องพักใจ' : 'ยูนิคอร์นพาสเทล · ห้องพักใจ'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              title={isDark ? 'สลับเป็นยูนิคอร์นพาสเทล' : 'สลับเป็นยูนิคอร์นดาร์ก'}
              style={{
                backgroundColor: 'var(--hearth-surface)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-accent)',
              }}
              className="p-2 rounded-xl border hover:opacity-90 transition"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setUnlocked(false)}
              title="ล็อกหน้าจอ"
              style={{
                backgroundColor: 'var(--hearth-surface)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium hover:opacity-90 transition"
            >
              <Lock className="w-3.5 h-3.5" />
              ล็อก
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <div
          style={{
            backgroundColor: 'var(--hearth-surface-soft)',
            borderColor: 'var(--hearth-border)',
          }}
          className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl border"
        >
          <button
            type="button"
            onClick={() => setActiveMode('quick')}
            style={
              activeMode === 'quick'
                ? {
                    backgroundColor: 'var(--hearth-surface)',
                    color: 'var(--hearth-text)',
                  }
                : { color: 'var(--hearth-muted)' }
            }
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeMode === 'quick' ? 'shadow-sm' : ''
            }`}
          >
            <Sparkles className="w-4 h-4" style={{ color: 'var(--hearth-accent)' }} />
            จดไว
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('deep')}
            style={
              activeMode === 'deep'
                ? {
                    backgroundColor: 'var(--hearth-surface)',
                    color: 'var(--hearth-text)',
                  }
                : { color: 'var(--hearth-muted)' }
            }
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeMode === 'deep' ? 'shadow-sm' : ''
            }`}
          >
            <Feather className="w-4 h-4" style={{ color: 'var(--hearth-accent)' }} />
            เขียนยาว
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('recap')}
            style={
              activeMode === 'recap'
                ? {
                    backgroundColor: 'var(--hearth-surface)',
                    color: 'var(--hearth-text)',
                  }
                : { color: 'var(--hearth-muted)' }
            }
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeMode === 'recap' ? 'shadow-sm' : ''
            }`}
          >
            <BarChart3 className="w-4 h-4" style={{ color: 'var(--hearth-accent)' }} />
            รีแคป
          </button>
        </div>

        {/* แถบเลือกวันที่สำหรับบันทึกย้อนหลัง / ดูย้อนหลัง */}
        <div
          style={{
            backgroundColor: 'var(--hearth-surface)',
            borderColor: 'var(--hearth-border)',
          }}
          className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4" style={{ color: 'var(--hearth-accent)' }} />
            <span className="font-medium">
              {activeMode === 'recap' ? 'ดูบันทึกย้อนหลังของวันที่:' : 'วันที่ของบันทึก:'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              max={todayISO}
              onChange={(e) => setSelectedDate(e.target.value || todayISO)}
              style={{
                backgroundColor: 'var(--hearth-surface-soft)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="rounded-xl border px-3 py-1.5 text-sm"
            />
            {selectedDate !== todayISO && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayISO)}
                style={{
                  borderColor: 'var(--hearth-border)',
                  color: 'var(--hearth-accent)',
                }}
                className="px-2.5 py-1.5 rounded-xl border text-xs font-medium hover:opacity-80 transition"
              >
                วันนี้
              </button>
            )}
          </div>
        </div>

        {toast && activeMode !== 'recap' && (
          <div
            style={{
              backgroundColor: 'var(--hearth-surface-soft)',
              borderColor: 'var(--hearth-border)',
              color: 'var(--hearth-text)',
            }}
            className="rounded-2xl border px-4 py-3 text-sm"
          >
            {toast}
          </div>
        )}

        {activeMode === 'quick' ? (
          <QuickCheckIn
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onSave={handleSaveEntry}
            isSaving={isSaving}
            moodOptions={allMoods}
            onAddMood={handleAddCustomMood}
            onDeleteMood={handleDeleteCustomMood}
          />
        ) : activeMode === 'deep' ? (
          <DeepJournal
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onSave={handleSaveEntry}
            isSaving={isSaving}
            moodOptions={allMoods}
            onAddMood={handleAddCustomMood}
          />
        ) : (
          <RecapView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            refreshKey={refreshKey}
            moodOptions={allMoods}
            moodMap={moodMap}
          />
        )}

        {lastSavedEntry && activeMode !== 'recap' && (
          <section className="pt-2 space-y-2">
            <h2
              style={{ color: 'var(--hearth-muted)' }}
              className="text-sm font-medium text-center"
            >
              บันทึกที่เพิ่งเก็บไว้
            </h2>
            <MoodCardExport entry={lastSavedEntry} />
          </section>
        )}
      </main>
    </div>
  );
}
