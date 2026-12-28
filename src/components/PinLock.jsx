import { useState, useEffect } from 'react';
import { Lock, Delete } from 'lucide-react';

export default function PinLock({ savedPin, onSetPin, onUnlock }) {
  const [pin, setPin] = useState('');
  const [step, setStep] = useState(savedPin ? 'enter' : 'create'); // 'create' | 'confirm' | 'enter'
  const [tempPin, setTempPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setStep(savedPin ? 'enter' : 'create');
    setPin('');
    setTempPin('');
    setError('');
  }, [savedPin]);

  const handleDigit = (digit) => {
    if (pin.length >= 4) return;
    const nextPin = pin + digit;
    setPin(nextPin);
    setError('');

    if (nextPin.length === 4) {
      setTimeout(() => processPin(nextPin), 150);
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const processPin = (entered) => {
    if (step === 'create') {
      setTempPin(entered);
      setPin('');
      setStep('confirm');
      return;
    }

    if (step === 'confirm') {
      if (entered === tempPin) {
        onSetPin(entered);
        onUnlock();
      } else {
        setError('รหัสไม่ตรงกัน กรุณาตั้งใหม่อีกครั้ง');
        setPin('');
        setTempPin('');
        setStep('create');
      }
      return;
    }

    if (step === 'enter') {
      if (entered === savedPin) {
        onUnlock();
      } else {
        setError('รหัส PIN ไม่ถูกต้อง');
        setPin('');
      }
    }
  };

  const title =
    step === 'create'
      ? 'ตั้งรหัส PIN ส่วนตัว'
      : step === 'confirm'
      ? 'ยืนยันรหัส PIN อีกครั้ง'
      : 'กรอกรหัส PIN';

  const subtitle =
    step === 'create'
      ? 'สำหรับล็อกห้องพักใจ Hearth (4 หลัก)'
      : step === 'confirm'
      ? 'กรอกรหัสเดิมซ้ำเพื่อยืนยัน'
      : 'เพื่อเข้าสู่บันทึกความรู้สึกของคุณ';

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div style={styles.backdrop}>
      <div style={styles.card}>
        {/* ไอคอนแม่กุญแจ */}
        <div style={styles.iconWrapper}>
          <Lock size={26} color="var(--hearth-accent, #A986F7)" />
        </div>

        {/* หัวข้อ */}
        <h1 style={styles.title}>{title}</h1>
        <p style={styles.subtitle}>{subtitle}</p>

        {/* จุดแสดงรหัส 4 หลัก */}
        <div style={styles.dotsRow}>
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length;
            return (
              <div
                key={i}
                style={{
                  ...styles.dot,
                  backgroundColor: filled
                    ? 'var(--hearth-accent, #A986F7)'
                    : 'transparent',
                  borderColor: error
                    ? '#E05D75'
                    : filled
                    ? 'var(--hearth-accent, #A986F7)'
                    : 'var(--hearth-border, #D7C9F2)',
                  transform: filled ? 'scale(1.15)' : 'scale(1)',
                  boxShadow: filled
                    ? '0 0 10px rgba(169, 134, 247, 0.45)'
                    : 'none',
                }}
              />
            );
          })}
        </div>

        {/* ข้อความแจ้งเตือน */}
        <div style={styles.errorBox}>
          {error && <span style={styles.errorText}>{error}</span>}
        </div>

        {/* แป้นกดตัวเลขแบบแอปธนาคาร */}
        <div style={styles.keypad}>
          {keys.map((key, idx) => {
            if (key === '') {
              return <div key={idx} style={styles.emptyKey} />;
            }

            if (key === 'del') {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={handleDelete}
                  aria-label="ลบตัวเลข"
                  style={styles.deleteButton}
                >
                  <Delete size={24} color="var(--hearth-muted, #7C6F96)" />
                </button>
              );
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleDigit(key)}
                style={styles.numButton}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'scale(0.92)';
                  e.currentTarget.style.backgroundColor =
                    'var(--hearth-surface-soft, #F1EBFF)';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor =
                    'var(--hearth-surface, #FFFDFC)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor =
                    'var(--hearth-surface, #FFFDFC)';
                }}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    backgroundColor: 'var(--hearth-bg, #F7F3FF)',
    backgroundImage:
      'var(--hearth-glow, radial-gradient(circle at 15% 0%, rgba(255, 214, 240, 0.72), transparent 45%), radial-gradient(circle at 88% 12%, rgba(186, 225, 255, 0.65), transparent 48%), radial-gradient(circle at 50% 100%, rgba(216, 196, 255, 0.55), transparent 55%))',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    fontFamily: '"Noto Sans Thai", system-ui, -apple-system, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '340px',
    backgroundColor: 'var(--hearth-surface, #FFFDFC)',
    borderRadius: '28px',
    padding: '32px 24px 28px',
    boxShadow:
      '0 20px 50px rgba(84, 56, 148, 0.16), 0 2px 10px rgba(84, 56, 148, 0.08)',
    border: '1px solid var(--hearth-border, #E3D8F7)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  iconWrapper: {
    width: '56px',
    height: '56px',
    borderRadius: '18px',
    backgroundColor: 'var(--hearth-surface-soft, #F1EBFF)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    boxShadow: 'inset 0 1px 2px rgba(169, 134, 247, 0.25)',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 600,
    color: 'var(--hearth-text, #352B4A)',
  },
  subtitle: {
    margin: '6px 0 22px',
    fontSize: '13px',
    color: 'var(--hearth-muted, #7C6F96)',
  },
  dotsRow: {
    display: 'flex',
    gap: '16px',
    marginBottom: '10px',
  },
  dot: {
    width: '14px',
    height: '14px',
    borderRadius: '9999px',
    border: '2px solid var(--hearth-border, #D7C9F2)',
    transition: 'all 0.15s ease',
  },
  errorBox: {
    minHeight: '22px',
    marginBottom: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: '12px',
    color: '#E05D75',
    fontWeight: 500,
  },
  keypad: {
    width: '100%',
    maxWidth: '252px',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '14px',
    justifyItems: 'center',
  },
  numButton: {
    width: '68px',
    height: '68px',
    borderRadius: '9999px',
    border: '1px solid var(--hearth-border, #E3D8F7)',
    backgroundColor: 'var(--hearth-surface, #FFFDFC)',
    color: 'var(--hearth-text, #352B4A)',
    fontSize: '24px',
    fontWeight: 500,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(84, 56, 148, 0.08)',
    transition: 'transform 0.1s ease, background-color 0.1s ease',
    WebkitTapHighlightColor: 'transparent',
  },
  deleteButton: {
    width: '68px',
    height: '68px',
    borderRadius: '9999px',
    border: 'none',
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
  },
  emptyKey: {
    width: '68px',
    height: '68px',
  },
};
