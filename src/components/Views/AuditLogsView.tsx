import { ChevronDown, ChevronRight, Download, Search, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuditCategory, AuditLogEntry } from '../../types/suite';
import { exportAuditLogsToCsv, exportAuditLogsToJson } from '../../utils/exporters';

interface AuditLogsViewProps {
  logs: AuditLogEntry[];
  onExportAudit: (format: string) => void;
}

const CATEGORIES: ('All' | AuditCategory)[] = [
  'All',
  'Execution',
  'CI/CD',
  'Integrations',
  'Configuration',
  'Reports',
];

export function AuditLogsView({ logs, onExportAudit }: AuditLogsViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | AuditCategory>('All');
  const [severity, setSeverity] = useState<'All' | 'Info' | 'Warning' | 'Critical'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(logs[0]?.id ?? null);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((entry) => {
      const matchCat = category === 'All' || entry.category === category;
      const matchSev = severity === 'All' || entry.severity === severity;
      const matchQ =
        !q ||
        entry.actor.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.resource.toLowerCase().includes(q) ||
        entry.complianceRef.toLowerCase().includes(q) ||
        entry.ipAddress.toLowerCase().includes(q);
      return matchCat && matchSev && matchQ;
    });
  }, [logs, category, severity, search]);

  const severityColor = (sev: AuditLogEntry['severity']) => {
    if (sev === 'Critical') return 'text-red-700 dark:text-red-400 font-semibold';
    if (sev === 'Warning') return 'text-amber-700 dark:text-amber-400 font-medium';
    return 'text-slate-600 dark:text-slate-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Compliance Audit Logs
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Immutable, timestamped trail of test executions, CI/CD triggers, integration alerts, and configuration changes.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              exportAuditLogsToCsv(filteredLogs);
              onExportAudit('Audit CSV');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportAuditLogsToJson(filteredLogs);
              onExportAudit('Audit JSON');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Compliance Assurance Summary Strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="font-medium">Immutable Append-Only Ledger</span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span className="text-slate-600 dark:text-slate-400">SOC2 Type II & ISO-27001 Mapped</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span>{logs.length} total records</span>
          <span>·</span>
          <span>365-day retention policy</span>
        </div>
      </div>

      {/* Audit Trail Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, action, resource, IP, or SOC2 ref..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-x-auto max-w-full">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as typeof severity)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Severities</option>
              <option value="Info">Info</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-2 w-10" aria-label="Expand payload" />
                <th className="py-3 px-3">Timestamp (UTC)</th>
                <th className="py-3 px-3">Actor & Role</th>
                <th className="py-3 px-3">Action & Resource</th>
                <th className="py-3 px-3">Category / Severity</th>
                <th className="py-3 pl-3 pr-5 text-right">Control Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No audit records match your current search criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => {
                  const isOpen = expandedId === entry.id;
                  return (
                    <tr key={entry.id}>
                      <td colSpan={6} className="p-0">
                        <div
                          onClick={() => setExpandedId(isOpen ? null : entry.id)}
                          className="grid grid-cols-[40px_150px_1.1fr_2fr_1fr_130px] items-center hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                        >
                          <div className="py-3.5 pl-5 pr-2 text-slate-400">
                            {isOpen ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </div>
                          <div className="py-3.5 px-3 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                            {entry.timestamp}
                          </div>
                          <div className="py-3.5 px-3 min-w-0">
                            <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              {entry.actor}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {entry.role} · <span className="font-mono">{entry.ipAddress}</span>
                            </p>
                          </div>
                          <div className="py-3.5 px-3 min-w-0">
                            <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              {entry.action}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {entry.resource}
                            </p>
                          </div>
                          <div className="py-3.5 px-3 text-xs">
                            <span className="text-slate-700 dark:text-slate-300">{entry.category}</span>
                            <span className="text-slate-400"> · </span>
                            <span className={severityColor(entry.severity)}>{entry.severity}</span>
                          </div>
                          <div className="py-3.5 pl-3 pr-5 text-right font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {entry.complianceRef}
                          </div>
                        </div>

                        {isOpen && (
                          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-6 py-4 space-y-2">
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span>Event ID: <span className="font-mono text-slate-800 dark:text-slate-200">{entry.id}</span></span>
                              <span>Source IP: <span className="font-mono text-slate-800 dark:text-slate-200">{entry.ipAddress}</span></span>
                            </div>
                            <pre className="rounded-lg bg-slate-950 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
                              {JSON.stringify(entry.payload, null, 2)}
                            </pre>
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
