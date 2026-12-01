import { ArrowDown, ArrowUp, LayoutGrid, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ANALYTICS_SERIES,
  COVERAGE_MATRIX_DATA,
  PLATFORM_DURATION_DATA,
} from '../../data/initialData';
import { AnalyticsWidgetId, CustomDashboardPreset, TestSpecItem } from '../../types/suite';

interface CustomAnalyticsViewProps {
  dashboards: CustomDashboardPreset[];
  activeDashboardId: string;
  specs: TestSpecItem[];
  onSelectDashboard: (id: string) => void;
  onUpdateDashboardWidgets: (id: string, widgets: AnalyticsWidgetId[]) => void;
  onCreateDashboard: (name: string, description: string, widgets: AnalyticsWidgetId[]) => void;
  onDeleteDashboard: (id: string) => void;
}

const ALL_WIDGETS: { id: AnalyticsWidgetId; title: string; subtitle: string }[] = [
  {
    id: 'pass-rate-trend',
    title: 'Pass Rate & Run Volume Trend',
    subtitle: 'Playwright web vs Appium mobile pass rate overlaid on total executions',
  },
  {
    id: 'platform-duration',
    title: 'Execution Duration by Target (Avg & P95)',
    subtitle: 'Compare runtime latency across browsers and real/virtual mobile devices',
  },
  {
    id: 'defect-velocity',
    title: 'Defect Creation vs Resolution Velocity',
    subtitle: 'Track Jira bugs opened by automation against engineering resolution speed',
  },
  {
    id: 'flaky-leaderboard',
    title: 'Flaky Test Stability Leaderboard',
    subtitle: 'Prioritize specifications with the lowest 30-day stability scores',
  },
  {
    id: 'coverage-matrix',
    title: 'Cross-Platform OS & Browser Matrix',
    subtitle: 'Suite pass rate distribution across Chromium, WebKit, Firefox, iOS 18, and Android 15',
  },
  {
    id: 'ci-throughput',
    title: 'CI/CD Pipeline Throughput',
    subtitle: 'Automated builds triggered per period across connected CI providers',
  },
];

