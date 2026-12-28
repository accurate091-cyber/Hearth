import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X, ClipboardPaste } from 'lucide-react';

/**
 * ImageDropzone สำหรับโปรเจกต์ Hearth
 * รองรับ: คลิกเลือกไฟล์, ลากวาง (Drag & Drop), และกด Ctrl+V / Cmd+V แปะรูปที่แคปมาได้ทันที
 *
 * Props:
 * - images: อาเรย์ของรูปภาพ [{ id, file, previewUrl, caption }]
 * - onChange: ฟังก์ชันอัปเดตอาเรย์รูปภาพ (newImages) => void
 * - maxImages: จำนวนรูปสูงสุดต่อ 1 บันทึก (ค่าเริ่มต้น 4)
 */
export default function ImageDropzone({
  images = [],
  onChange,
  maxImages = 4,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  // แปลง File list เป็นออบเจ็กต์สำหรับแสดงพรีวิวและรออัปโหลดขึ้น Supabase
  const addImageFiles = (files) => {
    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith('image/')
    );

    if (validFiles.length === 0) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) return;

    const newItems = validFiles.slice(0, remainingSlots).map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      caption: '',
    }));

    onChange([...images, ...newItems]);
  };

  // ดักจับการกด Ctrl+V / Cmd+V เพื่อแปะรูปที่แคปหน้าจอมาได้ทันทีจากทุกจุดในหน้า
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedImages = [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) pastedImages.push(file);
        }
      }

      if (pastedImages.length > 0) {
        addImageFiles(pastedImages);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [images, maxImages]);

  // ลบรูปและคืนหน่วยความจำ (revokeObjectURL)
  const handleRemove = (id) => {
    const target = images.find((img) => img.id === id);
    if (target?.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }
    onChange(images.filter((img) => img.id !== id));
  };

  // อัปเดตคำบรรยายใต้รูป
  const handleCaptionChange = (id, caption) => {
    onChange(
      images.map((img) => (img.id === id ? { ...img, caption } : img))
    );
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      addImageFiles(e.dataTransfer.files);
    }
  };

  const canAddMore = images.length < maxImages;

  return (
    <div className="space-y-3">
      {/* พื้นที่พรีวิวรูปที่แนบ/แปะไว้ */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative rounded-2xl overflow-hidden border border-[#E6DFD3] dark:border-[#3D3730] bg-[#FAF7F2] dark:bg-[#26221E]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={img.previewUrl}
                  alt={img.caption || 'รูปประกอบไดอารี่'}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(img.id)}
                  title="ลบรูปนี้"
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-[#3A322A]/70 text-[#FAF7F2] hover:bg-[#3A322A] transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={img.caption || ''}
                onChange={(e) => handleCaptionChange(img.id, e.target.value)}
                placeholder="เขียนคำบรรยายสั้นๆ ใต้รูป..."
                className="w-full px-3 py-2 text-xs bg-transparent text-[#4A4036] dark:text-[#E8E2D9] placeholder:text-[#A3988C] focus:outline-none border-t border-[#ECE5DA] dark:border-[#36302A]"
              />
            </div>
          ))}
        </div>
      )}

      {/* กล่องสำหรับคลิกเลือกไฟล์ / ลากวาง / แจ้งเตือน Ctrl+V */}
      {canAddMore && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
            isDragging
              ? 'border-[#C89B6E] bg-[#FBF2E1]/70 dark:bg-[#3D311E]/40'
              : 'border-[#DDD5C7] dark:border-[#3E3832] bg-[#FAF7F2]/60 dark:bg-[#24201C]/60 hover:border-[#C89B6E]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              addImageFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="flex flex-col items-center gap-1.5 text-[#7A6E62] dark:text-[#B5ABA0]">
            <div className="flex items-center gap-2 text-[#B08357]">
              <ImagePlus className="w-5 h-5" />
              <ClipboardPaste className="w-4 h-4 opacity-80" />
            </div>
            <p className="text-sm font-medium text-[#4A4036] dark:text-[#E8E2D9]">
              แนบรูปความทรงจำ หรือกด <kbd className="px-1.5 py-0.5 text-xs rounded bg-[#EDE6DA] dark:bg-[#38322C]">Ctrl+V</kbd> แปะรูปแคปหน้าจอ
            </p>
            <p className="text-xs text-[#9C9083]">
              คลิกเลือกไฟล์ หรือลากรูปมาวางได้เลย ({images.length}/{maxImages})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
