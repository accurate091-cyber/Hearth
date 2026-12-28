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
          <Lock size={26} color="#C89B6E" />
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
                  backgroundColor: filled ? '#C89B6E' : 'transparent',
                  borderColor: error ? '#C94A4A' : filled ? '#C89B6E' : '#CFC5B6',
                  transform: filled ? 'scale(1.15)' : 'scale(1)',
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
                  <Delete size={24} color="#7A6E62" />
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
                  e.currentTarget.style.backgroundColor = '#F3ECE1';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor = '#FFFDF9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor = '#FFFDF9';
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
    background: 'radial-gradient(circle at top, #F6EFE4 0%, #ECE4D8 100%)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    fontFamily: '"Noto Sans Thai", system-ui, -apple-system, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '340px',
    backgroundColor: 'rgba(255, 253, 249, 0.96)',
    borderRadius: '28px',
    padding: '32px 24px 28px',
    boxShadow: '0 20px 50px rgba(58, 50, 42, 0.14), 0 2px 8px rgba(58, 50, 42, 0.06)',
    border: '1px solid #E6DFD3',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  iconWrapper: {
    width: '56px',
    height: '56px',
    borderRadius: '18px',
    backgroundColor: '#FBF2E1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    boxShadow: 'inset 0 1px 2px rgba(200, 155, 110, 0.25)',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 600,
    color: '#3A322A',
  },
  subtitle: {
    margin: '6px 0 22px',
    fontSize: '13px',
    color: '#8C7F72',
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
    border: '2px solid #CFC5B6',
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
    color: '#C94A4A',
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
    border: '1px solid #E6DFD3',
    backgroundColor: '#FFFDF9',
    color: '#3A322A',
    fontSize: '24px',
    fontWeight: 500,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(58, 50, 42, 0.05)',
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
