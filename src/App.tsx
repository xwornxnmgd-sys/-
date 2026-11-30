/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { MaintenanceScreen } from './components/MaintenanceScreen';
import { PowerHistory } from './components/PowerHistory';
import { ShutdownConsole } from './components/ShutdownConsole';
import { TopBar } from './components/TopBar';
import {
  MAINTENANCE_PRESETS,
  PowerHubState,
  ShutdownDelaySeconds,
  cancelCountdown,
  completeShutdown,
  createInitialPowerState,
  initiateShutdown,
  resolveMaintenanceMessage,
  resolveMaintenanceTitle,
  setAllChecklistItems,
  tickCountdown,
  toggleChecklistItemById,
  validateCustomMessage,
} from './utils/powerState';

const STORAGE_KEY = 'powercontrol_hub_state_v1';

function loadSavedState(): PowerHubState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialPowerState();
    }
    const parsed = JSON.parse(raw) as Partial<PowerHubState>;
    const base = createInitialPowerState();

    // Always start in 'ready' on fresh load/refresh so refreshing returns to home page
    return {
      ...base,
      phase: 'ready',
      delaySeconds:
        parsed.delaySeconds === 0 ||
        parsed.delaySeconds === 5 ||
        parsed.delaySeconds === 10 ||
        parsed.delaySeconds === 30
          ? parsed.delaySeconds
          : base.delaySeconds,
      selectedPresetId:
        typeof parsed.selectedPresetId === 'string' &&
        MAINTENANCE_PRESETS.some((p) => p.id === parsed.selectedPresetId)
          ? parsed.selectedPresetId
          : base.selectedPresetId,
      customMessage:
        typeof parsed.customMessage === 'string'
          ? parsed.customMessage
          : base.customMessage,
      estimatedMinutes:
        typeof parsed.estimatedMinutes === 'number'
          ? parsed.estimatedMinutes
          : base.estimatedMinutes,
      shutdownAtIso: null,
      checklist: Array.isArray(parsed.checklist)
        ? parsed.checklist
        : base.checklist,
      history: Array.isArray(parsed.history) ? parsed.history : base.history,
    };
  } catch {
    return createInitialPowerState();
  }
}

export default function App() {
  const [state, setState] = useState<PowerHubState>(() => loadSavedState());
  const [validationError, setValidationError] = useState<string | null>(null);
  const pageShellRef = useRef<HTMLDivElement>(null);

  const isMaintenance = state.phase === 'maintenance';

  useEffect(() => {
    try {
      const persisted = {
        delaySeconds: state.delaySeconds,
        selectedPresetId: state.selectedPresetId,
        customMessage: state.customMessage,
        estimatedMinutes: state.estimatedMinutes,
        checklist: state.checklist,
        history: state.history,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    state.delaySeconds,
    state.selectedPresetId,
    state.customMessage,
    state.estimatedMinutes,
    state.checklist,
    state.history,
  ]);

  // Lock background scroll and inert underlying DOM while full-screen overlay is active
  useEffect(() => {
    const shell = pageShellRef.current;
    if (isMaintenance) {
      document.body.style.overflow = 'hidden';
      if (shell) {
        shell.setAttribute('inert', '');
      }
    } else {
      document.body.style.overflow = '';
      if (shell) {
        shell.removeAttribute('inert');
      }
    }
    return () => {
      document.body.style.overflow = '';
      if (shell) {
        shell.removeAttribute('inert');
      }
    };
  }, [isMaintenance]);

  useEffect(() => {
    if (state.phase !== 'countdown') {
      return;
    }
    const timer = window.setInterval(() => {
      setState((prev) => tickCountdown(prev, new Date().toISOString()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.phase]);

  const handleSelectDelay = (seconds: ShutdownDelaySeconds) => {
    setState((prev) => ({
      ...prev,
      delaySeconds: seconds,
    }));
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = MAINTENANCE_PRESETS.find((item) => item.id === presetId);
    setValidationError(null);
    setState((prev) => ({
      ...prev,
      selectedPresetId: presetId,
      estimatedMinutes: preset ? preset.estimatedMinutes : prev.estimatedMinutes,
    }));
  };

  const handleChangeCustomMessage = (value: string) => {
    setValidationError(null);
    setState((prev) => ({
      ...prev,
      customMessage: value,
    }));
  };

  const handleInitiateShutdown = () => {
    const err = validateCustomMessage(state.selectedPresetId, state.customMessage);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setState((prev) => initiateShutdown(prev, new Date().toISOString()));
  };

  const handleForceImmediateShutdown = () => {
    const err = validateCustomMessage(state.selectedPresetId, state.customMessage);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setState((prev) => completeShutdown(prev, new Date().toISOString()));
  };

  const handleCancelCountdown = () => {
    setState((prev) => cancelCountdown(prev, new Date().toISOString()));
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      checklist: toggleChecklistItemById(prev.checklist, itemId),
    }));
  };

  const handleToggleAllChecklist = (checked: boolean) => {
    setState((prev) => ({
      ...prev,
      checklist: setAllChecklistItems(prev.checklist, checked),
    }));
  };

  const handleClearHistory = () => {
    setState((prev) => ({
      ...prev,
      history: [],
    }));
  };

  const activeReason = resolveMaintenanceMessage(
    state.selectedPresetId,
    state.customMessage
  );
  const activePresetTitle = resolveMaintenanceTitle(state.selectedPresetId);

  return (
    <div data-phase={state.phase} className="min-h-screen bg-slate-50 text-slate-900">
      <div ref={pageShellRef} aria-hidden={isMaintenance}>
        <TopBar phase={state.phase} onQuickShutdown={handleInitiateShutdown} />

        <main className="mx-auto max-w-6xl px-6 py-8 sm:py-10">
          <ShutdownConsole
            phase={state.phase}
            delaySeconds={state.delaySeconds}
            remainingSeconds={state.remainingSeconds}
            selectedPresetId={state.selectedPresetId}
            customMessage={state.customMessage}
            validationError={validationError}
            checklist={state.checklist}
            onSelectDelay={handleSelectDelay}
            onSelectPreset={handleSelectPreset}
            onChangeCustomMessage={handleChangeCustomMessage}
            onInitiateShutdown={handleInitiateShutdown}
            onForceImmediateShutdown={handleForceImmediateShutdown}
            onCancelCountdown={handleCancelCountdown}
            onToggleChecklistItem={handleToggleChecklistItem}
            onToggleAllChecklist={handleToggleAllChecklist}
          />

          <PowerHistory
            history={state.history}
            onClearHistory={handleClearHistory}
          />
        </main>

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-6xl px-6">
            PowerControl · ระบบควบคุมการปิดคอมพิวเตอร์และแจ้งสถานะปิดปรับปรุง
          </div>
        </footer>
      </div>

      {isMaintenance ? (
        <MaintenanceScreen
          reason={activeReason}
          presetTitle={activePresetTitle}
          estimatedMinutes={state.estimatedMinutes}
          shutdownAtIso={state.shutdownAtIso}
        />
      ) : null}
    </div>
  );
}
