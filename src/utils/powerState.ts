export type PowerPhase = 'ready' | 'countdown' | 'maintenance';

export type ShutdownDelaySeconds = 0 | 5 | 10 | 30;

export interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
  checked: boolean;
}

export interface MaintenancePreset {
  id: string;
  title: string;
  message: string;
  estimatedMinutes: number;
}

export interface PowerEventEntry {
  id: string;
  action: 'shutdown' | 'power_on' | 'cancelled';
  reason: string;
  timestampIso: string;
}

export interface PowerHubState {
  phase: PowerPhase;
  delaySeconds: ShutdownDelaySeconds;
  remainingSeconds: number;
  selectedPresetId: string;
  customMessage: string;
  estimatedMinutes: number;
  shutdownAtIso: string | null;
  checklist: ChecklistItem[];
  history: PowerEventEntry[];
}

export const MAINTENANCE_PRESETS: MaintenancePreset[] = [
  {
    id: 'system_update',
    title: 'อัปเดตระบบปฏิบัติการ',
    message: 'กำลังติดตั้งแพตช์ความปลอดภัยและอัปเดตซอฟต์แวร์ระบบ',
    estimatedMinutes: 30,
  },
  {
    id: 'hardware_check',
    title: 'ตรวจสอบและบำรุงรักษาฮาร์ดแวร์',
    message: 'กำลังตรวจเช็กอุปกรณ์ ระบายความร้อน และทำความสะอาดเครื่อง',
    estimatedMinutes: 45,
  },
  {
    id: 'backup',
    title: 'สำรองข้อมูลสำคัญ',
    message: 'กำลังสำรองข้อมูลและจัดเก็บไฟล์ระบบก่อนปิดเครื่องถาวร',
    estimatedMinutes: 20,
  },
  {
    id: 'custom',
    title: 'กำหนดข้อความเอง',
    message: '',
    estimatedMinutes: 15,
  },
];

export const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'save_work',
    label: 'บันทึกเอกสารและไฟล์งานทั้งหมดแล้ว',
    detail: 'ป้องกันข้อมูลสูญหายก่อนตัดไฟระบบ',
    checked: true,
  },
  {
    id: 'close_apps',
    label: 'ปิดโปรแกรมที่ทำงานค้างไว้เรียบร้อย',
    detail: 'ปิดเบราว์เซอร์ โปรแกรมตัดต่อ หรือฐานข้อมูลที่เปิดอยู่',
    checked: true,
  },
  {
    id: 'eject_usb',
    label: 'ถอดอุปกรณ์ USB และฮาร์ดดิสก์ภายนอกอย่างปลอดภัย',
    detail: 'กด Eject ก่อนถอดสายเชื่อมต่อทุกครั้ง',
    checked: false,
  },
  {
    id: 'notify_users',
    label: 'แจ้งเตือนผู้ใช้งานร่วมหรือทีมเรียบร้อยแล้ว',
    detail: 'ยืนยันว่าไม่มีผู้อื่นใช้งานเครื่องผ่านเครือข่าย',
    checked: false,
  },
];

export function createInitialPowerState(): PowerHubState {
  return {
    phase: 'ready',
    delaySeconds: 0,
    remainingSeconds: 0,
    selectedPresetId: MAINTENANCE_PRESETS[0].id,
    customMessage: '',
    estimatedMinutes: MAINTENANCE_PRESETS[0].estimatedMinutes,
    shutdownAtIso: null,
    checklist: DEFAULT_CHECKLIST.map((item) => ({ ...item })),
    history: [],
  };
}

export function resolveMaintenanceMessage(
  selectedPresetId: string,
  customMessage: string
): string {
  if (selectedPresetId === 'custom') {
    const trimmed = customMessage.trim();
    return trimmed.length > 0 ? trimmed : 'อยู่ระหว่างดำเนินการปิดปรับปรุงระบบชั่วคราว';
  }
  const preset = MAINTENANCE_PRESETS.find((item) => item.id === selectedPresetId);
  return preset ? preset.message : 'อยู่ระหว่างดำเนินการปิดปรับปรุงระบบชั่วคราว';
}

