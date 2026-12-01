import { Globe, Play, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { DeviceTarget, EngineType, TestRun } from '../../types/suite';

interface RunSuiteModalProps {
  devices: DeviceTarget[];
  onClose: () => void;
  onStartRun: (config: {
    suiteName: string;
    branch: string;
    environment: TestRun['environment'];
    engines: EngineType[];
    targets: string[];
    notifySlack: boolean;
  }) => void;
}

export function RunSuiteModal({ devices, onClose, onStartRun }: RunSuiteModalProps) {
  const readyDevices = devices.filter((d) => d.status !== 'Maintenance');
  const [suiteName, setSuiteName] = useState('Cross-Platform Release Verification');
  const [branch, setBranch] = useState('release/4.18');
  const [environment, setEnvironment] = useState<TestRun['environment']>('Staging');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    readyDevices.filter((d) => d.enabledInMatrix).map((d) => d.id)
  );
  const [notifySlack, setNotifySlack] = useState(true);

  const toggleTarget = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = readyDevices.filter((d) => selectedIds.includes(d.id));
    if (chosen.length === 0) return;
    const engines = Array.from(new Set(chosen.map((c) => c.engine)));
    onStartRun({
      suiteName: suiteName.trim() || 'Cross-Platform Matrix Run',
      branch: branch.trim() || 'main',
      environment,
      engines,
      targets: chosen.map((c) => c.name),
      notifySlack,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[1px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="run-suite-title"
        className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xl"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="run-suite-title" className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
            Configure & Launch Test Suite
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Suite Run Name
            </label>
            <input
              type="text"
              required
              value={suiteName}
              onChange={(e) => setSuiteName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Git Branch
              </label>
              <input
                type="text"
                required
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target Environment
              </label>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as TestRun['environment'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Staging">Staging</option>
                <option value="QA-Mirror">QA-Mirror</option>
                <option value="Production">Production (Read-Only Smoke)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Select Playwright Browsers & Appium Devices
              </label>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {selectedIds.length} selected
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {readyDevices.map((dev) => {
                const checked = selectedIds.includes(dev.id);
                return (
                  <label
                    key={dev.id}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                      checked
                        ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTarget(dev.id)}
                      className="rounded border-slate-300 dark:border-slate-700 text-blue-700"
                    />
                    {dev.engine === 'playwright' ? (
                      <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    ) : (
                      <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{dev.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{dev.osVersion}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={notifySlack}
              onChange={(e) => setNotifySlack(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-blue-700"
            />
            <span>Dispatch real-time summary alert to configured Slack channels on completion</span>
          </label>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={selectedIds.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-medium transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Start Live Execution</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
