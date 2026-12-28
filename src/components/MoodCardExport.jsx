import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { Download, Flame } from 'lucide-react';
import { MOOD_MAP } from '../utils/moodConfig';

/**
 * การ์ดสรุปอารมณ์ประจำวันพร้อมปุ่มบันทึกเป็นรูปภาพ PNG
 * Props:
 * - entry: { entry_date, mood_key, mood_score, tags, content, prompt_used }
 */
export default function MoodCardExport({ entry }) {
  const cardRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);

  if (!entry) return null;

  const mood = MOOD_MAP[entry.mood_key] || {
    emoji: '☁️',
    label: 'เรื่อยๆ',
    color: '#C7BFB4',
    bgSoft: '#F5F2EE',
    text: '#574F46',
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      setIsExporting(true);
      const canvas = await html2canvas(cardRef.current, {
        scale: 2, // คมชัดสำหรับหน้าจอมือถือ/iPad
        backgroundColor: null,
        useCORS: true,
      });

      const link = document.createElement('a');
      link.download = `hearth-${entry.entry_date || 'mood'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export card failed:', err);
      alert('ไม่สามารถบันทึกรูปการ์ดได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* ตัวการ์ดที่จะถูกแคปเป็น PNG */}
      <div
        ref={cardRef}
        style={{ backgroundColor: mood.bgSoft }}
        className="w-full max-w-md mx-auto rounded-3xl p-6 border border-[#E6DFD3] shadow-sm space-y-4"
      >
        {/* ส่วนหัวการ์ด */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#7A6E62]">
            <Flame className="w-3.5 h-3.5" style={{ color: mood.color }} />
            <span>Hearth</span>
          </div>
          <span className="text-xs font-medium text-[#7A6E62]">
            {entry.entry_date}
          </span>
        </div>

        {/* อิโมจิ & คะแนน */}
        <div className="flex items-center gap-3 pt-1">
          <span className="text-4xl">{mood.emoji}</span>
          <div>
            <p className="text-base font-semibold" style={{ color: mood.text }}>
              {mood.label}
            </p>
            <p className="text-xs text-[#7A6E62]">
              ระดับความสบายใจ {entry.mood_score ?? '-'}/10
            </p>
          </div>
        </div>

        {/* ข้อความบันทึก */}
        {entry.content && (
          <p className="text-sm leading-relaxed text-[#3A322A] whitespace-pre-wrap pt-1">
            “{entry.content}”
          </p>
        )}

        {/* แท็ก */}
        {entry.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {entry.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full text-[11px] bg-white/70 text-[#5C5045]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ปุ่มกดดาวน์โหลด */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleDownload}
          disabled={isExporting}
          className="inline-flex items-center gap-2 rounded-2xl border border-[#DDD5C7] dark:border-[#3E3730] bg-[#FFFDF9] dark:bg-[#24201C] px-4 py-2 text-xs font-medium text-[#4A4036] dark:text-[#E8E2D9] hover:border-[#C89B6E] disabled:opacity-50 transition"
        >
          <Download className="w-4 h-4 text-[#C89B6E]" />
          {isExporting ? 'กำลังสร้างรูปการ์ด...' : 'บันทึกเป็นการ์ด (PNG)'}
        </button>
      </div>
    </div>
  );
}