export function resolveMaintenanceTitle(selectedPresetId: string): string {
  const preset = MAINTENANCE_PRESETS.find((item) => item.id === selectedPresetId);
  return preset ? preset.title : 'ปิดปรับปรุงระบบ';
}

export function validateCustomMessage(
  selectedPresetId: string,
  customMessage: string
): string | null {
  if (selectedPresetId === 'custom' && customMessage.trim().length === 0) {
    return 'กรุณาระบุข้อความแจ้งสาเหตุการปิดปรับปรุง';
  }
  if (customMessage.trim().length > 160) {
    return 'ข้อความต้องไม่เกิน 160 ตัวอักษร';
  }
  return null;
}

export function countChecklistProgress(checklist: ChecklistItem[]): {
  completed: number;
  total: number;
  allDone: boolean;
} {
  const total = checklist.length;
  const completed = checklist.filter((item) => item.checked).length;
  return {
    completed,
    total,
    allDone: total > 0 && completed === total,
  };
}

export function toggleChecklistItemById(
  checklist: ChecklistItem[],
  itemId: string
): ChecklistItem[] {
  return checklist.map((item) =>
    item.id === itemId ? { ...item, checked: !item.checked } : item
  );
}

export function setAllChecklistItems(
  checklist: ChecklistItem[],
  checked: boolean
): ChecklistItem[] {
  return checklist.map((item) => ({ ...item, checked }));
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function initiateShutdown(
  state: PowerHubState,
  nowIso: string
): PowerHubState {
  const reason = resolveMaintenanceMessage(state.selectedPresetId, state.customMessage);
  if (state.delaySeconds === 0) {
    return completeShutdown(state, nowIso);
  }
  return {
    ...state,
    phase: 'countdown',
    remainingSeconds: state.delaySeconds,
    shutdownAtIso: null,
    history: state.history,
  };
}

export function tickCountdown(
  state: PowerHubState,
  nowIso: string
): PowerHubState {
  if (state.phase !== 'countdown') {
    return state;
  }
  const next = state.remainingSeconds - 1;
  if (next <= 0) {
    return completeShutdown(state, nowIso);
  }
  return {
    ...state,
    remainingSeconds: next,
  };
}

export function cancelCountdown(
  state: PowerHubState,
  nowIso: string
): PowerHubState {
  if (state.phase !== 'countdown') {
    return state;
  }
  const entry: PowerEventEntry = {
    id: `evt-${nowIso}-${state.history.length + 1}`,
    action: 'cancelled',
    reason: 'ยกเลิกการนับถอยหลังปิดเครื่อง',
    timestampIso: nowIso,
  };
  return {
    ...state,
    phase: 'ready',
    remainingSeconds: 0,
    history: [entry, ...state.history].slice(0, 12),
  };
}

export function completeShutdown(
  state: PowerHubState,
  nowIso: string
): PowerHubState {
  const reason = resolveMaintenanceMessage(state.selectedPresetId, state.customMessage);
  const entry: PowerEventEntry = {
    id: `evt-${nowIso}-${state.history.length + 1}`,
    action: 'shutdown',
    reason,
    timestampIso: nowIso,
  };
  return {
    ...state,
    phase: 'maintenance',
    remainingSeconds: 0,
    shutdownAtIso: nowIso,
    history: [entry, ...state.history].slice(0, 12),
  };
}

export function powerOnSystem(
  state: PowerHubState,
  nowIso: string
): PowerHubState {
  if (state.phase !== 'maintenance') {
    return state;
  }
  const entry: PowerEventEntry = {
    id: `evt-${nowIso}-${state.history.length + 1}`,
    action: 'power_on',
    reason: 'เปิดเครื่องและกลับมาพร้อมใช้งานตามปกติ',
    timestampIso: nowIso,
  };
  return {
    ...state,
    phase: 'ready',
    remainingSeconds: 0,
    shutdownAtIso: null,
    history: [entry, ...state.history].slice(0, 12),
  };
}
