import { useEffect, useState } from 'react';
import {
  Flame,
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
  const [activeMode, setActiveMode] = useState('quick'); // 'quick' | 'deep' | 'recap'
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
      setToast('เก็บความรู้สึกไว้ใน Hearth เรียบร้อยแล้ว 🍵');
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
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#171412] text-[#3A322A] dark:text-[#F0EAE1]">
      {/* แถบด้านบน */}
      <header className="sticky top-0 z-10 backdrop-blur bg-[#FAF7F2]/85 dark:bg-[#171412]/85 border-b border-[#E6DFD3] dark:border-[#332D27]">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-[#FBF2E1] dark:bg-[#382E20] flex items-center justify-center text-[#C89B6E]">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">Hearth</h1>
              <p className="text-[11px] text-[#8C7F72]">ห้องพักใจส่วนตัว</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              title="สลับโหมดสว่าง / มืด"
              className="p-2 rounded-xl border border-[#DDD5C7] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#24201C] text-[#6E5641] dark:text-[#E5D5C0] hover:border-[#C89B6E] transition"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setUnlocked(false)}
              title="ล็อกหน้าจอ"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDD5C7] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#24201C] text-xs font-medium text-[#6E5641] dark:text-[#E5D5C0] hover:border-[#C89B6E] transition"
            >
              <Lock className="w-3.5 h-3.5" />
              ล็อก
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* แท็บสลับโหมด */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#EFE9DF] dark:bg-[#24201C] border border-[#E3DBD0] dark:border-[#363029]">
          <button
            type="button"
            onClick={() => setActiveMode('quick')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeMode === 'quick'
                ? 'bg-[#FFFDF9] dark:bg-[#171412] text-[#3A322A] dark:text-[#F0EAE1] shadow-sm'
                : 'text-[#7A6E62] dark:text-[#A99F94]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C89B6E]" />
            จดไว
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('deep')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeMode === 'deep'
                ? 'bg-[#FFFDF9] dark:bg-[#171412] text-[#3A322A] dark:text-[#F0EAE1] shadow-sm'
                : 'text-[#7A6E62] dark:text-[#A99F94]'
            }`}
          >
            <Feather className="w-4 h-4 text-[#C89B6E]" />
            เขียนยาว
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('recap')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeMode === 'recap'
                ? 'bg-[#FFFDF9] dark:bg-[#171412] text-[#3A322A] dark:text-[#F0EAE1] shadow-sm'
                : 'text-[#7A6E62] dark:text-[#A99F94]'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-[#C89B6E]" />
            รีแคป
          </button>
        </div>

        {/* ข้อความแจ้งเตือนหลังบันทึก */}
        {toast && activeMode !== 'recap' && (
          <div className="rounded-2xl border border-[#DFD2C0] dark:border-[#3E352B] bg-[#FBF2E1] dark:bg-[#2E251A] px-4 py-3 text-sm text-[#5C442E] dark:text-[#EAD6BC]">
            {toast}
          </div>
        )}

        {/* โหมดที่เลือก */}
        {activeMode === 'quick' ? (
          <QuickCheckIn onSave={handleSaveEntry} isSaving={isSaving} />
        ) : activeMode === 'deep' ? (
                <DeepJournal onSave={handleSaveEntry} isSaving={isSaving} />
        ) : (
          <RecapView />
        )}

        {/* การ์ดสรุปล่าสุดสำหรับเซฟเป็น PNG */}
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
       
