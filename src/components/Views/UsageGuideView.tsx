import { ArrowRight, Play } from 'lucide-react';
import { NavSection } from '../../types/suite';
import { WalkthroughVideoPlayer } from '../Guide/WalkthroughVideoPlayer';

interface UsageGuideViewProps {
  onNavigate: (section: NavSection) => void;
  onOpenRunModal: () => void;
  isRunningLive: boolean;
}

const GUIDE_STEPS: {
  step: string;
  title: string;
  summary: string;
  details: string[];
  actionLabel: string;
  target: NavSection | 'run-modal';
}[] = [
  {
    step: '01',
    title: 'Configure Playwright Browsers & Appium Devices',
    summary: 'Prepare your cross-platform execution matrix for web and native mobile testing.',
    details: [
      'Open Suites & Devices in the left sidebar.',
      'Toggle Chromium, WebKit, Firefox, iPhone 16 Pro, or Pixel 9 Pro into your active matrix.',
      'Click Capabilities on any target to edit Playwright context options or Appium W3C JSON capabilities.',
      'Use Register Spec to add new automated test specifications and run individual specs on demand.',
    ],
    actionLabel: 'Open Suites & Devices',
    target: 'suites',
  },
  {
    step: '02',
    title: 'Run a Live Cross-Platform Test Suite',
    summary: 'Execute Playwright and Appium tests with real-time streaming progress and logs.',
    details: [
      'Click the blue Run Suite button in the top-right bar from any page.',
      'Pick a Git branch, target environment (Staging, QA-Mirror, or Production), and selected targets.',
      'Watch real-time step logs, pass/fail counters, and the progress bar stream live in Live Overview.',
      'Cancel an active execution anytime or click Re-run on any completed build.',
    ],
    actionLabel: 'Launch Run Suite',
    target: 'run-modal',
  },
  {
    step: '03',
    title: 'Inspect Failure Traces & File Jira Defects',
    summary: 'Diagnose failed assertions with step timelines and captured web or mobile screenshots.',
    details: [
      'In Live Overview, click any row in the Recent Cross-Platform Test Runs table to expand it.',
      'Select a failing or flaky specification on the left to inspect its error stack trace and command timeline.',
      'Review captured Playwright browser viewports or Appium native device screenshots.',
      'Click File Jira Bug to open a pre-filled defect form with trace context and link it directly to the build.',
    ],
    actionLabel: 'Go to Live Overview',
    target: 'overview',
  },
  {
    step: '04',
    title: 'Integrate CI/CD Pipelines & Export Reports',
    summary: 'Automate testing inside your deployment workflows and share compliance-ready reports.',
    details: [
      'Open CI/CD & Reports to manage GitHub Actions, GitLab CI, Jenkins, and CircleCI pipelines.',
      'Use the Pipeline Config Generator to customize shards and engines, then copy or download the YAML file.',
      'Click Trigger Run to simulate a webhook-driven CI execution right from the dashboard.',
      'Export live test data instantly as HTML Summary, JUnit XML, CSV Metrics, or JSON Payload, or configure scheduled digests.',
    ],
    actionLabel: 'Open CI/CD & Reports',
    target: 'cicd',
  },
  {
    step: '05',
    title: 'Automate Slack Alerts & Jira Workflows',
    summary: 'Keep engineering teams alerted in real time and track defects to resolution.',
    details: [
      'Open Slack & Jira to manage channel routing rules (#qa-alerts, #mobile-releases, #web-platform-ci).',
      'Click Send Test Notification to dispatch a formatted test alert into the live Slack delivery feed.',
      'Switch to Jira Defect Tracker to update issue statuses (Open, In Progress, Resolved) or tune auto-filing policies.',
    ],
    actionLabel: 'Open Slack & Jira',
    target: 'integrations',
  },
  {
    step: '06',
    title: 'Build Custom Analytics & Export Audit Logs',
    summary: 'Tailor executive quality dashboards and maintain SOC2 / ISO-27001 compliance trails.',
    details: [
      'Open Custom Analytics to switch saved dashboard presets, change timeframes (7D–90D), or create a new view.',
      'Click Customize Widgets to add, remove, or reorder pass rate trends, device latency charts, flaky leaderboards, and OS coverage matrices.',
      'Open Audit Logs to search every workspace action, expand JSON event payloads, and export CSV or JSON compliance bundles.',
    ],
    actionLabel: 'Open Custom Analytics',
    target: 'analytics',
  },
];

export function UsageGuideView({
  onNavigate,
  onOpenRunModal,
  isRunningLive,
}: UsageGuideViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
            How to Use Veritas Suite
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Watch the full guided walkthrough or follow the six-step reference below for Playwright web and Appium mobile automation.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRunModal}
          disabled={isRunningLive}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span>{isRunningLive ? 'Suite Running…' : 'Try a Live Run'}</span>
        </button>
      </div>

      <WalkthroughVideoPlayer
        onNavigate={onNavigate}
        onOpenRunModal={onOpenRunModal}
        isRunningLive={isRunningLive}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {GUIDE_STEPS.map((item) => (
          <section
            key={item.step}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  {item.step}. {item.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.summary}
                </p>
              </div>

              <ol className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                {item.details.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ol>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  item.target === 'run-modal' ? onOpenRunModal() : onNavigate(item.target)
                }
                disabled={item.target === 'run-modal' && isRunningLive}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline disabled:opacity-50 whitespace-nowrap"
              >
                <span>{item.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              {item.step === '06' && (
                <button
                  type="button"
                  onClick={() => onNavigate('audit')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                >
                  <span>Open Audit Logs</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
