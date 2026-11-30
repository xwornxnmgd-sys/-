import { AlertTriangle, Check, Monitor, Power, RotateCcw, Timer } from 'lucide-react';
import {
  ChecklistItem,
  MAINTENANCE_PRESETS,
  PowerPhase,
  ShutdownDelaySeconds,
  countChecklistProgress,
  formatCountdown,
  resolveMaintenanceMessage,
  resolveMaintenanceTitle,
} from '../utils/powerState';

interface ShutdownConsoleProps {
  phase: PowerPhase;
  delaySeconds: ShutdownDelaySeconds;
  remainingSeconds: number;
  selectedPresetId: string;
  customMessage: string;
  validationError: string | null;
  checklist: ChecklistItem[];
  onSelectDelay: (seconds: ShutdownDelaySeconds) => void;
  onSelectPreset: (presetId: string) => void;
  onChangeCustomMessage: (value: string) => void;
  onInitiateShutdown: () => void;
  onForceImmediateShutdown: () => void;
  onCancelCountdown: () => void;
  onToggleChecklistItem: (itemId: string) => void;
  onToggleAllChecklist: (checked: boolean) => void;
}

const DELAY_OPTIONS: { value: ShutdownDelaySeconds; label: string }[] = [
  { value: 0, label: 'ทันที' },
  { value: 5, label: '5 วินาที' },
  { value: 10, label: '10 วินาที' },
  { value: 30, label: '30 วินาที' },
];

