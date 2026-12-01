import { Bug, Hash, Plus, Send, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { JiraConfig, JiraIssue, SlackDispatch, SlackRule } from '../../types/suite';
import { StatusText } from '../Common/StatusText';

interface NotificationsViewProps {
  slackRules: SlackRule[];
  slackDispatches: SlackDispatch[];
  jiraConfig: JiraConfig;
  jiraIssues: JiraIssue[];
  onToggleSlackRule: (id: string) => void;
  onAddSlackRule: (rule: Omit<SlackRule, 'id'>) => void;
  onSendTestSlackAlert: (channel: string) => void;
  onUpdateJiraConfig: (config: JiraConfig) => void;
  onUpdateJiraIssueStatus: (key: string, status: JiraIssue['status']) => void;
  onOpenNewJiraModal: () => void;
}

export function NotificationsView({
  slackRules,
  slackDispatches,
  jiraConfig,
  jiraIssues,
  onToggleSlackRule,
  onAddSlackRule,
  onSendTestSlackAlert,
  onUpdateJiraConfig,
  onUpdateJiraIssueStatus,
  onOpenNewJiraModal,
}: NotificationsViewProps) {
  const [activeTab, setActiveTab] = useState<'slack' | 'jira'>('slack');
  const [testChannel, setTestChannel] = useState(slackRules[0]?.channel || '#qa-alerts');
  const [showAddRule, setShowAddRule] = useState(false);
  const [newChannel, setNewChannel] = useState('#release-ops');
  const [newEvent, setNewEvent] = useState('Any critical Playwright or Appium suite fails');
  const [newScope, setNewScope] = useState<SlackRule['engineScope']>('All');

  const [jiraForm, setJiraForm] = useState<JiraConfig>(jiraConfig);
  const [jiraSaved, setJiraSaved] = useState(false);

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannel.trim() || !newEvent.trim()) return;
    onAddSlackRule({
      channel: newChannel.startsWith('#') ? newChannel.trim() : `#${newChannel.trim()}`,
      event: newEvent.trim(),
      engineScope: newScope,
      minSeverity: 'Failures Only',
      enabled: true,
    });
    setShowAddRule(false);
  };

  const handleSaveJiraConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateJiraConfig(jiraForm);
    setJiraSaved(true);
    setTimeout(() => setJiraSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Slack Alerts & Jira Issue Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Route real-time failure alerts to Slack channels and automate Jira bug creation with linked Playwright and Appium diagnostics.
          </p>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('slack')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'slack'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Slack Notifications ({slackRules.filter((r) => r.enabled).length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('jira')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'jira'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Jira Defect Tracker ({jiraIssues.filter((i) => i.status !== 'Resolved').length} Open)
          </button>
        </div>
      </div>

      {activeTab === 'slack' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Slack Rules Column */}
          <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  Channel Routing Rules
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure webhook triggers per Slack channel and test engine
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddRule((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Channel Rule</span>
              </button>
            </div>

            {showAddRule && (
              <form
                onSubmit={handleCreateRule}
                className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Slack Channel
                  </label>
                  <input
                    type="text"
                    required
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value)}
                    className="w-full px-3 py-1.5 font-mono text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Engine Scope
                  </label>
                  <select
                    value={newScope}
                    onChange={(e) => setNewScope(e.target.value as SlackRule['engineScope'])}
                    className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="All">All Engines</option>
                    <option value="Playwright">Playwright Web</option>
                    <option value="Appium">Appium Mobile</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Trigger Condition
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newEvent}
                      onChange={(e) => setNewEvent(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium whitespace-nowrap"
                    >
                      Save Rule
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {slackRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {rule.channel.replace(/^#/, '')}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {rule.engineScope} · {rule.minSeverity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{rule.event}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSlackRule(rule.id)}
                    className={`text-xs font-medium self-start sm:self-center whitespace-nowrap ${
                      rule.enabled
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {rule.enabled ? 'Enabled' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span>Test dispatch to:</span>
                <select
                  value={testChannel}
                  onChange={(e) => setTestChannel(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
                >
                  {slackRules.map((r) => (
                    <option key={r.id} value={r.channel}>
                      {r.channel}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => onSendTestSlackAlert(testChannel)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send Test Notification</span>
              </button>
            </div>
          </section>

          {/* Live Slack Dispatch History */}
          <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                Recent Slack Dispatches
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live webhook delivery feed formatted for engineering channels
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {slackDispatches.map((msg) => (
                <article key={msg.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {msg.channel}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusText status={msg.status} />
                    <span className="text-xs text-slate-400">·</span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {msg.branch}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100 pt-0.5">
                    {msg.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {msg.summary}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Jira Defects Table */}
          <section className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  Linked Jira Defects
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Automatically created from failed Playwright and Appium executions
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNewJiraModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                <Bug className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Create Jira Issue</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[660px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-3 pl-5 pr-3">Issue Key & Summary</th>
                    <th className="py-3 px-3">Platform</th>
                    <th className="py-3 px-3">Assignee</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 pl-3 pr-5 text-right">Workflow State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {jiraIssues.map((issue) => (
                    <tr key={issue.key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 pl-5 pr-3 max-w-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                            {issue.key}
                          </span>
                          <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                            {issue.summary}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          Run {issue.linkedRunId} · Opened {issue.createdAt}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-xs">
                        <span className="capitalize text-slate-800 dark:text-slate-200">{issue.engine}</span>
                        <span className="text-slate-400"> · </span>
                        <span className="text-slate-500 dark:text-slate-400">{issue.target}</span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {issue.assignee}
                      </td>
                      <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {issue.priority}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <select
                          aria-label={`Update status for ${issue.key}`}
                          value={issue.status}
                          onChange={(e) =>
                            onUpdateJiraIssueStatus(issue.key, e.target.value as JiraIssue['status'])
                          }
                          className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Jira Sync Configuration */}
          <section className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Settings2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                Jira Integration Policy
              </h2>
            </div>

            <form onSubmit={handleSaveJiraConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Jira Cloud Workspace URL
                </label>
                <input
                  type="url"
                  value={jiraForm.workspaceUrl}
                  onChange={(e) => setJiraForm({ ...jiraForm, workspaceUrl: e.target.value })}
                  className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Project Key
                  </label>
                  <input
                    type="text"
                    value={jiraForm.projectKey}
                    onChange={(e) => setJiraForm({ ...jiraForm, projectKey: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Default Priority
                  </label>
                  <select
                    value={jiraForm.defaultPriority}
                    onChange={(e) =>
                      setJiraForm({ ...jiraForm, defaultPriority: e.target.value as JiraConfig['defaultPriority'] })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Highest">Highest</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jiraForm.autoCreateOnFailure}
                    onChange={(e) => setJiraForm({ ...jiraForm, autoCreateOnFailure: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-blue-700"
                  />
                  <span>Automatically open a Jira ticket when a critical release build fails</span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jiraForm.attachTraceAndScreenshot}
                    onChange={(e) =>
                      setJiraForm({ ...jiraForm, attachTraceAndScreenshot: e.target.checked })
                    }
                    className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-blue-700"
                  />
                  <span>Attach Playwright trace archive & Appium device screenshot automatically</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-emerald-700 dark:text-emerald-400">
                  {jiraSaved ? 'Policy saved & logged' : ''}
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
                >
                  Save Policy
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
