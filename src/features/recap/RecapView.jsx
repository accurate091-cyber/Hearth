import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Hash,
  RefreshCw,
  Calendar,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { fetchDiaryEntries, deleteDiaryEntry } from '../../lib/diaryService';
import { MOOD_MAP, MOOD_OPTIONS } from '../../utils/moodConfig';

const RANGE_OPTIONS = [
  { id: '7', days: 7, label: '7 วันล่าสุด' },
  { id: '30', days: 30, label: '30 วันล่าสุด' },
  { id: 'date', days: 0, label: 'เฉพาะวันที่เลือก' },
];

export default function RecapView({
  selectedDate = null,
  onSelectDate = null,
  refreshKey = 0,
  moodOptions = MOOD_OPTIONS,
  moodMap = MOOD_MAP,
}) {
  const [rangeMode, setRangeMode] = useState('7');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fallbackMood =
    moodOptions.length > 0 ? moodOptions[0] : MOOD_OPTIONS[0];
  const resolveMood = (key) => moodMap[key] || fallbackMood;

  const loadEntries = async (mode = rangeMode) => {
    try {
      setLoading(true);
      setError('');

      let data = [];
      if (mode === 'date' && selectedDate) {
        data = await fetchDiaryEntries({ date: selectedDate });
      } else {
        const rangeDays = mode === '30' ? 30 : 7;
        data = await fetchDiaryEntries({ days: rangeDays });
      }

      setEntries(data);
    } catch (err) {
      setError(err.message || 'โหลดข้อมูลรีแคปไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries(rangeMode);
  }, [rangeMode, selectedDate, refreshKey]);

  const handleDelete = async (entryId) => {
    const confirmed = window.confirm('ต้องการลบบันทึกนี้ใช่ไหม?');
    if (!confirmed) return;

    try {
      setDeletingId(entryId);
      await deleteDiaryEntry(entryId);
      setEntries((prev) => prev.filter((item) => item.id !== entryId));
    } catch (err) {
      alert(err.message || 'ลบบันทึกไม่สำเร็จ');
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(() => {
    if (entries.length === 0) {
      return {
        avgScore: 0,
        moodBreakdown: [],
        topTags: [],
        recentDaily: [],
      };
    }

    const avgScore = (
      entries.reduce((sum, e) => sum + (Number(e.mood_score) || 0), 0) /
      entries.length
    ).toFixed(1);

    const moodCounts = {};
    entries.forEach((e) => {
      const key = e.mood_key || 'indescribable';
      moodCounts[key] = (moodCounts[key] || 0) + 1;
    });

    const moodBreakdown = Object.entries(moodCounts)
      .map(([key, count]) => {
        const meta = resolveMood(key);
        return {
          key,
          count,
          percent: Math.round((count / entries.length) * 100),
          meta,
        };
      })
      .sort((a, b) => b.count - a.count);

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
        shortDate: date.slice(5),
        avg: Number((info.sum / info.count).toFixed(1)),
        meta: resolveMood(info.moodKey),
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    return { avgScore, moodBreakdown, topTags, recentDaily };
  }, [entries, moodMap, moodOptions]);

  const emptyLabel =
    rangeMode === 'date' && selectedDate
      ? `ยังไม่มีบันทึกของวันที่ ${selectedDate}`
      : `ยังไม่มีบันทึกในช่วง ${rangeMode === '30' ? 30 : 7} วันที่ผ่านมา`;

  return (
    <div className="space-y-5">
      {/* หัวข้อ & ปุ่มเลือกช่วงเวลา */}
      <div
        style={{
          backgroundColor: 'var(--hearth-surface)',
          borderColor: 'var(--hearth-border)',
          color: 'var(--hearth-text)',
        }}
        className="rounded-3xl border p-5 shadow-sm transition-colors"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BarChart3
                className="w-4 h-4"
                style={{ color: 'var(--hearth-accent)' }}
              />
              รีแคปความรู้สึก
            </h2>
            <p
              style={{ color: 'var(--hearth-muted)' }}
              className="text-xs mt-0.5"
            >
              มองย้อนดูเฉดอารมณ์และพลังใจของคุณแบบไม่ตัดสิน
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              style={{
                backgroundColor: 'var(--hearth-surface-soft)',
                borderColor: 'var(--hearth-border)',
              }}
              className="flex gap-1 p-1 rounded-xl border"
            >
              {RANGE_OPTIONS.map((opt) => {
                const active = rangeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRangeMode(opt.id)}
                    style={
                      active
                        ? {
                            background:
                              'linear-gradient(135deg, var(--hearth-accent), var(--hearth-accent-strong))',
                            color: '#FFFFFF',
                          }
                        : {
                            color: 'var(--hearth-muted)',
                          }
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      active ? 'shadow-sm' : 'hover:opacity-85'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => loadEntries(rangeMode)}
              title="รีเฟรชข้อมูล"
              style={{
                backgroundColor: 'var(--hearth-surface-soft)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-accent)',
              }}
              className="p-2 rounded-xl border hover:opacity-90 transition"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* สถานะโหลด / ข้อผิดพลาด / ไม่มีข้อมูล */}
      {loading ? (
        <div
          style={{
            backgroundColor: 'var(--hearth-surface)',
            borderColor: 'var(--hearth-border)',
            color: 'var(--hearth-muted)',
          }}
          className="rounded-3xl border p-8 text-center text-sm"
        >
          กำลังรวบรวมความทรงจำ...
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-rose-300/60 bg-rose-500/10 p-5 text-sm text-rose-500">
          {error}
        </div>
      ) : entries.length === 0 ? (
        <div
          style={{
            backgroundColor: 'var(--hearth-surface)',
            borderColor: 'var(--hearth-border)',
            color: 'var(--hearth-text)',
          }}
          className="rounded-3xl border p-8 text-center space-y-2"
        >
          <Sparkles
            className="w-6 h-6 mx-auto"
            style={{ color: 'var(--hearth-accent)' }}
          />
          <p className="text-sm font-medium">{emptyLabel}</p>
          <p
            style={{ color: 'var(--hearth-muted)' }}
            className="text-xs"
          >
            ลองแวะไปเช็กอินความรู้สึกในแท็บ “จดไว” หรือ “เขียนยาว” เพื่อเริ่มสร้างรีแคปของคุณ
          </p>
        </div>
      ) : (
        <>
          {/* ตัวเลขสรุปย่อ */}
          <div className="grid grid-cols-2 gap-3">
            <div
              style={{
                backgroundColor: 'var(--hearth-surface)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="rounded-3xl border p-4 shadow-sm"
            >
              <p
                style={{ color: 'var(--hearth-muted)' }}
                className="text-xs"
              >
                จำนวนครั้งที่บันทึก
              </p>
              <p className="text-2xl font-semibold mt-1">
                {entries.length}{' '}
                <span
                  style={{ color: 'var(--hearth-muted)' }}
                  className="text-xs font-normal"
                >
                  ครั้ง
                </span>
              </p>
            </div>
            <div
              style={{
                backgroundColor: 'var(--hearth-surface)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="rounded-3xl border p-4 shadow-sm"
            >
              <p
                style={{ color: 'var(--hearth-muted)' }}
                className="text-xs"
              >
                พลังใจเฉลี่ย
              </p>
              <p
                style={{ color: 'var(--hearth-accent)' }}
                className="text-2xl font-semibold mt-1"
              >
                {stats.avgScore}{' '}
                <span
                  style={{ color: 'var(--hearth-muted)' }}
                  className="text-xs font-normal"
                >
                  / 10
                </span>
              </p>
            </div>
          </div>

          {/* สัดส่วนอารมณ์ */}
          <div
            style={{
              backgroundColor: 'var(--hearth-surface)',
              borderColor: 'var(--hearth-border)',
              color: 'var(--hearth-text)',
            }}
            className="rounded-3xl border p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-semibold">
              เฉดอารมณ์ที่อยู่ด้วยบ่อยที่สุด
            </h3>
            <div className="space-y-2.5">
              {stats.moodBreakdown.map(({ key, count, percent, meta }) => (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">
                      {meta.emoji} {meta.shortLabel}
                    </span>
                    <span style={{ color: 'var(--hearth-muted)' }}>
                      {count} ครั้ง ({percent}%)
                    </span>
                  </div>
                  <div
                    style={{ backgroundColor: 'var(--hearth-surface-soft)' }}
                    className="h-2.5 w-full rounded-full overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: meta.color || 'var(--hearth-accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* กราฟพลังใจรายวัน */}
          {stats.recentDaily.length > 0 && (
            <div
              style={{
                backgroundColor: 'var(--hearth-surface)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="rounded-3xl border p-5 shadow-sm space-y-3"
            >
              <h3 className="text-sm font-semibold">
                แนวโน้มพลังใจรายวัน (1–10)
              </h3>
              <div className="flex items-end gap-2 h-32 pt-2">
                {stats.recentDaily.map((item) => (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => {
                      if (onSelectDate) {
                        onSelectDate(item.date);
                        setRangeMode('date');
                      }
                    }}
                    className="flex-1 flex flex-col items-center gap-1 h-full justify-end hover:opacity-80 transition"
                    title={`กดเพื่อดูเฉพาะวันที่ ${item.date} (${item.avg}/10)`}
                  >
                    <span
                      style={{ color: 'var(--hearth-muted)' }}
                      className="text-[10px]"
                    >
                      {item.avg}
                    </span>
                    <div
                      className="w-full max-w-[28px] rounded-t-lg transition-all"
                      style={{
                        height: `${Math.max(10, (item.avg / 10) * 100)}%`,
                        backgroundColor:
                          item.meta.color || 'var(--hearth-accent)',
                      }}
                    />
                    <span
                      style={{ color: 'var(--hearth-muted)' }}
                      className="text-[10px]"
                    >
                      {item.shortDate}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* แฮชแท็กที่เจอบ่อย */}
          {stats.topTags.length > 0 && (
            <div
              style={{
                backgroundColor: 'var(--hearth-surface)',
                borderColor: 'var(--hearth-border)',
                color: 'var(--hearth-text)',
              }}
              className="rounded-3xl border p-5 shadow-sm space-y-3"
            >
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Hash
                  className="w-4 h-4"
                  style={{ color: 'var(--hearth-accent)' }}
                />
                เรื่องหรือภาวะที่ถูกพูดถึงบ่อย
              </h3>
              <div className="flex flex-wrap gap-2">
                {stats.topTags.map(({ tag, count }) => (
                  <span
                    key={tag}
                    style={{
                      backgroundColor: 'var(--hearth-surface-soft)',
                      borderColor: 'var(--hearth-border)',
                      color: 'var(--hearth-text)',
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs"
                  >
                    <span>{tag}</span>
                    <span
                      style={{ color: 'var(--hearth-accent)' }}
                      className="text-[10px] font-semibold"
                    >
                      ×{count}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* รายการบันทึกย้อนหลัง */}
          <div
            style={{
              backgroundColor: 'var(--hearth-surface)',
              borderColor: 'var(--hearth-border)',
              color: 'var(--hearth-text)',
            }}
            className="rounded-3xl border p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Calendar
                className="w-4 h-4"
                style={{ color: 'var(--hearth-accent)' }}
              />
              บันทึกย้อนหลัง
            </h3>
            <div className="space-y-2.5">
              {entries.map((entry) => {
                const meta = resolveMood(entry.mood_key);
                const images = Array.isArray(entry.entry_images)
                  ? entry.entry_images
                  : [];

                return (
                  <div
                    key={entry.id}
                    style={{
                      backgroundColor: 'var(--hearth-bg)',
                      borderColor: 'var(--hearth-border)',
                    }}
                    className="rounded-2xl border p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium">
                        {meta.emoji} {meta.shortLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <span style={{ color: 'var(--hearth-muted)' }}>
                          {entry.entry_date} · {entry.mood_score}/10
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          disabled={deletingId === entry.id}
                          title="ลบบันทึกนี้"
                          style={{ color: 'var(--hearth-muted)' }}
                          className="p-1 rounded-lg hover:text-rose-500 hover:bg-rose-500/10 transition disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {entry.content && (
                      <p
                        style={{ color: 'var(--hearth-text)' }}
                        className="text-xs opacity-90 whitespace-pre-line leading-relaxed"
                      >
                        {entry.content}
                      </p>
                    )}

                    {images.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                        {images.map((img) => {
                          const src = img.display_url || img.image_url;
                          return (
                            <a
                              key={img.id || img.storage_path}
                              href={src}
                              target="_blank"
                              rel="noreferrer"
                              style={{ borderColor: 'var(--hearth-border)' }}
                              className="block overflow-hidden rounded-xl border"
                            >
                              <img
                                src={src}
                                alt={img.caption || 'รูปภาพประกอบบันทึก'}
                                className="w-full h-24 object-cover"
                              />
                            </a>
                          );
                        })}
                      </div>
                    )}

                    {Array.isArray(entry.tags) && entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            style={{
                              backgroundColor: 'var(--hearth-surface-soft)',
                              color: 'var(--hearth-muted)',
                            }}
                            className="text-[10px] px-2 py-0.5 rounded-full"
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