export function ShutdownConsole({
  phase,
  delaySeconds,
  remainingSeconds,
  selectedPresetId,
  customMessage,
  validationError,
  checklist,
  onSelectDelay,
  onSelectPreset,
  onChangeCustomMessage,
  onInitiateShutdown,
  onForceImmediateShutdown,
  onCancelCountdown,
  onToggleChecklistItem,
  onToggleAllChecklist,
}: ShutdownConsoleProps) {
  const progress = countChecklistProgress(checklist);
  const isCountdown = phase === 'countdown';
  const activePreset = MAINTENANCE_PRESETS.find((item) => item.id === selectedPresetId);
  const previewTitle = resolveMaintenanceTitle(selectedPresetId);
  const previewMessage = resolveMaintenanceMessage(selectedPresetId, customMessage);

  return (
    <section
      id="power-console"
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch"
    >
      {/* Left: Main Workstation Shutdown Panel (7 cols) */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
              <Monitor className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl [text-wrap:balance]">
                ควบคุมการปิดคอมพิวเตอร์
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                <span>เครื่องหลัก Workstation-01</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="font-medium text-emerald-700">
                  {isCountdown ? 'กำลังเตรียมปิดเครื่อง' : 'สถานะพร้อมใช้งาน'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Countdown Alert Panel when scheduled shutdown is ticking */}
        {isCountdown ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    กำลังปิดคอมพิวเตอร์เข้าสู่โหมดปิดปรับปรุง
                  </h2>
                  <p className="mt-1 text-sm text-slate-700">
                    ระบบจะเปลี่ยนหน้าจอเป็นสถานะปิดปรับปรุงเมื่อนับถอยหลังครบกำหนด
                  </p>
                </div>
              </div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-amber-900 shrink-0">
                {formatCountdown(remainingSeconds)}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onCancelCountdown}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                ยกเลิกการปิดเครื่อง
              </button>
              <button
                type="button"
                onClick={onForceImmediateShutdown}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Power className="h-4 w-4" aria-hidden="true" />
                ปิดเครื่องทันที
              </button>
            </div>
          </div>
        ) : null}

        {/* Maintenance Reason Selection */}
        <div className="mt-6">
          <label className="block text-sm font-semibold text-slate-900">
            สาเหตุการปิดปรับปรุงที่จะแสดงบนหน้าจอ
          </label>
          <p className="mt-1 text-sm text-slate-500">
            เลือกข้อความแจ้งเตือนผู้ใช้งานเมื่อคอมพิวเตอร์เข้าสู่สถานะปิดปรับปรุง
          </p>

          <div
            role="radiogroup"
            aria-label="สาเหตุการปิดปรับปรุง"
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {MAINTENANCE_PRESETS.map((preset) => {
              const selected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isCountdown}
                  onClick={() => onSelectPreset(preset.id)}
                  className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    selected
                      ? 'border-slate-900 bg-slate-50 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-900">
                    {preset.title}
                  </span>
                  <span className="mt-1 text-xs text-slate-500 tabular-nums">
                    {preset.id === 'custom'
                      ? 'พิมพ์ข้อความชี้แจงด้วยตนเอง'
                      : `ประมาณ ${preset.estimatedMinutes} นาที`}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedPresetId === 'custom' ? (
            <div className="mt-4">
              <label
                htmlFor="custom-maintenance-reason"
                className="block text-sm font-medium text-slate-800"
              >
                ข้อความแจ้งปิดปรับปรุง
              </label>
              <input
                id="custom-maintenance-reason"
                type="text"
                value={customMessage}
                disabled={isCountdown}
                maxLength={160}
                onChange={(e) => onChangeCustomMessage(e.target.value)}
                placeholder="เช่น กำลังเปลี่ยนฮาร์ดดิสก์และติดตั้งระบบใหม่"
                aria-invalid={validationError ? 'true' : 'false'}
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  validationError
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                }`}
              />
              {validationError ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {validationError}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                  {customMessage.trim().length} / 160 ตัวอักษร
                </p>
              )}
            </div>
          ) : null}
        </div>

        {/* Delay Timer Selector */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Timer className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>ตัวเลือกเวลาปิดเครื่อง</span>
            </div>

            <div
              role="group"
              aria-label="ตัวเลือกเวลาปิดเครื่อง"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {DELAY_OPTIONS.map((option) => {
                const active = delaySeconds === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={isCountdown}
                    aria-pressed={active}
                    onClick={() => onSelectDelay(option.value)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Primary Shutdown Action */}
        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            กดปุ่มเพื่อปิดคอมพิวเตอร์และล็อกหน้าเว็บด้วยป้าย{' '}
            <strong className="font-semibold text-slate-900">ปิดปรับปรุงชั่วคราว</strong>
          </p>
          <button
            type="button"
            onClick={onInitiateShutdown}
            disabled={isCountdown}
            className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-lg bg-red-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-red-700 active:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Power className="h-5 w-5" aria-hidden="true" />
            <span>ปิดคอมพิวเตอร์ (ปิดปรับปรุงชั่วคราว)</span>
          </button>
        </div>
      </div>

      {/* Right: Pre-Shutdown Checklist & Live Preview (5 cols) */}
      <aside
        id="checklist"
        className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                รายการเตรียมพร้อมก่อนปิดเครื่อง
              </h2>
              <p className="mt-1 text-sm text-slate-500 tabular-nums">
                ตรวจสอบแล้ว {progress.completed} / {progress.total} รายการ
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleAllChecklist(!progress.allDone)}
              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {progress.allDone ? 'ล้างทั้งหมด' : 'เลือกทั้งหมด'}
            </button>
          </div>

          <ul className="mt-5 divide-y divide-slate-100">
            {checklist.map((item) => (
              <li key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleChecklistItem(item.id)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                        item.checked
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-300 bg-white group-hover:border-slate-400'
                      }`}
                    >
                      {item.checked ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                  </span>
                  <span className="flex flex-col">
                    <span
                      className={`text-sm font-medium transition-colors ${
                        item.checked ? 'text-slate-500 line-through' : 'text-slate-900'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 text-xs text-slate-500">{item.detail}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold text-slate-500">
            ตัวอย่างข้อความหน้าจอปิดปรับปรุง
          </p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">
            {previewTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {previewMessage}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {delaySeconds === 0
              ? 'เริ่มปิดปรับปรุงทันทีเมื่อกดปุ่ม'
              : `นับถอยหลัง ${delaySeconds} วินาทีก่อนเข้าสู่โหมดปิดปรับปรุง`}
            {activePreset ? ` · ประมาณ ${activePreset.estimatedMinutes} นาที` : ''}
          </p>
        </div>
      </aside>
    </section>
  );
}
