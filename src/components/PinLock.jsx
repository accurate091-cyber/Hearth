import { useState, useEffect } from 'react';
import { Lock, Delete, Flame } from 'lucide-react';

/**
 * หน้าจอล็อกรหัส PIN ส่วนตัวสำหรับโปรเจกต์ Hearth
 * Props:
 * - onUnlock: () => void   เรียกเมื่อใส่รหัสถูกต้องหรือตั้งรหัสใหม่สำเร็จ
 * - savedPin: string|null  รหัส PIN 4 หลักเดิม (ถ้ายังไม่เคยตั้ง ให้ส่ง null)
 * - onSetPin: (pin) => void ฟังก์ชันบันทึกรหัสใหม่ (กรณียังไม่เคยตั้งรหัส)
 */
export default function PinLock({ onUnlock, savedPin = null, onSetPin }) {
  const isSetupMode = !savedPin;
  const [pin, setPin] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (digit) => {
    if (pin.length >= 4) return;
    setError('');
    setPin((prev) => prev + digit);
  };

  const handleDelete = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  // รองรับการกดตัวเลขและ Backspace จากคีย์บอร์ดคอมพิวเตอร์
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pin]);

  // ตรวจสอบเมื่อกรอกครบ 4 หลัก
  useEffect(() => {
    if (pin.length !== 4) return;

    const timer = setTimeout(() => {
      if (isSetupMode) {
        if (!confirmStep) {
          setFirstPin(pin);
          setConfirmStep(true);
          setPin('');
        } else {
          if (pin === firstPin) {
            onSetPin?.(pin);
            onUnlock?.();
          } else {
            setError('รหัสไม่ตรงกัน ลองตั้งใหม่อีกครั้งนะครับ');
            setConfirmStep(false);
            setFirstPin('');
            setPin('');
          }
        }
      } else {
        if (pin === savedPin) {
          onUnlock?.();
        } else {
          setError('รหัสไม่ถูกต้อง ลองอีกครั้งนะครับ');
          setPin('');
        }
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [pin, isSetupMode, confirmStep, firstPin, savedPin, onSetPin, onUnlock]);

  const title = isSetupMode
    ? confirmStep
      ? 'ยืนยันรหัส PIN อีกครั้ง'
      : 'ตั้งรหัส PIN ส่วนตัว (4 หลัก)'
    : 'ยินดีต้อนรับกลับสู่ Hearth';

  const subtitle = isSetupMode
    ? 'เพื่อความเป็นส่วนตัวของบันทึกในห้องพักใจของคุณ'
    : 'กรุณาใส่รหัสผ่านเพื่อเปิดสมุดบันทึก';

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#171412] px-4">
      <div className="w-full max-w-xs rounded-3xl border border-[#E6DFD3] dark:border-[#363029] bg-[#FFFDF9] dark:bg-[#1F1B18] p-7 shadow-sm text-center space-y-6">
        {/* โลโก้ & หัวข้อ */}
        <div className="space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FBF2E1] dark:bg-[#382E20] flex items-center justify-center text-[#C89B6E]">
            {isSetupMode ? <Lock className="w-6 h-6" /> : <Flame className="w-6 h-6" />}
          </div>
          <h1 className="text-lg font-semibold text-[#3A322A] dark:text-[#F0EAE1]">
            {title}
          </h1>
          <p className="text-xs text-[#8C7F72]">{subtitle}</p>
        </div>

        {/* จุดแสดงสถานะ 4 หลัก */}
        <div className="flex justify-center gap-4 py-1">
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length;
            return (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-all ${
                  filled
                    ? 'bg-[#6E5641] dark:bg-[#C89B6E] scale-110'
                    : 'border-2 border-[#D4C9B8] dark:border-[#4A4138]'
                }`}
              />
            );
          })}
        </div>

        {/* ข้อความแจ้งเตือน */}
        <div className="h-4">
          {error && <p className="text-xs text-[#C26752]">{error}</p>}
        </div>

        {/* แป้นตัวเลข */}
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-2xl bg-[#FAF7F2] dark:bg-[#28231E] border border-[#EAE2D6] dark:border-[#3A332C] text-lg font-medium text-[#3A322A] dark:text-[#F0EAE1] hover:bg-[#F3ECE0] dark:hover:bg-[#332C25] active:scale-95 transition"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-[#FAF7F2] dark:bg-[#28231E] border border-[#EAE2D6] dark:border-[#3A332C] text-lg font-medium text-[#3A322A] dark:text-[#F0EAE1] hover:bg-[#F3ECE0] dark:hover:bg-[#332C25] active:scale-95 transition"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            title="ลบ"
            className="h-14 rounded-2xl flex items-center justify-center text-[#7A6E62] dark:text-[#B5ABA0] hover:bg-[#FAF7F2] dark:hover:bg-[#28231E] active:scale-95 transition"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
