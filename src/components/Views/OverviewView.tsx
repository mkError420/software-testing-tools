import {
  ArrowRight,
  BookOpen,
  Bug,
  ChevronDown,
  ChevronRight,
  Download,
  Globe,
  Play,
  RotateCcw,
  Search,
  Smartphone,
  Square,
  Terminal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ANALYTICS_SERIES } from '../../data/initialData';
import {
  ActiveExecutionState,
  EngineType,
  JiraIssue,
  NavSection,
  TestCaseResult,
  TestRun,
} from '../../types/suite';
import { exportRunsToJUnitXml } from '../../utils/exporters';
import { StatusText } from '../Common/StatusText';

interface OverviewViewProps {
  runs: TestRun[];
  activeExecution: ActiveExecutionState | null;
  jiraIssues: JiraIssue[];
  onStopExecution: () => void;
  onRerunSuite: (run: TestRun) => void;
  onFileJiraBug: (run: TestRun, testCase: TestCaseResult) => void;
  onNavigate: (section: NavSection) => void;
  onOpenRunModal: () => void;
  onExportSuccess: (format: string) => void;
}

export function OverviewView({
  runs,
  activeExecution,
  jiraIssues,
  onStopExecution,
  onRerunSuite,
  onFileJiraBug,
  onNavigate,
  onOpenRunModal,
  onExportSuccess,
}: OverviewViewProps) {
  const [showGuide, setShowGuide] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [engineFilter, setEngineFilter] = useState<'all' | EngineType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'failed' | 'flaky'>('all');
  const [expandedRunId, setExpandedRunId] = useState<string | null>(runs[0]?.id ?? null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(runs[0]?.cases[0]?.id ?? null);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const metrics = useMemo(() => {
    const totalSpecs = runs.reduce((acc, r) => acc + r.totalTests, 0);
    const passedSpecs = runs.reduce((acc, r) => acc + r.passedTests, 0);
    const flakySpecs = runs.reduce((acc, r) => acc + r.flakyTests, 0);
    const avgDuration = runs.length
      ? Math.round(runs.reduce((acc, r) => acc + r.durationSec, 0) / runs.length)
      : 0;
    const passRate = totalSpecs > 0 ? ((passedSpecs / totalSpecs) * 100).toFixed(1) : '0.0';
    const flakyRate = totalSpecs > 0 ? ((flakySpecs / totalSpecs) * 100).toFixed(1) : '0.0';
    const openDefects = jiraIssues.filter((i) => i.status !== 'Resolved').length;
    return { totalSpecs, passRate, flakyRate, avgDuration, openDefects };
  }, [runs, jiraIssues]);

  const engineStats = useMemo(() => {
    const pwRuns = runs.filter((r) => r.engines.includes('playwright'));
    const apRuns = runs.filter((r) => r.engines.includes('appium'));
    const calcPass = (list: TestRun[]) => {
      const tot = list.reduce((a, r) => a + r.totalTests, 0);
      const pas = list.reduce((a, r) => a + r.passedTests, 0);
      return tot ? ((pas / tot) * 100).toFixed(1) : '0.0';
    };
    return [
      {
        name: 'Playwright Web',
        subtitle: 'Chromium · WebKit · Firefox',
        runs: pwRuns.length,
        passRate: calcPass(pwRuns),
        avgSec: pwRuns.length
          ? Math.round(pwRuns.reduce((a, r) => a + r.durationSec, 0) / pwRuns.length)
          : 0,
        icon: Globe,
      },
      {
        name: 'Appium Native Mobile',
        subtitle: 'iOS XCUITest · Android UiAutomator2',
        runs: apRuns.length,
        passRate: calcPass(apRuns),
        avgSec: apRuns.length
          ? Math.round(apRuns.reduce((a, r) => a + r.durationSec, 0) / apRuns.length)
          : 0,
        icon: Smartphone,
      },
    ];
  }, [runs]);

  const filteredRuns = useMemo(() => {
    return runs.filter((run) => {
      const matchesEngine = engineFilter === 'all' || run.engines.includes(engineFilter);
      const matchesStatus = statusFilter === 'all' || run.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        run.suiteName.toLowerCase().includes(q) ||
        run.buildNumber.toLowerCase().includes(q) ||
        run.branch.toLowerCase().includes(q) ||
        run.triggerSource.toLowerCase().includes(q);
      return matchesEngine && matchesStatus && matchesQuery;
    });
  }, [runs, engineFilter, statusFilter, searchQuery]);

  const trendData = ANALYTICS_SERIES['7D'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Cross-Platform Test Operations
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time Playwright web and Appium native device execution telemetry, failure traces, and release readiness.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <span>{showGuide ? 'Hide Guide' : 'Usage Guide'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportRunsToJUnitXml(runs);
              onExportSuccess('JUnit XML');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export JUnit XML</span>
          </button>
        </div>
      </div>

      {/* Interactive Quick-Start Usage Guideline */}
      {showGuide && (
        <section
          aria-label="How to Use Veritas Suite"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                Quick-Start Guideline
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Follow this six-step workflow to run cross-platform Playwright and Appium tests, wire CI/CD alerts, and track quality compliance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="self-start sm:self-auto text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
            >
              Collapse
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-slate-200 dark:bg-slate-800">
            <div className="bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  01. Select Browsers & Devices
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Enable Playwright browsers (Chromium, WebKit, Firefox) and Appium native devices (iOS/Android), or edit JSON W3C capabilities and register new test specs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('suites')}
                className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                <span>Open Suites & Devices</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  02. Launch a Live Test Run
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Choose a Git branch, environment, and target matrix to stream real-time Playwright and Appium execution logs, pass/fail counters, and progress directly on this dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenRunModal}
                disabled={Boolean(activeExecution)}
                className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline disabled:opacity-50 whitespace-nowrap"
              >
                <span>{activeExecution ? 'Suite Running…' : 'Launch Run Suite'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  03. Inspect Traces & File Bugs
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Expand any build below to inspect failing assertions, step-by-step command timelines, captured web/mobile screenshots, and file pre-filled Jira bugs in one click.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (runs[0]) {
                    setExpandedRunId(runs[0].id);
                    if (runs[0].cases[0]) setSelectedCaseId(runs[0].cases[0].id);
                  }
                  document.getElementById('recent-runs-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                <span>Inspect Latest Build</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  04. Connect CI/CD & Reports
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Generate sharded YAML configs for GitHub Actions, GitLab CI, Jenkins, or CircleCI, trigger pipeline runs, schedule digests, or download HTML, JUnit XML, CSV, and JSON reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('cicd')}
                className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                <span>Configure CI/CD & Reports</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  05. Route Slack & Jira Alerts
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Define channel rules for failure or flakiness alerts, dispatch live Slack test messages, set auto-bug creation policies, and track Jira defect statuses from Open to Resolved.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('integrations')}
                className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                <span>Open Slack & Jira Hub</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  06. Customize Analytics & Audit
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Build custom team dashboards by toggling and reordering metric widgets, then review or export immutable SOC2/ISO-27001 audit logs capturing every workspace action.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  <span>Analytics</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('audit')}
                  className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  <span>Audit Logs</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeExecution && (
        <section
          aria-label="Live Test Execution Stream"
          className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-white dark:bg-slate-900 p-5 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <StatusText status="running" />
                <span aria-hidden="true">·</span>
                <span className="font-mono">{activeExecution.runId}</span>
                <span aria-hidden="true">·</span>
                <span>Branch {activeExecution.branch}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{activeExecution.engines.join(' & ')}</span>
              </div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                {activeExecution.suiteName}
              </h2>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {activeExecution.passed} passed
                </span>
                {' · '}
                <span className="text-red-700 dark:text-red-400 font-semibold">
                  {activeExecution.failed} failed
                </span>
                {' · '}
                <span>
                  {activeExecution.completedSteps}/{activeExecution.totalSteps} specs
                </span>
              </div>
              <button
                type="button"
                onClick={onStopExecution}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap"
              >
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Cancel Run</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span className="truncate">
                Executing <span className="font-mono text-slate-900 dark:text-slate-200">{activeExecution.currentSpec}</span> on {activeExecution.currentTarget}
              </span>
              <span className="font-mono tabular-nums shrink-0 ml-2">
                {Math.round((activeExecution.completedSteps / Math.max(1, activeExecution.totalSteps)) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-transform duration-200 origin-left"
                style={{
                  transform: `scaleX(${activeExecution.completedSteps / Math.max(1, activeExecution.totalSteps)})`,
                }}
              />
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 text-slate-200 p-3.5 font-mono text-xs max-h-36 overflow-y-auto space-y-1">
            {activeExecution.logs.map((entry, idx) => (
              <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <span className="text-slate-500 tabular-nums shrink-0">{entry.time}</span>
                <span className="text-blue-400 shrink-0 w-20 uppercase text-[11px]">{entry.engine}</span>
                <span
                  className={
                    entry.level === 'pass'
                      ? 'text-emerald-400'
                      : entry.level === 'fail'
                      ? 'text-red-400'
                      : entry.level === 'warn'
                      ? 'text-amber-300'
                      : 'text-slate-300'
                  }
                >
                  {entry.message}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4-Column KPI Strip */}
      <section aria-label="Key Quality Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Pass Rate</p>
          <p className="mt-2 text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.passRate}%
          </p>
          <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
            +1.4% vs prior 7 days
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Executed Test Specs</p>
          <p className="mt-2 text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.totalSpecs.toLocaleString()}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Across {runs.length} recent builds · {metrics.flakyRate}% flaky
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Mean Suite Duration</p>
          <p className="mt-2 text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.avgDuration}s
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Parallelized across 6 CI shards
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Open Jira Defects</p>
          <p className="mt-2 text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.openDefects}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Auto-linked with traces & screenshots
          </p>
        </div>
      </section>

      {/* Primary Visualization Row */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                7-Day Pass Rate by Automation Engine
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comparing Playwright Web matrix against Appium iOS & Android device lab
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" aria-hidden="true" />
                Playwright Web
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
                Appium Mobile
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="pwFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="apFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[88, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="playwright"
                  name="Playwright Web (%)"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#pwFill)"
                />
                <Area
                  type="monotone"
                  dataKey="appium"
                  name="Appium Mobile (%)"
                  stroke="#16a34a"
                  strokeWidth={2}
                  fill="url(#apFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              Engine Performance Summary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Aggregated stability across active test runners
            </p>

            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
              {engineStats.map((eng) => {
                const Icon = eng.icon;
                return (
                  <div key={eng.name} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{eng.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{eng.subtitle}</p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {eng.passRate}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${Math.min(100, Number(eng.passRate))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{eng.runs} recent runs</span>
                      <span>Avg {eng.avgSec}s duration</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Device Lab Capacity</span>
            <span className="font-mono text-slate-900 dark:text-slate-200 tabular-nums">5 of 7 targets active</span>
          </div>
        </div>
      </section>

      {/* High-Density Test Runs Table & Expandable Diagnostics */}
      <section
        id="recent-runs-section"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden scroll-mt-20"
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              Recent Cross-Platform Test Runs
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Expand any build to inspect Playwright & Appium step logs, screenshots, or file Jira bugs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search suite, branch, build..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {(['all', 'playwright', 'appium'] as const).map((eng) => (
                <button
                  key={eng}
                  type="button"
                  onClick={() => setEngineFilter(eng)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    engineFilter === eng
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {eng === 'all' ? 'All Engines' : eng === 'playwright' ? 'Playwright' : 'Appium'}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {(['all', 'passed', 'failed', 'flaky'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors capitalize whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3 w-10" aria-label="Expand" />
                <th className="py-3 px-3">Build & Suite</th>
                <th className="py-3 px-3">Engines & Branch</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Pass / Fail</th>
                <th className="py-3 px-3 text-right">Duration</th>
                <th className="py-3 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredRuns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No test runs match the active filters. Adjust your search or trigger a new suite run.
                  </td>
                </tr>
              ) : (
                filteredRuns.map((run) => {
                  const isExpanded = expandedRunId === run.id;
                  const activeCase =
                    run.cases.find((c) => c.id === selectedCaseId) || run.cases[0] || null;

                  return (
                    <tr key={run.id} className="group">
                      <td colSpan={7} className="p-0">
                        <div
                          onClick={() => {
                            setExpandedRunId(isExpanded ? null : run.id);
                            if (!isExpanded && run.cases[0]) {
                              setSelectedCaseId(run.cases[0].id);
                            }
                          }}
                          className="grid grid-cols-[40px_2fr_1.3fr_0.85fr_0.9fr_0.7fr_110px] items-center hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                        >
                          <div className="py-3.5 pl-5 pr-2 text-slate-400">
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </div>

                          <div className="py-3.5 px-3 min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                                {run.buildNumber}
                              </span>
                              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                                {run.suiteName}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {run.triggerSource} · {run.environment} · {run.startedAt}
                            </p>
                          </div>

                          <div className="py-3.5 px-3 min-w-0">
                            <p className="text-xs font-medium text-slate-800 dark:text-slate-200 capitalize truncate">
                              {run.engines.join(' · ')}
                            </p>
                            <p className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {run.branch} ({run.commitSha})
                            </p>
                          </div>

                          <div className="py-3.5 px-3">
                            <StatusText status={run.status} />
                          </div>

                          <div className="py-3.5 px-3 text-right font-mono text-xs tabular-nums">
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {run.passedTests}
                            </span>
                            <span className="text-slate-400"> / </span>
                            <span className={run.failedTests > 0 ? 'text-red-700 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}>
                              {run.failedTests}
                            </span>
                            {run.flakyTests > 0 && (
                              <span className="text-amber-600 dark:text-amber-400 ml-1">
                                ({run.flakyTests} flaky)
                              </span>
                            )}
                          </div>

                          <div className="py-3.5 px-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                            {run.durationSec}s
                          </div>

                          <div
                            className="py-3.5 pl-3 pr-5 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => onRerunSuite(run)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Re-run</span>
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-5">
                            {run.cases.length === 0 ? (
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                <span>All {run.totalTests} specifications passed with zero warnings.</span>
                                <button
                                  type="button"
                                  onClick={() => onRerunSuite(run)}
                                  className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-medium hover:underline"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                  Re-run full suite
                                </button>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                                {/* Left Spec List */}
                                <div className="lg:col-span-5 space-y-2">
                                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                                    Executed Specifications ({run.cases.length} sampled)
                                  </p>
                                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
                                    {run.cases.map((tc) => {
                                      const isSelected = activeCase?.id === tc.id;
                                      return (
                                        <button
                                          key={tc.id}
                                          type="button"
                                          onClick={() => setSelectedCaseId(tc.id)}
                                          className={`w-full text-left p-3 transition-colors ${
                                            isSelected
                                              ? 'bg-blue-50/70 dark:bg-blue-950/40'
                                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                          }`}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <StatusText status={tc.status} />
                                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                              {(tc.durationMs / 1000).toFixed(1)}s
                                            </span>
                                          </div>
                                          <p className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
                                            {tc.title}
                                          </p>
                                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            <span className="capitalize">{tc.engine}</span> · {tc.targetName}
                                            {tc.jiraKey ? ` · Jira ${tc.jiraKey}` : ''}
                                          </p>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Right Diagnostic Trace Inspector */}
                                {activeCase && (
                                  <div className="lg:col-span-7 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-4 space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                          <StatusText status={activeCase.status} />
                                          <span>·</span>
                                          <span className="font-mono truncate">{activeCase.specFile}</span>
                                        </div>
                                        <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                          {activeCase.title}
                                        </h3>
                                      </div>

                                      {activeCase.status !== 'passed' && (
                                        <button
                                          type="button"
                                          onClick={() => onFileJiraBug(run, activeCase)}
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                                        >
                                          <Bug className="w-3.5 h-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
                                          <span>{activeCase.jiraKey ? `View / Clone ${activeCase.jiraKey}` : 'File Jira Bug'}</span>
                                        </button>
                                      )}
                                    </div>

                                    {activeCase.errorMessage && (
                                      <div className="rounded-lg bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 space-y-2">
                                        <p className="text-xs font-semibold text-red-800 dark:text-red-300">
                                          Failure Assertion
                                        </p>
                                        <p className="font-mono text-xs text-red-900 dark:text-red-200 leading-relaxed break-words">
                                          {activeCase.errorMessage}
                                        </p>
                                        {activeCase.stackTrace && (
                                          <pre className="pt-2 border-t border-red-200/70 dark:border-red-900/40 font-mono text-[11px] text-red-800/90 dark:text-red-300/90 overflow-x-auto whitespace-pre-wrap">
                                            {activeCase.stackTrace}
                                          </pre>
                                        )}
                                      </div>
                                    )}

                                    {/* Step Timeline */}
                                    <div className="space-y-2">
                                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                                        <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Command Trace Timeline</span>
                                      </div>
                                      <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                                        {activeCase.steps.map((step) => (
                                          <div
                                            key={step.id}
                                            className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-slate-50/40 dark:bg-slate-950/30"
                                          >
                                            <div className="flex items-center gap-2 min-w-0">
                                              <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                                                {step.timestamp}
                                              </span>
                                              <code className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate">
                                                {step.command}
                                              </code>
                                            </div>
                                            <div className="flex items-center gap-3 shrink-0">
                                              <StatusText status={step.status} />
                                              <span className="font-mono text-[11px] text-slate-500 tabular-nums w-14 text-right">
                                                {step.durationMs}ms
                                              </span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Captured Trace Screenshot */}
                                    {activeCase.screenshotUrl && (
                                      <div className="space-y-2">
                                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                          Captured Failure Artifact ({activeCase.targetName})
                                        </p>
                                        {!imgFailed[activeCase.id] ? (
                                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-950 flex justify-center">
                                            <img
                                              src={activeCase.screenshotUrl}
                                              alt={`Failure capture for ${activeCase.title} on ${activeCase.targetName}`}
                                              referrerPolicy="no-referrer"
                                              onError={() =>
                                                setImgFailed((prev) => ({ ...prev, [activeCase.id]: true }))
                                              }
                                              className={
                                                activeCase.engine === 'appium'
                                                  ? 'max-h-72 object-contain'
                                                  : 'w-full max-h-64 object-cover object-top'
                                              }
                                            />
                                          </div>
                                        ) : (
                                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-6 text-center text-xs text-slate-500">
                                            Artifact snapshot unavailable for {activeCase.targetName}.
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
