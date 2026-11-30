import { Trash2 } from 'lucide-react';
import { PowerEventEntry } from '../utils/powerState';

interface PowerHistoryProps {
  history: PowerEventEntry[];
  onClearHistory: () => void;
}

const ACTION_LABELS: Record<PowerEventEntry['action'], string> = {
  shutdown: 'ปิดเครื่อง (ปิดปรับปรุง)',
  power_on: 'เปิดเครื่องใช้งานปกติ',
  cancelled: 'ยกเลิกการปิดเครื่อง',
};

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'short',
      timeStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function PowerHistory({ history, onClearHistory }: PowerHistoryProps) {
  return (
    <section
      id="history"
      className="mt-10 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            ประวัติการสั่งปิดและเปิดเครื่อง
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 tabular-nums">
            บันทึกล่าสุด {history.length} รายการ
          </p>
        </div>

        {history.length > 0 ? (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ล้างประวัติ</span>
          </button>
        ) : null}
      </div>

      {history.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            ยังไม่มีประวัติการปิดคอมพิวเตอร์
          </p>
          <p className="mt-1 text-xs text-slate-500">
            เมื่อกดปุ่มปิดคอมพิวเตอร์เพื่อเข้าสู่โหมดปิดปรับปรุง รายการจะปรากฏที่นี่
          </p>
        </div>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">คำสั่ง</th>
                <th className="py-3 pr-4">รายละเอียด</th>
                <th className="py-3 text-right">เวลา</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                    {ACTION_LABELS[entry.action]}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{entry.reason}</td>
                  <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                    {formatTime(entry.timestampIso)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
