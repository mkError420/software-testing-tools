import { CheckCircle2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { TopBar } from './components/Layout/TopBar';
import { CreateJiraModal } from './components/Modals/CreateJiraModal';
import { RunSuiteModal } from './components/Modals/RunSuiteModal';
import { AuditLogsView } from './components/Views/AuditLogsView';
import { CicdReportsView } from './components/Views/CicdReportsView';
import { CustomAnalyticsView } from './components/Views/CustomAnalyticsView';
import { NotificationsView } from './components/Views/NotificationsView';
import { OverviewView } from './components/Views/OverviewView';
import { SuitesDevicesView } from './components/Views/SuitesDevicesView';
import { UsageGuideView } from './components/Views/UsageGuideView';
import {
  ASSETS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CUSTOM_DASHBOARDS,
  INITIAL_DEVICES,
  INITIAL_JIRA_CONFIG,
  INITIAL_JIRA_ISSUES,
  INITIAL_PIPELINES,
  INITIAL_REPORT_SCHEDULES,
  INITIAL_SLACK_DISPATCHES,
  INITIAL_SLACK_RULES,
  INITIAL_SPECS,
  INITIAL_TEST_RUNS,
} from './data/initialData';
import {
  ActiveExecutionState,
  AnalyticsWidgetId,
  AuditCategory,
  AuditLogEntry,
  CIPipeline,
  CustomDashboardPreset,
  DeviceTarget,
  EngineType,
  JiraConfig,
  JiraIssue,
  NavSection,
  ReportSchedule,
  SlackDispatch,
  SlackRule,
  TestCaseResult,
  TestRun,
  TestSpecItem,
} from './types/suite';

function formatNowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatTimeOnly(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [runs, setRuns] = useState<TestRun[]>(INITIAL_TEST_RUNS);
  const [devices, setDevices] = useState<DeviceTarget[]>(INITIAL_DEVICES);
  const [specs, setSpecs] = useState<TestSpecItem[]>(INITIAL_SPECS);
  const [pipelines, setPipelines] = useState<CIPipeline[]>(INITIAL_PIPELINES);
  const [schedules, setSchedules] = useState<ReportSchedule[]>(INITIAL_REPORT_SCHEDULES);
  const [slackRules, setSlackRules] = useState<SlackRule[]>(INITIAL_SLACK_RULES);
  const [slackDispatches, setSlackDispatches] = useState<SlackDispatch[]>(INITIAL_SLACK_DISPATCHES);
  const [jiraConfig, setJiraConfig] = useState<JiraConfig>(INITIAL_JIRA_CONFIG);
  const [jiraIssues, setJiraIssues] = useState<JiraIssue[]>(INITIAL_JIRA_ISSUES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [dashboards, setDashboards] = useState<CustomDashboardPreset[]>(INITIAL_CUSTOM_DASHBOARDS);
  const [activeDashboardId, setActiveDashboardId] = useState<string>(INITIAL_CUSTOM_DASHBOARDS[0].id);

  const [activeExecution, setActiveExecution] = useState<ActiveExecutionState | null>(null);
  const [showRunModal, setShowRunModal] = useState(false);
  const [jiraModalState, setJiraModalState] = useState<{
    open: boolean;
    run?: TestRun | null;
    testCase?: TestCaseResult | null;
  }>({ open: false });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const executionTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    return () => {
      if (executionTimerRef.current) window.clearInterval(executionTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const appendAuditLog = useCallback(
    (
      category: AuditCategory,
      severity: AuditLogEntry['severity'],
      action: string,
      resource: string,
      payload: Record<string, unknown>
    ) => {
      const entry: AuditLogEntry = {
        id: `aud-${Math.floor(9043 + Math.random() * 899)}`,
        timestamp: formatNowTimestamp(),
        actor: 'Kenji Takahashi',
        role: 'Staff QA Lead',
        category,
        severity,
        action,
        resource,
        ipAddress: '192.168.14.88',
        complianceRef:
          category === 'Configuration'
            ? 'SOC2-CC6.1'
            : category === 'CI/CD'
            ? 'ISO-27001-A.12.1'
            : category === 'Integrations'
            ? 'SOC2-CC7.3'
            : 'SOC2-CC7.2',
        payload,
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    []
  );

  const launchLiveRun = useCallback(
    (params: {
      suiteName: string;
      branch: string;
      environment: TestRun['environment'];
      triggerSource: TestRun['triggerSource'];
      engines: EngineType[];
      targets: string[];
      notifySlack: boolean;
      specificSpecs?: TestSpecItem[];
    }) => {
      if (executionTimerRef.current) window.clearInterval(executionTimerRef.current);

      const candidateSpecs =
        params.specificSpecs && params.specificSpecs.length > 0
          ? params.specificSpecs
          : specs.filter((s) => params.engines.includes(s.engine));

      const queue = candidateSpecs.length > 0 ? candidateSpecs : specs.slice(0, 4);
      const nextBuildNum = `#${4822 + runs.length - INITIAL_TEST_RUNS.length}`;
      const runId = `run-${4822 + runs.length - INITIAL_TEST_RUNS.length}`;

      setActiveSection('overview');
      appendAuditLog(
        params.triggerSource === 'Manual' ? 'Execution' : 'CI/CD',
        'Info',
        `Started ${params.suiteName} (${nextBuildNum}) on ${params.branch}`,
        `Run / ${runId}`,
        { engines: params.engines, targets: params.targets, environment: params.environment }
      );

      let stepIdx = 0;
      let passedCount = 0;
      let failedCount = 0;
      let flakyCount = 0;
      const producedCases: TestCaseResult[] = [];
      const startedAt = formatNowTimestamp();

      setActiveExecution({
        runId,
        suiteName: params.suiteName,
        branch: params.branch,
        engines: params.engines,
        targets: params.targets,
        totalSteps: queue.length,
        completedSteps: 0,
        passed: 0,
        failed: 0,
        flaky: 0,
        currentSpec: queue[0].file,
        currentEngine: queue[0].engine,
        currentTarget: params.targets[0] || 'Chromium Desktop',
        logs: [
          {
            time: formatTimeOnly(),
            engine: queue[0].engine,
            message: `Provisioning workers across ${params.targets.join(', ')}...`,
            level: 'info',
          },
        ],
      });

      executionTimerRef.current = window.setInterval(() => {
        const spec = queue[stepIdx];
        const matchingTargets = params.targets.filter((t) => {
          const dev = devices.find((d) => d.name === t);
          return !dev || dev.engine === spec.engine;
        });
        const targetName =
          matchingTargets[stepIdx % Math.max(1, matchingTargets.length)] ||
          params.targets[0] ||
          (spec.engine === 'playwright' ? 'Chromium Desktop' : 'iPhone 16 Pro');

        // Deterministic realistic outcome: mostly pass, occasional flaky or fail if spec had lower pass rate
        const isFailure = spec.passRate30d < 93 && stepIdx === queue.length - 1;
        const isFlaky = !isFailure && spec.passRate30d < 96;
        const caseStatus: TestCaseResult['status'] = isFailure ? 'failed' : isFlaky ? 'flaky' : 'passed';

        if (caseStatus === 'passed') passedCount += 1;
        else if (caseStatus === 'failed') failedCount += 1;
        else flakyCount += 1;

        const durMs = Math.round(spec.avgDurationSec * 1000 * (0.85 + Math.random() * 0.25));

        producedCases.push({
          id: `${runId}-tc-${stepIdx + 1}`,
          specFile: spec.file,
          title: spec.title,
          suite: spec.suite,
          engine: spec.engine,
          targetName,
          status: caseStatus,
          durationMs: durMs,
          retries: isFlaky ? 1 : isFailure ? 2 : 0,
          errorMessage: isFailure
            ? `AssertionError: Timed out waiting for confirmation element on ${targetName} (${spec.engine}).`
            : undefined,
          stackTrace: isFailure
            ? `AssertionError: Element not visible within 10000ms\n    at ${spec.file}:48:11`
            : undefined,
          screenshotUrl: isFailure
            ? spec.engine === 'playwright'
              ? ASSETS.playwrightSnap
              : ASSETS.appiumSnap
            : undefined,
          steps: [
            {
              id: `st-${stepIdx}-1`,
              timestamp: formatTimeOnly(),
              command:
                spec.engine === 'playwright'
                  ? `page.goto("${spec.file.includes('checkout') ? '/billing/checkout' : '/workspace'}")`
                  : `driver.launchApp("com.veritas.mobile")`,
              durationMs: 620,
              status: 'passed',
            },
            {
              id: `st-${stepIdx}-2`,
              timestamp: formatTimeOnly(),
              command:
                spec.engine === 'playwright'
                  ? `expect(page.getByRole("main")).toBeVisible()`
                  : `expect($("~primary-action-btn")).toBeDisplayed()`,
              durationMs: Math.max(300, durMs - 620),
              status: isFailure ? 'failed' : isFlaky ? 'warning' : 'passed',
            },
          ],
        });

        stepIdx += 1;
        const nextSpec = queue[stepIdx];

        if (stepIdx < queue.length && nextSpec) {
          setActiveExecution((prev) =>
            prev
              ? {
                  ...prev,
                  completedSteps: stepIdx,
                  passed: passedCount,
                  failed: failedCount,
                  flaky: flakyCount,
                  currentSpec: nextSpec.file,
                  currentEngine: nextSpec.engine,
                  currentTarget: targetName,
                  logs: [
                    ...prev.logs,
                    {
                      time: formatTimeOnly(),
                      engine: spec.engine,
                      message: `${caseStatus.toUpperCase()} · ${spec.file} on ${targetName} (${(durMs / 1000).toFixed(1)}s)`,
                      level: caseStatus === 'passed' ? 'pass' : caseStatus === 'failed' ? 'fail' : 'warn',
                    },
                  ],
                }
              : null
          );
        } else {
          if (executionTimerRef.current) window.clearInterval(executionTimerRef.current);
          executionTimerRef.current = null;

          const totalTests = producedCases.length * 8;
          const scaledFailed = failedCount;
          const scaledFlaky = flakyCount;
          const scaledPassed = totalTests - scaledFailed - scaledFlaky;
          const finalStatus: TestRun['status'] =
            scaledFailed > 0 ? 'failed' : scaledFlaky > 0 ? 'flaky' : 'passed';

          const completedRun: TestRun = {
            id: runId,
            buildNumber: nextBuildNum,
            suiteName: params.suiteName,
            branch: params.branch,
            commitSha: Math.random().toString(16).slice(2, 9),
            triggeredBy: params.triggerSource === 'Manual' ? 'Kenji Takahashi' : `${params.triggerSource} Bot`,
            triggerSource: params.triggerSource,
            environment: params.environment,
            engines: params.engines,
            targets: params.targets,
            status: finalStatus,
            startedAt,
            durationSec: Math.round(producedCases.reduce((a, c) => a + c.durationMs, 0) / 1000),
            totalTests,
            passedTests: scaledPassed,
            failedTests: scaledFailed,
            flakyTests: scaledFlaky,
            cases: producedCases,
          };

          setRuns((prev) => [completedRun, ...prev]);
          setActiveExecution(null);

          if (params.notifySlack) {
            const newDispatch: SlackDispatch = {
              id: `sd-${Date.now()}`,
              channel: finalStatus === 'failed' ? '#qa-alerts' : '#web-platform-ci',
              timestamp: formatNowTimestamp(),
              title: `Build ${nextBuildNum} ${finalStatus.toUpperCase()} — ${params.suiteName}`,
              summary: `${scaledPassed}/${totalTests} passed · ${scaledFailed} failed · ${scaledFlaky} flaky across ${params.targets.join(', ')}.`,
              status: finalStatus === 'passed' ? 'passed' : finalStatus === 'failed' ? 'failed' : 'warning',
              runId,
              branch: params.branch,
              deliveryState: 'Delivered',
            };
            setSlackDispatches((prev) => [newDispatch, ...prev]);
          }

          showToast(`Build ${nextBuildNum} finished (${finalStatus.toUpperCase()})`);
        }
      }, 750);
    },
    [specs, runs.length, devices, appendAuditLog, showToast]
  );

  const handleStopExecution = () => {
    if (executionTimerRef.current) {
      window.clearInterval(executionTimerRef.current);
      executionTimerRef.current = null;
    }
    if (activeExecution) {
      appendAuditLog(
        'Execution',
        'Warning',
        `Cancelled live suite run ${activeExecution.runId}`,
        `Run / ${activeExecution.runId}`,
        { completedSteps: activeExecution.completedSteps, totalSteps: activeExecution.totalSteps }
      );
    }
    setActiveExecution(null);
    showToast('Live test execution cancelled');
  };

  const handleToggleDeviceMatrix = (deviceId: string) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, enabledInMatrix: !d.enabledInMatrix } : d))
    );
    const dev = devices.find((d) => d.id === deviceId);
    if (dev) {
      appendAuditLog(
        'Configuration',
        'Info',
        `${dev.enabledInMatrix ? 'Removed' : 'Added'} ${dev.name} ${dev.enabledInMatrix ? 'from' : 'to'} execution matrix`,
        `Device Lab / ${dev.name}`,
        { engine: dev.engine, enabledInMatrix: !dev.enabledInMatrix }
      );
    }
  };

  const handleUpdateCapabilities = (
    deviceId: string,
    capabilities: Record<string, string | number | boolean>
  ) => {
    const dev = devices.find((d) => d.id === deviceId);
    setDevices((prev) => prev.map((d) => (d.id === deviceId ? { ...d, capabilities } : d)));
    if (dev) {
      appendAuditLog(
        'Configuration',
        'Critical',
        `Updated W3C capabilities for ${dev.name}`,
        `Device Lab / ${dev.name}`,
        { engine: dev.engine, updatedKeys: Object.keys(capabilities) }
      );
      showToast(`Saved capabilities for ${dev.name}`);
    }
  };

  const handleAddSpec = (spec: Omit<TestSpecItem, 'id'>) => {
    const created: TestSpecItem = { ...spec, id: `spec-${Date.now()}` };
    setSpecs((prev) => [created, ...prev]);
    appendAuditLog(
      'Configuration',
      'Info',
      `Registered new ${spec.engine} specification: ${spec.file}`,
      `Spec / ${spec.file}`,
      { suite: spec.suite, owner: spec.owner }
    );
    showToast(`Registered ${spec.file}`);
  };

  const handleCreateJiraIssue = (issueData: Omit<JiraIssue, 'key' | 'createdAt'>) => {
    const key = `${jiraConfig.projectKey}-${2842 + jiraIssues.length}`;
    const created: JiraIssue = {
      ...issueData,
      key,
      createdAt: formatNowTimestamp().slice(0, 16),
    };
    setJiraIssues((prev) => [created, ...prev]);

    if (jiraModalState.run && jiraModalState.testCase) {
      const runId = jiraModalState.run.id;
      const caseId = jiraModalState.testCase.id;
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId
            ? {
                ...r,
                cases: r.cases.map((c) => (c.id === caseId ? { ...c, jiraKey: key } : c)),
              }
            : r
        )
      );
    }

    appendAuditLog(
      'Integrations',
      'Warning',
      `Created Jira defect ${key} (${issueData.priority})`,
      `Jira / ${key}`,
      { engine: issueData.engine, target: issueData.target, assignee: issueData.assignee }
    );
    showToast(`Jira issue ${key} created`);
  };

  const openIssuesCount = jiraIssues.filter((i) => i.status !== 'Resolved').length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        openIssuesCount={openIssuesCount}
        isRunningLive={Boolean(activeExecution)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenRunModal={() => setShowRunModal(true)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          isRunningLive={Boolean(activeExecution)}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeSection === 'overview' && (
            <OverviewView
              runs={runs}
              activeExecution={activeExecution}
              jiraIssues={jiraIssues}
              onStopExecution={handleStopExecution}
              onRerunSuite={(run) =>
                launchLiveRun({
                  suiteName: `Re-run: ${run.suiteName}`,
                  branch: run.branch,
                  environment: run.environment,
                  triggerSource: 'Manual',
                  engines: run.engines,
                  targets: run.targets,
                  notifySlack: true,
                })
              }
              onFileJiraBug={(run, testCase) =>
                setJiraModalState({ open: true, run, testCase })
              }
              onNavigate={setActiveSection}
              onOpenRunModal={() => setShowRunModal(true)}
              onExportSuccess={(fmt) => {
                appendAuditLog('Reports', 'Info', `Exported ${fmt} report`, 'Exports / Test Runs', {
                  format: fmt,
                  runCount: runs.length,
                });
                showToast(`Downloaded ${fmt} report`);
              }}
            />
          )}

          {activeSection === 'suites' && (
            <SuitesDevicesView
              devices={devices}
              specs={specs}
              onToggleDeviceMatrix={handleToggleDeviceMatrix}
              onUpdateCapabilities={handleUpdateCapabilities}
              onAddSpec={handleAddSpec}
              onRunTargetedSpec={(spec) => {
                const matchingTargets = devices
                  .filter((d) => d.engine === spec.engine && d.enabledInMatrix)
                  .map((d) => d.name);
                launchLiveRun({
                  suiteName: `Targeted Spec: ${spec.suite}`,
                  branch: 'main',
                  environment: 'Staging',
                  triggerSource: 'Manual',
                  engines: [spec.engine],
                  targets:
                    matchingTargets.length > 0
                      ? matchingTargets
                      : [spec.engine === 'playwright' ? 'Chromium Desktop' : 'iPhone 16 Pro'],
                  notifySlack: false,
                  specificSpecs: [spec],
                });
              }}
              onRunSelectedMatrix={() => {
                const active = devices.filter((d) => d.enabledInMatrix);
                if (active.length === 0) return;
                launchLiveRun({
                  suiteName: 'Active Cross-Platform Device Matrix',
                  branch: 'main',
                  environment: 'Staging',
                  triggerSource: 'Manual',
                  engines: Array.from(new Set(active.map((d) => d.engine))),
                  targets: active.map((d) => d.name),
                  notifySlack: true,
                });
              }}
              isRunningLive={Boolean(activeExecution)}
            />
          )}

          {activeSection === 'cicd' && (
            <CicdReportsView
              pipelines={pipelines}
              schedules={schedules}
              runs={runs}
              onTogglePipeline={(id) => {
                const target = pipelines.find((p) => p.id === id);
                setPipelines((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
                );
                if (target) {
                  appendAuditLog(
                    'CI/CD',
                    'Info',
                    `${target.enabled ? 'Paused' : 'Enabled'} CI pipeline ${target.name}`,
                    `Pipeline / ${target.provider}`,
                    { repository: target.repository, enabled: !target.enabled }
                  );
                }
              }}
              onTriggerPipeline={(pipe) => {
                const chosenTargets = devices
                  .filter((d) => pipe.engines.includes(d.engine) && d.status === 'Ready')
                  .slice(0, 3)
                  .map((d) => d.name);
                launchLiveRun({
                  suiteName: pipe.name,
                  branch: pipe.branchPattern.split(',')[0].trim(),
                  environment: 'Staging',
                  triggerSource:
                    pipe.provider === 'Azure DevOps' ? 'GitHub Actions' : pipe.provider,
                  engines: pipe.engines,
                  targets: chosenTargets.length ? chosenTargets : ['Chromium Desktop'],
                  notifySlack: true,
                });
              }}
              onToggleSchedule={(id) => {
                setSchedules((prev) =>
                  prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
                );
              }}
              onAddSchedule={(sched) => {
                const created: ReportSchedule = {
                  ...sched,
                  id: `rep-${Date.now()}`,
                  lastSentAt: 'Pending first run',
                };
                setSchedules((prev) => [created, ...prev]);
                appendAuditLog(
                  'Reports',
                  'Info',
                  `Created automated report schedule: ${sched.name}`,
                  `Schedule / ${sched.format}`,
                  { cadence: sched.cadence, recipients: sched.recipients }
                );
                showToast(`Scheduled ${sched.name}`);
              }}
              onManualSendReport={(sched) => {
                setSchedules((prev) =>
                  prev.map((s) =>
                    s.id === sched.id
                      ? { ...s, lastSentAt: `${formatNowTimestamp().slice(0, 16)} UTC` }
                      : s
                  )
                );
                appendAuditLog(
                  'Reports',
                  'Info',
                  `Manually dispatched report "${sched.name}" (${sched.format})`,
                  `Schedule / ${sched.name}`,
                  { recipients: sched.recipients }
                );
                showToast(`Sent ${sched.name} to recipients`);
              }}
              onExportReport={(format) => {
                appendAuditLog('Reports', 'Info', `Exported ${format}`, 'Exports / CI Reports', {
                  format,
                });
                showToast(`Downloaded ${format}`);
              }}
              isRunningLive={Boolean(activeExecution)}
            />
          )}

          {activeSection === 'integrations' && (
            <NotificationsView
              slackRules={slackRules}
              slackDispatches={slackDispatches}
              jiraConfig={jiraConfig}
              jiraIssues={jiraIssues}
              onToggleSlackRule={(id) => {
                setSlackRules((prev) =>
                  prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
                );
              }}
              onAddSlackRule={(rule) => {
                setSlackRules((prev) => [...prev, { ...rule, id: `sl-${Date.now()}` }]);
                appendAuditLog(
                  'Integrations',
                  'Info',
                  `Added Slack alert rule for ${rule.channel}`,
                  `Slack / ${rule.channel}`,
                  { event: rule.event, scope: rule.engineScope }
                );
                showToast(`Added Slack routing rule for ${rule.channel}`);
              }}
              onSendTestSlackAlert={(channel) => {
                const msg: SlackDispatch = {
                  id: `sd-${Date.now()}`,
                  channel,
                  timestamp: formatNowTimestamp(),
                  title: 'Veritas Suite Webhook Connectivity Verification',
                  summary:
                    'Test notification dispatched manually from Veritas Suite. Playwright & Appium alert routing is operational.',
                  status: 'passed',
                  runId: runs[0]?.id || 'run-4821',
                  branch: 'main',
                  deliveryState: 'Delivered',
                };
                setSlackDispatches((prev) => [msg, ...prev]);
                appendAuditLog(
                  'Integrations',
                  'Info',
                  `Dispatched test Slack notification to ${channel}`,
                  `Slack / ${channel}`,
                  { deliveryState: 'Delivered' }
                );
                showToast(`Test notification delivered to ${channel}`);
              }}
              onUpdateJiraConfig={(nextConfig) => {
                setJiraConfig(nextConfig);
                appendAuditLog(
                  'Configuration',
                  'Warning',
                  `Updated Jira integration policy for project ${nextConfig.projectKey}`,
                  `Jira / ${nextConfig.projectKey}`,
                  {
                    autoCreateOnFailure: nextConfig.autoCreateOnFailure,
                    defaultPriority: nextConfig.defaultPriority,
                  }
                );
                showToast('Jira integration policy updated');
              }}
              onUpdateJiraIssueStatus={(key, status) => {
                setJiraIssues((prev) =>
                  prev.map((i) => (i.key === key ? { ...i, status } : i))
                );
                appendAuditLog(
                  'Integrations',
                  'Info',
                  `Updated Jira defect ${key} status to ${status}`,
                  `Jira / ${key}`,
                  { status }
                );
                showToast(`${key} marked as ${status}`);
              }}
              onOpenNewJiraModal={() => setJiraModalState({ open: true })}
            />
          )}

          {activeSection === 'analytics' && (
            <CustomAnalyticsView
              dashboards={dashboards}
              activeDashboardId={activeDashboardId}
              specs={specs}
              onSelectDashboard={setActiveDashboardId}
              onUpdateDashboardWidgets={(id, widgets: AnalyticsWidgetId[]) => {
                setDashboards((prev) =>
                  prev.map((d) =>
                    d.id === id ? { ...d, widgets, updatedAt: 'Updated just now' } : d
                  )
                );
              }}
              onCreateDashboard={(name, description, widgets) => {
                const created: CustomDashboardPreset = {
                  id: `dash-${Date.now()}`,
                  name,
                  description,
                  owner: 'Kenji Takahashi',
                  updatedAt: 'Created just now',
                  widgets,
                };
                setDashboards((prev) => [...prev, created]);
                setActiveDashboardId(created.id);
                appendAuditLog(
                  'Configuration',
                  'Info',
                  `Created custom analytics dashboard "${name}"`,
                  `Analytics / ${name}`,
                  { widgets }
                );
                showToast(`Created dashboard "${name}"`);
              }}
              onDeleteDashboard={(id) => {
                const remaining = dashboards.filter((d) => d.id !== id);
                if (remaining.length === 0) return;
                setDashboards(remaining);
                if (activeDashboardId === id) {
                  setActiveDashboardId(remaining[0].id);
                }
                showToast('Custom dashboard removed');
              }}
            />
          )}

          {activeSection === 'audit' && (
            <AuditLogsView
              logs={auditLogs}
              onExportAudit={(fmt) => {
                appendAuditLog('Reports', 'Info', `Exported compliance audit bundle (${fmt})`, 'Audit Ledger', {
                  format: fmt,
                  recordCount: auditLogs.length,
                });
                showToast(`Downloaded ${fmt} compliance export`);
              }}
            />
          )}

          {activeSection === 'guide' && (
            <UsageGuideView
              onNavigate={setActiveSection}
              onOpenRunModal={() => setShowRunModal(true)}
              isRunningLive={Boolean(activeExecution)}
            />
          )}
        </main>
      </div>

      {showRunModal && (
        <RunSuiteModal
          devices={devices}
          onClose={() => setShowRunModal(false)}
          onStartRun={(cfg) =>
            launchLiveRun({
              ...cfg,
              triggerSource: 'Manual',
            })
          }
        />
      )}

      {jiraModalState.open && (
        <CreateJiraModal
          jiraConfig={jiraConfig}
          contextRun={jiraModalState.run}
          contextCase={jiraModalState.testCase}
          onClose={() => setJiraModalState({ open: false })}
          onCreateIssue={handleCreateJiraIssue}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-lg text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
