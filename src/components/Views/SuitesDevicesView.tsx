import { Globe, Play, Plus, Search, SlidersHorizontal, Smartphone, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DeviceTarget, EngineType, TestSpecItem } from '../../types/suite';
import { StatusText } from '../Common/StatusText';

interface SuitesDevicesViewProps {
  devices: DeviceTarget[];
  specs: TestSpecItem[];
  onToggleDeviceMatrix: (deviceId: string) => void;
  onUpdateCapabilities: (deviceId: string, capabilities: Record<string, string | number | boolean>) => void;
  onAddSpec: (spec: Omit<TestSpecItem, 'id'>) => void;
  onRunTargetedSpec: (spec: TestSpecItem) => void;
  onRunSelectedMatrix: () => void;
  isRunningLive: boolean;
}

export function SuitesDevicesView({
  devices,
  specs,
  onToggleDeviceMatrix,
  onUpdateCapabilities,
  onAddSpec,
  onRunTargetedSpec,
  onRunSelectedMatrix,
  isRunningLive,
}: SuitesDevicesViewProps) {
  const [engineTab, setEngineTab] = useState<'all' | EngineType>('all');
  const [specSearch, setSpecSearch] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<DeviceTarget | null>(null);
  const [capDraft, setCapDraft] = useState('');
  const [capError, setCapError] = useState<string | null>(null);
  const [showAddSpec, setShowAddSpec] = useState(false);

  const [newSpecTitle, setNewSpecTitle] = useState('');
  const [newSpecFile, setNewSpecFile] = useState('web/checkout/new-flow.spec.ts');
  const [newSpecSuite, setNewSpecSuite] = useState('Billing & Checkout');
  const [newSpecEngine, setNewSpecEngine] = useState<EngineType>('playwright');
  const [newSpecOwner, setNewSpecOwner] = useState('Kenji Takahashi');

  const filteredDevices = useMemo(
    () => devices.filter((d) => engineTab === 'all' || d.engine === engineTab),
    [devices, engineTab]
  );

  const filteredSpecs = useMemo(() => {
    const q = specSearch.trim().toLowerCase();
    return specs.filter((s) => {
      const matchEng = engineTab === 'all' || s.engine === engineTab;
      const matchQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.file.toLowerCase().includes(q) ||
        s.suite.toLowerCase().includes(q) ||
        s.owner.toLowerCase().includes(q);
      return matchEng && matchQ;
    });
  }, [specs, engineTab, specSearch]);

  const activeMatrixCount = devices.filter((d) => d.enabledInMatrix).length;

  const openCapInspector = (device: DeviceTarget) => {
    setSelectedDevice(device);
    setCapDraft(JSON.stringify(device.capabilities, null, 2));
    setCapError(null);
  };

  const handleSaveCapabilities = () => {
    if (!selectedDevice) return;
    try {
      const parsed = JSON.parse(capDraft);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        setCapError('Capabilities must be a valid JSON object.');
        return;
      }
      onUpdateCapabilities(selectedDevice.id, parsed);
      setSelectedDevice(null);
      setCapError(null);
    } catch {
      setCapError('Invalid JSON syntax. Please check quotes and commas.');
    }
  };

  const handleCreateSpec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpecTitle.trim() || !newSpecFile.trim()) return;
    onAddSpec({
      title: newSpecTitle.trim(),
      file: newSpecFile.trim(),
      suite: newSpecSuite.trim() || 'Core Workspace',
      engine: newSpecEngine,
      owner: newSpecOwner.trim() || 'Kenji Takahashi',
      avgDurationSec: newSpecEngine === 'playwright' ? 10.5 : 19.2,
      passRate30d: 100,
      lastStatus: 'passed',
      tags: [newSpecEngine, 'automated'],
    });
    setNewSpecTitle('');
    setShowAddSpec(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Playwright & Appium Lab
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage cross-browser Playwright workers, Appium native iOS/Android device capabilities, and executable test specifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {(['all', 'playwright', 'appium'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setEngineTab(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  engineTab === tab
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab === 'all' ? 'All Targets' : tab === 'playwright' ? 'Playwright Web' : 'Appium Mobile'}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isRunningLive || activeMatrixCount === 0}
            onClick={onRunSelectedMatrix}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Run Active Matrix ({activeMatrixCount})</span>
          </button>
        </div>
      </div>

      {/* Device & Browser Grid */}
      <section aria-label="Browser and Device Matrix" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
            Execution Targets & Device Matrix
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {activeMatrixCount} enabled in parallel matrix
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDevices.map((device) => (
            <div
              key={device.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {device.engine === 'playwright' ? (
                      <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {device.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {device.browserOrDriver}
                      </p>
                    </div>
                  </div>
                  <StatusText status={device.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Platform</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {device.platform} · {device.osVersion}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Viewport / Latency</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                      {device.viewport} · {device.avgLatencyMs}ms
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={device.enabledInMatrix}
                    disabled={device.status === 'Maintenance'}
                    onChange={() => onToggleDeviceMatrix(device.id)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Include in Matrix</span>
                </label>

                <button
                  type="button"
                  onClick={() => openCapInspector(device)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Capabilities</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Test Specification Catalog */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              Cross-Platform Test Specifications
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filteredSpecs.length} automated specs registered across Playwright and Appium suites
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={specSearch}
                onChange={(e) => setSpecSearch(e.target.value)}
                placeholder="Filter specs or owners..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAddSpec((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Register Spec</span>
            </button>
          </div>
        </div>

        {showAddSpec && (
          <form
            onSubmit={handleCreateSpec}
            className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3"
          >
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Specification Title
              </label>
              <input
                type="text"
                required
                value={newSpecTitle}
                onChange={(e) => setNewSpecTitle(e.target.value)}
                placeholder="e.g. Multi-currency refund receipt PDF validation"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                File Path
              </label>
              <input
                type="text"
                required
                value={newSpecFile}
                onChange={(e) => setNewSpecFile(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Engine
              </label>
              <select
                value={newSpecEngine}
                onChange={(e) => {
                  const eng = e.target.value as EngineType;
                  setNewSpecEngine(eng);
                  setNewSpecFile(
                    eng === 'playwright' ? 'web/checkout/new-flow.spec.ts' : 'mobile/ios/new-native.spec.ts'
                  );
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="playwright">Playwright (Web)</option>
                <option value="appium">Appium (Native Mobile)</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
              >
                Save Spec
              </button>
              <button
                type="button"
                onClick={() => setShowAddSpec(false)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3">Specification & Path</th>
                <th className="py-3 px-3">Suite & Engine</th>
                <th className="py-3 px-3">Owner</th>
                <th className="py-3 px-3">Last Status</th>
                <th className="py-3 px-3 text-right">30d Pass Rate</th>
                <th className="py-3 px-3 text-right">Avg Time</th>
                <th className="py-3 pl-3 pr-5 text-right">Run</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredSpecs.map((spec) => (
                <tr key={spec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 pl-5 pr-3 max-w-sm">
                    <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{spec.title}</p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {spec.file}
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">{spec.suite}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">{spec.engine}</p>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-slate-700 dark:text-slate-300">{spec.owner}</td>
                  <td className="py-3.5 px-3">
                    <StatusText status={spec.lastStatus} />
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                    {spec.passRate30d.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {spec.avgDurationSec.toFixed(1)}s
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <button
                      type="button"
                      disabled={isRunningLive}
                      onClick={() => onRunTargetedSpec(spec)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline disabled:opacity-40 whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Execute</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Capabilities Editor Drawer Modal */}
      {selectedDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/50 backdrop-blur-[1px]">
          <div className="w-full max-w-lg h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                    {selectedDevice.engine} Configuration · {selectedDevice.platform}
                  </p>
                  <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {selectedDevice.name} Capabilities
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDevice(null)}
                  aria-label="Close capabilities editor"
                  className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Edit W3C Appium capabilities or Playwright context options below. Changes apply immediately to subsequent matrix executions and are logged for compliance.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  JSON Capabilities Payload
                </label>
                <textarea
                  value={capDraft}
                  onChange={(e) => setCapDraft(e.target.value)}
                  rows={12}
                  spellCheck={false}
                  className="w-full p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed focus:outline-none focus:border-blue-500"
                />
                {capError && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{capError}</p>}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedDevice(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCapabilities}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
              >
                Save Capabilities
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
