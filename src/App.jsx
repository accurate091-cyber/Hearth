import { useEffect, useState } from 'react';
import {
  Sparkles,
  Feather,
  BarChart3,
  Sun,
  Moon,
  Lock,
} from 'lucide-react';
import PinLock from './components/PinLock';
import MoodCardExport from './components/MoodCardExport';
import QuickCheckIn from './features/journal/QuickCheckIn';
import DeepJournal from './features/journal/DeepJournal';
import RecapView from './features/recap/RecapView';
import { saveDiaryEntry } from './lib/diaryService';

const PIN_STORAGE_KEY = 'hearth_pin_v1';
const THEME_STORAGE_KEY = 'hearth_theme_v1';

export default function App() {
  const [savedPin, setSavedPin] = useState(() =>
    localStorage.getItem(PIN_STORAGE_KEY)
  );
  const [unlocked, setUnlocked] = useState(false);
  const [activeMode, setActiveMode] = useState('quick');
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark';
  });
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [lastSavedEntry, setLastSavedEntry] = useState(null);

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

  const handleSetPin = (pin) => {
    localStorage.setItem(PIN_STORAGE_KEY, pin);
    setSavedPin(pin);
  };

  const handleSaveEntry = async (entryData) => {
    try {
      setIsSaving(true);
      setToast('');
      const { entry } = await saveDiaryEntry(entryData);
      setLastSavedEntry({
        ...entry,
        tags: entryData.tags || [],
      });
      setToast('เก็บความรู้สึกไว้ใน Hearth เรียบร้อยแล้ว 🦄');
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
          <QuickCheckIn onSave={handleSaveEntry} isSaving={isSaving} />
        ) : activeMode === 'deep' ? (
          <DeepJournal onSave={handleSaveEntry} isSaving={isSaving} />
        ) : (
          <RecapView />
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
