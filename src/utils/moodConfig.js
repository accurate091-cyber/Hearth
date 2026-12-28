/**
 * ค่าอารมณ์หลักของ Hearth (โทน Warm Minimal)
 * แก้ไขสี ป้ายชื่อ หรืออิโมจิทั้งแอปได้ที่นี่ที่เดียว
 */
export const MOOD_OPTIONS = [
  {
    key: 'happy',
    label: 'อบอุ่น / มีความสุข',
    shortLabel: 'สุขใจ',
    emoji: '☀️',
    color: '#E9B96E',       // เหลืองน้ำผึ้งอุ่น
    bgSoft: '#FBF2E1',
    darkBg: '#3D311E',
    text: '#6E4B16',
    scoreRange: [8, 10],
  },
  {
    key: 'calm',
    label: 'สงบ / ผ่อนคลาย',
    shortLabel: 'สงบ',
    emoji: '🍵',
    color: '#8FA89B',       // เขียวเซจตุ่น
    bgSoft: '#EDF3F0',
    darkBg: '#23302A',
    text: '#365244',
    scoreRange: [6, 8],
  },
  {
    key: 'neutral',
    label: 'เฉยๆ / เรื่อยๆ',
    shortLabel: 'เรื่อยๆ',
    emoji: '☁️',
    color: '#C7BFB4',       // เบจเทาอุ่น
    bgSoft: '#F5F2EE',
    darkBg: '#2E2B27',
    text: '#574F46',
    scoreRange: [5, 6],
  },
  {
    key: 'tired',
    label: 'เหนื่อย / ล้า',
    shortLabel: 'เหนื่อย',
    emoji: '🌙',
    color: '#8C9AB3',       // ฟ้าน้ำเงินหม่น
    bgSoft: '#EEF1F6',
    darkBg: '#232933',
    text: '#3B485E',
    scoreRange: [3, 5],
  },
  {
    key: 'stressed',
    label: 'กังวล / เครียด',
    shortLabel: 'เครียด',
    emoji: '🔥',
    color: '#D48A73',       // ส้มดินเผาอ่อน
    bgSoft: '#FAEEEA',
    darkBg: '#382520',
    text: '#7A3E2D',
    scoreRange: [2, 4],
  },
  {
    key: 'sad',
    label: 'เศร้า / หน่วงใจ',
    shortLabel: 'เศร้า',
    emoji: '🌧️',
    color: '#9F8FA8',       // ม่วงลาเวนเดอร์หม่น
    bgSoft: '#F2EEF5',
    darkBg: '#2B2430',
    text: '#53415E',
    scoreRange: [1, 3],
  },
];

/**
 * สร้าง Map สำหรับค้นหาข้อมูลอารมณ์ด้วย key ได้รวดเร็ว
 */
export const MOOD_MAP = MOOD_OPTIONS.reduce((acc, mood) => {
  acc[mood.key] = mood;
  return acc;
}, {});

/**
 * แท็กแนะนำเริ่มต้นสำหรับโหมดจดไว (Quick Check-in)
 */
export const DEFAULT_TAGS = [
  '#งาน',
  '#พักผ่อน',
  '#ครอบครัว',
  '#ความสัมพันธ์',
  '#ตัวเอง',
  '#สุขภาพ',
  '#การเงิน',
  '#แรงบันดาลใจ',
];

/**
 * แปลงคะแนน 1-10 เป็นสีพื้นหลังอ่อนสำหรับปฏิทินและตาราง Year in Pixels
 */
export function getMoodColorByKey(moodKey) {
  return MOOD_MAP[moodKey]?.color || '#E5E0D8';
}
