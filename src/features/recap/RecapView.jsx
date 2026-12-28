import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Hash, RefreshCw, Calendar, Sparkles } from 'lucide-react';
import { fetchDiaryEntries } from '../../lib/diaryService';
import { MOOD_MAP, MOOD_OPTIONS } from '../../utils/moodConfig';

const RANGE_OPTIONS = [
  { days: 7, label: '7 วันล่าสุด' },
  { days: 30, label: '30 วันล่าสุด' },
];

export default function RecapView() {
  const [days, setDays] = useState(7);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEntries = async (rangeDays) => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchDiaryEntries(rangeDays);
      setEntries(data);
    } catch (err) {
      setError(err.message || 'โหลดข้อมูลรีแคปไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries(days);
  }, [days]);

  const stats = useMemo(() => {
    if (entries.length === 0) {
      return {
        avgScore: 0,
        moodBreakdown: [],
        topTags: [],
        recentDaily: [],
      };
    }

    // 1. คะแนนพลังงานเฉลี่ย
    const avgScore = (
      entries.reduce((sum, e) => sum + (Number(e.mood_score) || 0), 0) /
      entries.length
    ).toFixed(1);

    // 2. นับสัดส่วนอารมณ์
    const moodCounts = {};
    entries.forEach((e) => {
      const key = e.mood_key || 'indescribable';
      moodCounts[key] = (moodCounts[key] || 0) + 1;
    });

    const moodBreakdown = Object.entries(moodCounts)
      .map(([key, count]) => {
        const meta = MOOD_MAP[key] || MOOD_OPTIONS[0];
        return {
          key,
          count,
          percent: Math.round((count / entries.length) * 100),
          meta,
        };
      })
      .sort((a, b) => b.count - a.count);

    // 3. นับแฮชแท็กที่เจอบ่อย
    const tagCounts = {};
    entries.forEach((e) => {
      if (Array.isArray(e.tags)) {
        e.tags.forEach((tag) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });

    const topTags = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 4. กราฟแท่งคะแนนพลังงานรายวัน (เรียงจากเก่าไปใหม่ สูงสุด 14 วันล่าสุด)
    const dailyMap = {};
    entries.forEach((e) => {
      if (!dailyMap[e.entry_date]) {
        dailyMap[e.entry_date] = { sum: 0, count: 0, moodKey: e.mood_key };
      }
      dailyMap[e.entry_date].sum += Number(e.mood_score) || 0;
      dailyMap[e.entry_date].count += 1;
    });

    const recentDaily = Object.entries(dailyMap)
      .map(([date, info]) => ({
        date,
        shortDate: date.slice(5), // MM-DD
        avg: Number((info.sum / info.count).toFixed(1)),
        meta: MOOD_MAP[info.moodKey] || MOOD_OPTIONS[0],
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    return { avgScore, moodBreakdown, topTags, recentDaily };
  }, [entries]);

  return (
    <div className="space-y-5">
      {/* หัวข้อ & ปุ่มเลือกช่วงเวลา */}
      <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#3A322A] dark:text-[#F0EAE1] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#C89B6E]" />
              รีแคปความรู้สึก
            </h2>
            <p className="text-xs text-[#8C7F72] mt-0.5">
              มองย้อนดูเฉดอารมณ์และพลังใจของคุณแบบไม่ตัดสิน
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-1 p-1 rounded-xl bg-[#EFE9DF] dark:bg-[#2A2520]">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setDays(opt.days)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    days === opt.days
                      ? 'bg-[#FFFDF9] dark:bg-[#171412] text-[#3A322A] dark:text-[#F0EAE1] shadow-sm'
                      : 'text-[#7A6E62] dark:text-[#A99F94]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => loadEntries(days)}
              title="รีเฟรชข้อมูล"
              className="p-2 rounded-xl border border-[#DDD5C7] dark:border-[#3A332C] bg-[#FAF7F2] dark:bg-[#26221E] text-[#6E5641] dark:text-[#E5D5C0] hover:border-[#C89B6E] transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* สถานะโหลด / ข้อผิดพลาด / ไม่มีข้อมูล */}
      {loading ? (
        <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-8 text-center text-sm text-[#8C7F72]">
          กำลังรวบรวมความทรงจำช่วง {days} วันที่ผ่านมา...
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-[#F0CACA] bg-[#FEF2F2] p-5 text-sm text-[#991B1B]">
          {error}
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-[#C89B6E] mx-auto" />
          <p className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
            ยังไม่มีบันทึกในช่วง {days} วันที่ผ่านมา
          </p>
          <p className="text-xs text-[#8C7F72]">
            ลองแวะไปเช็กอินความรู้สึกในแท็บ “จดไว” เพื่อเริ่มสร้างรีแคปของคุณ
          </p>
        </div>
      ) : (
        <>
          {/* ตัวเลขสรุปย่อ */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-4 shadow-sm">
              <p className="text-xs text-[#8C7F72]">จำนวนครั้งที่บันทึก</p>
              <p className="text-2xl font-semibold text-[#3A322A] dark:text-[#F0EAE1] mt-1">
                {entries.length} <span className="text-xs font-normal text-[#8C7F72]">ครั้ง</span>
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-4 shadow-sm">
              <p className="text-xs text-[#8C7F72]">พลังใจเฉลี่ย</p>
              <p className="text-2xl font-semibold text-[#C89B6E] mt-1">
                {stats.avgScore} <span className="text-xs font-normal text-[#8C7F72]">/ 10</span>
              </p>
            </div>
          </div>

          {/* สัดส่วนอารมณ์ */}
          <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold text-[#3A322A] dark:text-[#F0EAE1]">
              เฉดอารมณ์ที่อยู่ด้วยบ่อยที่สุด
            </h3>
            <div className="space-y-2.5">
              {stats.moodBreakdown.map(({ key, count, percent, meta }) => (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4A4036] dark:text-[#E8E2D9] font-medium">
                      {meta.emoji} {meta.shortLabel}
                    </span>
                    <span className="text-[#8C7F72]">
                      {count} ครั้ง ({percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EFE9DF] dark:bg-[#2A2520] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: meta.color || '#C89B6E',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* กราฟพลังใจรายวัน */}
          {stats.recentDaily.length > 0 && (
            <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-semibold text-[#3A322A] dark:text-[#F0EAE1]">
                แนวโน้มพลังใจรายวัน (1–10)
              </h3>
              <div className="flex items-end gap-2 h-32 pt-2">
                {stats.recentDaily.map((item) => (
                  <div
                    key={item.date}
                    className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                    title={`${item.date}: ${item.avg}/10`}
                  >
                    <span className="text-[10px] text-[#8C7F72]">{item.avg}</span>
                    <div
                      className="w-full max-w-[28px] rounded-t-lg transition-all"
                      style={{
                        height: `${Math.max(10, (item.avg / 10) * 100)}%`,
                        backgroundColor: item.meta.color || '#C89B6E',
                      }}
                    />
                    <span className="text-[10px] text-[#9C9083]">{item.shortDate}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* แฮชแท็กที่เจอบ่อย */}
          {stats.topTags.length > 0 && (
            <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-semibold text-[#3A322A] dark:text-[#F0EAE1] flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-[#C89B6E]" />
                เรื่องหรือภาวะที่ถูกพูดถึงบ่อย
              </h3>
              <div className="flex flex-wrap gap-2">
                {stats.topTags.map(({ tag, count }) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E0D8CC] dark:border-[#3D362E] bg-[#FAF7F2] dark:bg-[#26221E] px-3 py-1 text-xs text-[#5C4E41] dark:text-[#D9CFC2]"
                  >
                    <span>{tag}</span>
                    <span className="text-[10px] font-semibold text-[#C89B6E]">
                      ×{count}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* รายการบันทึกย้อนหลัง */}
          <div className="rounded-3xl border border-[#E6DFD3] dark:border-[#3A332C] bg-[#FFFDF9] dark:bg-[#1F1B18] p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold text-[#3A322A] dark:text-[#F0EAE1] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#C89B6E]" />
              บันทึกย้อนหลัง
            </h3>
            <div className="space-y-2.5">
              {entries.map((entry) => {
                const meta = MOOD_MAP[entry.mood_key] || MOOD_OPTIONS[0];
                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-[#ECE5D9] dark:border-[#332D27] bg-[#FAF7F2]/70 dark:bg-[#26221E] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#3A322A] dark:text-[#F0EAE1]">
                        {meta.emoji} {meta.shortLabel}
                      </span>
                      <span className="text-[#8C7F72]">
                        {entry.entry_date} · {entry.mood_score}/10
                      </span>
                    </div>
                    {entry.content && (
                      <p className="text-xs text-[#5C4E41] dark:text-[#D9CFC2] whitespace-pre-line leading-relaxed">
                        {entry.content}
                      </p>
                    )}
                    {Array.isArray(entry.tags) && entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] text-[#7A6E62] dark:text-[#B5ABA0] bg-[#EFE9DF] dark:bg-[#1F1B18] px-2 py-0.5 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
