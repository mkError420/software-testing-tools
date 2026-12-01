import { Check, Copy, Download, FileCode2, Play, Plus, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CIPipeline, EngineType, ReportSchedule, TestRun } from '../../types/suite';
import {
  downloadTextFile,
  exportRunsToCsv,
  exportRunsToHtmlReport,
  exportRunsToJson,
  exportRunsToJUnitXml,
  generatePipelineYaml,
} from '../../utils/exporters';
import { StatusText } from '../Common/StatusText';

interface CicdReportsViewProps {
  pipelines: CIPipeline[];
  schedules: ReportSchedule[];
  runs: TestRun[];
  onTogglePipeline: (id: string) => void;
  onTriggerPipeline: (pipeline: CIPipeline) => void;
  onToggleSchedule: (id: string) => void;
  onAddSchedule: (schedule: Omit<ReportSchedule, 'id' | 'lastSentAt'>) => void;
  onManualSendReport: (schedule: ReportSchedule) => void;
  onExportReport: (format: string) => void;
  isRunningLive: boolean;
}

export function CicdReportsView({
  pipelines,
  schedules,
  runs,
  onTogglePipeline,
  onTriggerPipeline,
  onToggleSchedule,
  onAddSchedule,
  onManualSendReport,
  onExportReport,
  isRunningLive,
}: CicdReportsViewProps) {
  const [yamlProvider, setYamlProvider] = useState<'GitHub Actions' | 'GitLab CI' | 'Jenkins' | 'CircleCI'>('GitHub Actions');
  const [yamlPlaywright, setYamlPlaywright] = useState(true);
  const [yamlAppium, setYamlAppium] = useState(true);
  const [yamlShards, setYamlShards] = useState(4);
  const [yamlNotify, setYamlNotify] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddSchedule, setShowAddSchedule] = useState(false);

  const [schedName, setSchedName] = useState('');
  const [schedCadence, setSchedCadence] = useState('Every Monday at 09:00 UTC');
  const [schedFormat, setSchedFormat] = useState<ReportSchedule['format']>('HTML Summary');
  const [schedRecipients, setSchedRecipients] = useState('');

  const generatedYaml = useMemo(() => {
    const engines: EngineType[] = [];
    if (yamlPlaywright) engines.push('playwright');
    if (yamlAppium) engines.push('appium');
    if (engines.length === 0) engines.push('playwright');
    return generatePipelineYaml(yamlProvider, engines, yamlShards, yamlNotify);
  }, [yamlProvider, yamlPlaywright, yamlAppium, yamlShards, yamlNotify]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedName.trim() || !schedRecipients.trim()) return;
    onAddSchedule({
      name: schedName.trim(),
      cadence: schedCadence.trim(),
      format: schedFormat,
      recipients: schedRecipients.trim(),
      enabled: true,
    });
    setSchedName('');
    setSchedRecipients('');
    setShowAddSchedule(false);
  };

  const yamlFilename =
    yamlProvider === 'GitHub Actions'
      ? 'veritas-ci.yml'
      : yamlProvider === 'GitLab CI'
      ? '.gitlab-ci.yml'
      : yamlProvider === 'Jenkins'
      ? 'Jenkinsfile'
      : 'config.yml';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
          CI/CD Pipelines & Automated Reporting
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Connect deployment pipelines, generate sharded YAML workflows, trigger webhook runs, and export compliance-ready QA reports.
        </p>
      </div>

      {/* Connected Pipelines Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              Connected DevOps Pipelines
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Webhook-driven Playwright & Appium gates synchronized with your repositories
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {pipelines.filter((p) => p.enabled).length} of {pipelines.length} active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3">Pipeline & Repository</th>
                <th className="py-3 px-3">Trigger & Branches</th>
                <th className="py-3 px-3">Matrix & Shards</th>
                <th className="py-3 px-3">Last Build</th>
                <th className="py-3 px-3">Webhook</th>
                <th className="py-3 pl-3 pr-5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {pipelines.map((pipe) => (
                <tr key={pipe.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 pl-5 pr-3">
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {pipe.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {pipe.provider} · <span className="font-mono">{pipe.repository}</span>
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-xs text-slate-800 dark:text-slate-200">{pipe.triggerEvent}</p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {pipe.branchPattern}
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-xs text-slate-800 dark:text-slate-200 capitalize">
                      {pipe.engines.join(' + ')}
                    </p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {pipe.parallelShards} shards · {pipe.avgDurationMin}m avg
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusText status={pipe.lastStatus} />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{pipe.lastRunAt}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleCopy(pipe.webhookUrl, pipe.id)}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400"
                    >
                      {copiedId === pipe.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onTogglePipeline(pipe.id)}
                        className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                      >
                        {pipe.enabled ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        disabled={isRunningLive || !pipe.enabled}
                        onClick={() => onTriggerPipeline(pipe)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline disabled:opacity-40 whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>Trigger Run</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-Column: YAML Generator + Automated Reporting */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Pipeline YAML Generator */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  Pipeline Config Generator
                </h2>
              </div>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-x-auto">
                {(['GitHub Actions', 'GitLab CI', 'Jenkins', 'CircleCI'] as const).map((prov) => (
                  <button
                    key={prov}
                    type="button"
                    onClick={() => setYamlProvider(prov)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      yamlProvider === prov
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {prov}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={yamlPlaywright}
                  onChange={(e) => setYamlPlaywright(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-blue-700"
                />
                <span>Playwright Web</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={yamlAppium}
                  onChange={(e) => setYamlAppium(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-blue-700"
                />
                <span>Appium Mobile</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={yamlNotify}
                  onChange={(e) => setYamlNotify(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-blue-700"
                />
                <span>Slack & Jira Sync</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <span>Shards:</span>
                <select
                  value={yamlShards}
                  onChange={(e) => setYamlShards(Number(e.target.value))}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
                >
                  {[2, 4, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <pre className="rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs leading-relaxed overflow-x-auto max-h-80">
              {generatedYaml}
            </pre>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{yamlFilename}</span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy(generatedYaml, 'yaml-snippet')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedId === 'yaml-snippet' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Config</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(generatedYaml, yamlFilename);
                  onExportReport(`${yamlProvider} Config (${yamlFilename})`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </section>

        {/* Automated Reporting & Instant Exports */}
        <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                On-Demand Artifact Exports
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Download live execution datasets from all {runs.length} recorded builds
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    exportRunsToHtmlReport(runs);
                    onExportReport('HTML Summary');
                  }}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">HTML Summary</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Executive printable</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    exportRunsToJUnitXml(runs);
                    onExportReport('JUnit XML');
                  }}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">JUnit XML</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">CI parser standard</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    exportRunsToCsv(runs);
                    onExportReport('CSV Metrics');
                  }}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">CSV Metrics</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">BI & spreadsheets</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    exportRunsToJson(runs);
                    onExportReport('JSON Payload');
                  }}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">JSON Payload</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Full trace schema</p>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  Automated Report Schedules
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddSchedule((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Schedule</span>
                </button>
              </div>

              {showAddSchedule && (
                <form
                  onSubmit={handleCreateSchedule}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2.5"
                >
                  <input
                    type="text"
                    required
                    value={schedName}
                    onChange={(e) => setSchedName(e.target.value)}
                    placeholder="Report name (e.g. Release Signoff Digest)"
                    className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={schedCadence}
                      onChange={(e) => setSchedCadence(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                    <select
                      value={schedFormat}
                      onChange={(e) => setSchedFormat(e.target.value as ReportSchedule['format'])}
                      className="px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    >
                      <option value="HTML Summary">HTML Summary</option>
                      <option value="JUnit XML">JUnit XML</option>
                      <option value="CSV Metrics">CSV Metrics</option>
                      <option value="JSON Payload">JSON Payload</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={schedRecipients}
                    onChange={(e) => setSchedRecipients(e.target.value)}
                    placeholder="Recipients (comma-separated emails)"
                    className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddSchedule(false)}
                      className="px-2.5 py-1.5 text-xs text-slate-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-blue-700 text-white text-xs font-medium"
                    >
                      Create Schedule
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {schedules.map((sched) => (
                  <div key={sched.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {sched.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {sched.cadence} · {sched.format}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        To: {sched.recipients} · Last sent {sched.lastSentAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onManualSendReport(sched)}
                        title="Send report now"
                        className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSchedule(sched.id)}
                        className={`text-xs font-medium ${
                          sched.enabled
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {sched.enabled ? 'Active' : 'Paused'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