export function CustomAnalyticsView({
  dashboards,
  activeDashboardId,
  specs,
  onSelectDashboard,
  onUpdateDashboardWidgets,
  onCreateDashboard,
  onDeleteDashboard,
}: CustomAnalyticsViewProps) {
  const [timeframe, setTimeframe] = useState<'7D' | '14D' | '30D' | '90D'>('7D');
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newDashName, setNewDashName] = useState('');
  const [newDashDesc, setNewDashDesc] = useState('');

  const activeDashboard =
    dashboards.find((d) => d.id === activeDashboardId) || dashboards[0];

  const seriesData = ANALYTICS_SERIES[timeframe];

  const toggleWidget = (widgetId: AnalyticsWidgetId) => {
    if (!activeDashboard) return;
    const exists = activeDashboard.widgets.includes(widgetId);
    const updated = exists
      ? activeDashboard.widgets.filter((w) => w !== widgetId)
      : [...activeDashboard.widgets, widgetId];
    onUpdateDashboardWidgets(activeDashboard.id, updated);
  };

  const moveWidget = (widgetId: AnalyticsWidgetId, direction: -1 | 1) => {
    if (!activeDashboard) return;
    const idx = activeDashboard.widgets.indexOf(widgetId);
    if (idx < 0) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= activeDashboard.widgets.length) return;
    const next = [...activeDashboard.widgets];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    onUpdateDashboardWidgets(activeDashboard.id, next);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDashName.trim()) return;
    onCreateDashboard(
      newDashName.trim(),
      newDashDesc.trim() || 'Custom team analytics workspace.',
      ['pass-rate-trend', 'coverage-matrix', 'flaky-leaderboard']
    );
    setNewDashName('');
    setNewDashDesc('');
    setShowNewForm(false);
  };

  const flakySpecs = [...specs].sort((a, b) => a.passRate30d - b.passRate30d).slice(0, 5);

  const renderWidget = (widgetId: AnalyticsWidgetId) => {
    const meta = ALL_WIDGETS.find((w) => w.id === widgetId)!;
    const idx = activeDashboard.widgets.indexOf(widgetId);

    return (
      <section
        key={widgetId}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
              {meta.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.subtitle}</p>
          </div>
          {customizeOpen && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveWidget(widgetId, -1)}
                aria-label={`Move ${meta.title} up`}
                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === activeDashboard.widgets.length - 1}
                onClick={() => moveWidget(widgetId, 1)}
                aria-label={`Move ${meta.title} down`}
                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {widgetId === 'pass-rate-trend' && (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={seriesData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" domain={[85, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} unit="%" />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }} />
                <Bar yAxisId="right" dataKey="totalRuns" name="Total Runs" fill="#cbd5e1" opacity={0.45} radius={[3, 3, 0, 0]} />
                <Line yAxisId="left" type="monotone" dataKey="playwright" name="Playwright (%)" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="left" type="monotone" dataKey="appium" name="Appium (%)" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}

        {widgetId === 'platform-duration' && (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PLATFORM_DURATION_DATA} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="target" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} unit="s" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }} />
                <Bar dataKey="avgSec" name="Avg Duration (s)" fill="#2563eb" radius={[3, 3, 0, 0]} />
                <Bar dataKey="p95Sec" name="P95 Duration (s)" fill="#94a3b8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {widgetId === 'defect-velocity' && (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={seriesData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }} />
                <Area type="monotone" dataKey="bugsOpened" name="Defects Opened" stroke="#dc2626" fill="#dc2626" fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="bugsResolved" name="Defects Resolved" stroke="#16a34a" fill="#16a34a" fillOpacity={0.14} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {widgetId === 'ci-throughput' && (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={seriesData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }} />
                <Bar dataKey="ciRuns" name="CI Pipeline Builds" fill="#1d4ed8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {widgetId === 'flaky-leaderboard' && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {flakySpecs.map((spec) => {
              const flakePct = Math.max(0, 100 - spec.passRate30d).toFixed(1);
              return (
                <div key={spec.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {spec.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                      {spec.engine} · Owner: {spec.owner}
                    </p>
                  </div>
                  <div className="text-right shrink-0 font-mono text-xs tabular-nums">
                    <span className={Number(flakePct) > 4 ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                      {flakePct}% fail/flake
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{spec.passRate30d.toFixed(1)}% pass</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {widgetId === 'coverage-matrix' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Suite</th>
                  <th className="py-2 px-2 text-right font-medium">Chrome</th>
                  <th className="py-2 px-2 text-right font-medium">WebKit</th>
                  <th className="py-2 px-2 text-right font-medium">Firefox</th>
                  <th className="py-2 px-2 text-right font-medium">iOS 18</th>
                  <th className="py-2 pl-2 text-right font-medium">Android 15</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {COVERAGE_MATRIX_DATA.map((row) => {
                  const cellColor = (val: number) =>
                    val >= 98
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : val >= 95
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-red-700 dark:text-red-400 font-semibold';
                  return (
                    <tr key={row.suite}>
                      <td className="py-2.5 pr-3 font-sans font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.suite}
                      </td>
                      <td className={`py-2.5 px-2 text-right ${cellColor(row.chromium)}`}>{row.chromium.toFixed(1)}%</td>
                      <td className={`py-2.5 px-2 text-right ${cellColor(row.webkit)}`}>{row.webkit.toFixed(1)}%</td>
                      <td className={`py-2.5 px-2 text-right ${cellColor(row.firefox)}`}>{row.firefox.toFixed(1)}%</td>
                      <td className={`py-2.5 px-2 text-right ${cellColor(row.ios18)}`}>{row.ios18.toFixed(1)}%</td>
                      <td className={`py-2.5 pl-2 text-right ${cellColor(row.android15)}`}>{row.android15.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Custom Quality Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Build tailored telemetry dashboards for engineering leadership, mobile release leads, and QA triage teams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {(['7D', '14D', '30D', '90D'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap ${
                  timeframe === tf
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCustomizeOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
              customizeOpen
                ? 'border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{customizeOpen ? 'Done Customizing' : 'Customize Widgets'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New View</span>
          </button>
        </div>
      </div>

      {/* Saved Dashboard Preset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {dashboards.map((dash) => {
            const isSelected = dash.id === activeDashboard?.id;
            return (
              <button
                key={dash.id}
                type="button"
                onClick={() => onSelectDashboard(dash.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {dash.name}
              </button>
            );
          })}
        </div>

        {activeDashboard && (
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Owner: {activeDashboard.owner} · {activeDashboard.updatedAt}
            </span>
            {dashboards.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteDashboard(activeDashboard.id)}
                aria-label="Delete custom view"
                className="text-slate-400 hover:text-red-600 dark:hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Dashboard Name
            </label>
            <input
              type="text"
              required
              value={newDashName}
              onChange={(e) => setNewDashName(e.target.value)}
              placeholder="e.g. Q4 Checkout SLA Board"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <input
              type="text"
              value={newDashDesc}
              onChange={(e) => setNewDashDesc(e.target.value)}
              placeholder="Metrics focus for this team view"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
            >
              Create Dashboard
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Widget Picker Panel */}
      {customizeOpen && activeDashboard && (
        <section className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Select Active Widgets for “{activeDashboard.name}”
            </p>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {activeDashboard.widgets.length} of {ALL_WIDGETS.length} enabled
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ALL_WIDGETS.map((w) => {
              const checked = activeDashboard.widgets.includes(w.id);
              return (
                <label
                  key={w.id}
                  className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleWidget(w.id)}
                    className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-blue-700"
                  />
                  <div>
                    <span className="block text-xs font-medium text-slate-900 dark:text-slate-100">
                      {w.title}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      {w.subtitle}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* Active Widgets Grid */}
      {activeDashboard && activeDashboard.widgets.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {activeDashboard.widgets.map((widgetId) => renderWidget(widgetId))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No widgets enabled on this dashboard.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Open widget customization to add pass rate trends, device latency charts, or coverage matrices.
          </p>
          <button
            type="button"
            onClick={() => setCustomizeOpen(true)}
            className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-medium"
          >
            Select Widgets
          </button>
        </div>
      )}
    </div>
  );
}
