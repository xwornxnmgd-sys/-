import { PowerPhase } from '../utils/powerState';

interface TopBarProps {
  phase: PowerPhase;
  onQuickShutdown: () => void;
}

export function TopBar({ phase, onQuickShutdown }: TopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white text-slate-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#power-console"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          PowerControl
        </a>

        <nav
          aria-label="หลัก"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#power-console"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
          >
            แผงควบคุม
          </a>
          <a
            href="#checklist"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
          >
            รายการตรวจสอบ
          </a>
          <a
            href="#history"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
          >
            ประวัติการทำงาน
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickShutdown}
            disabled={phase !== 'ready'}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {phase === 'countdown' ? 'กำลังนับถอยหลัง...' : 'ปิดคอมพิวเตอร์'}
          </button>
        </div>
      </div>
    </header>
  );
}
