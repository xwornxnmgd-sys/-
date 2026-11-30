import { Lock } from 'lucide-react';

interface MaintenanceScreenProps {
  reason: string;
  presetTitle: string;
  estimatedMinutes: number;
  shutdownAtIso: string | null;
}

function formatThaiTimestamp(iso: string | null): string {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function MaintenanceScreen({
  reason,
  presetTitle,
  estimatedMinutes,
  shutdownAtIso,
}: MaintenanceScreenProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="maintenance-overlay-title"
      data-testid="maintenance-overlay"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-neutral-950/95 text-neutral-100 backdrop-blur-md select-none"
    >
      {/* Top Construction Hazard Stripe */}
      <div
        aria-hidden="true"
        className="hazard-stripe-bar h-6 w-full shrink-0 border-b-2 border-yellow-400"
      />

      {/* Centered Lock & Maintenance Notice */}
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-8">
        <div className="w-full max-w-2xl rounded-2xl border-2 border-yellow-400 bg-neutral-900 p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-yellow-400 bg-yellow-400/15 text-yellow-400">
            <Lock className="h-12 w-12" strokeWidth={2.25} aria-hidden="true" />
          </div>

          <h1
            id="maintenance-overlay-title"
            className="mt-6 text-4xl font-bold tracking-tight text-yellow-400 sm:text-5xl [text-wrap:balance]"
          >
            ปิดปรับปรุงชั่วคราว
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-neutral-300">
            ระบบคอมพิวเตอร์และหน้าเว็บไซต์ถูกปิดกั้นการใช้งานชั่วคราวระหว่างการบำรุงรักษา
            ไม่สามารถคลิกปุ่ม เมนู หรือกรอกข้อมูลใด ๆ ได้ในขณะนี้
          </p>

          <dl className="mt-8 divide-y divide-neutral-800 border-y border-neutral-800 text-left text-sm">
            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-medium text-yellow-300/80">หัวข้อการปรับปรุง</dt>
              <dd className="font-semibold text-white sm:col-span-2">{presetTitle}</dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-medium text-yellow-300/80">รายละเอียด</dt>
              <dd className="text-neutral-200 sm:col-span-2">{reason}</dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-medium text-yellow-300/80">เวลาที่เริ่มปิดเครื่อง</dt>
              <dd className="font-mono tabular-nums text-neutral-200 sm:col-span-2">
                {formatThaiTimestamp(shutdownAtIso)}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-medium text-yellow-300/80">ระยะเวลาโดยประมาณ</dt>
              <dd className="font-mono tabular-nums text-neutral-200 sm:col-span-2">
                ประมาณ {estimatedMinutes} นาที
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-xs text-neutral-400">
            หากต้องการกลับไปยังหน้าหลัก กรุณากดรีเฟรชหน้าเว็บหรือปิดแท็บเบราว์เซอร์
          </p>
        </div>
      </div>

      {/* Bottom Construction Hazard Stripe */}
      <div
        aria-hidden="true"
        className="hazard-stripe-bar h-6 w-full shrink-0 border-t-2 border-yellow-400"
      />
    </div>
  );
}
