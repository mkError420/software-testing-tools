import { Bug, X } from 'lucide-react';
import { useState } from 'react';
import { EngineType, JiraConfig, JiraIssue, TestCaseResult, TestRun } from '../../types/suite';

interface CreateJiraModalProps {
  jiraConfig: JiraConfig;
  contextRun?: TestRun | null;
  contextCase?: TestCaseResult | null;
  onClose: () => void;
  onCreateIssue: (issue: Omit<JiraIssue, 'key' | 'createdAt'>) => void;
}

export function CreateJiraModal({
  jiraConfig,
  contextRun,
  contextCase,
  onClose,
  onCreateIssue,
}: CreateJiraModalProps) {
  const [summary, setSummary] = useState(
    contextCase
      ? `[${contextCase.engine === 'playwright' ? 'Playwright' : 'Appium'}/${contextCase.targetName}] ${contextCase.title}`
      : ''
  );
  const [engine, setEngine] = useState<EngineType>(contextCase?.engine || 'playwright');
  const [target, setTarget] = useState(contextCase?.targetName || 'Chromium Desktop');
  const [priority, setPriority] = useState<JiraIssue['priority']>(jiraConfig.defaultPriority);
  const [assignee, setAssignee] = useState('Elena Vance');
  const [description, setDescription] = useState(
    contextCase
      ? `Linked Run: ${contextRun?.buildNumber || 'Manual'} (${contextRun?.branch || 'main'})\nSpec: ${contextCase.specFile}\nError: ${contextCase.errorMessage || 'Test failure detected.'}`
      : ''
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    onCreateIssue({
      summary: summary.trim(),
      status: 'Open',
      priority,
      engine,
      target: target.trim() || 'Chromium Desktop',
      linkedRunId: contextRun?.id || 'manual',
      specTitle: contextCase?.title || summary.trim(),
      assignee: assignee.trim() || 'Unassigned',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[1px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="jira-modal-title"
        className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xl"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bug className="w-4 h-4 text-red-600 dark:text-red-400" aria-hidden="true" />
            <h2 id="jira-modal-title" className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              Create Jira Defect ({jiraConfig.projectKey})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Jira modal"
            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Issue Summary
            </label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise bug headline"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Engine
              </label>
              <select
                value={engine}
                onChange={(e) => setEngine(e.target.value as EngineType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="playwright">Playwright</option>
                <option value="appium">Appium</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as JiraIssue['priority'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Highest">Highest</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Assignee
              </label>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Elena Vance">Elena Vance</option>
                <option value="David Okafor">David Okafor</option>
                <option value="Marcus Chen">Marcus Chen</option>
                <option value="Sofia Morales">Sofia Morales</option>
                <option value="Priya Nair">Priya Nair</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Target Device / Browser
            </label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Diagnostic Trace & Reproduction Context
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            {jiraConfig.attachTraceAndScreenshot && (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Playwright trace zip and Appium failure screenshot will be attached automatically.
              </p>
            )}
          </div>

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
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
            >
              Create Issue in Jira
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
