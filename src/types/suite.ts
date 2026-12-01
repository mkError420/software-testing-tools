export type NavSection =
  | 'overview'
  | 'suites'
  | 'cicd'
  | 'integrations'
  | 'analytics'
  | 'audit'
  | 'guide';

export type EngineType = 'playwright' | 'appium';

export type RunStatus = 'passed' | 'failed' | 'flaky' | 'running' | 'cancelled';

export interface ExecutionStep {
  id: string;
  timestamp: string;
  command: string;
  selector?: string;
  durationMs: number;
  status: 'passed' | 'failed' | 'warning';
  detail?: string;
}

export interface TestCaseResult {
  id: string;
  specFile: string;
  title: string;
  suite: string;
  engine: EngineType;
  targetName: string;
  status: 'passed' | 'failed' | 'flaky' | 'running';
  durationMs: number;
  retries: number;
  errorMessage?: string;
  stackTrace?: string;
  screenshotUrl?: string;
  steps: ExecutionStep[];
  jiraKey?: string;
}

export interface TestRun {
  id: string;
  buildNumber: string;
  suiteName: string;
  branch: string;
  commitSha: string;
  triggeredBy: string;
  triggerSource: 'Manual' | 'GitHub Actions' | 'GitLab CI' | 'Jenkins' | 'CircleCI' | 'Scheduled';
  environment: 'Production' | 'Staging' | 'QA-Mirror';
  engines: EngineType[];
  targets: string[];
  status: RunStatus;
  startedAt: string;
  durationSec: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  flakyTests: number;
  cases: TestCaseResult[];
}

export interface DeviceTarget {
  id: string;
  name: string;
  engine: EngineType;
  platform: 'Web' | 'iOS' | 'Android';
  osVersion: string;
  browserOrDriver: string;
  viewport: string;
  status: 'Ready' | 'Busy' | 'Maintenance';
  enabledInMatrix: boolean;
  avgLatencyMs: number;
  capabilities: Record<string, string | number | boolean>;
}

export interface TestSpecItem {
  id: string;
  file: string;
  title: string;
  suite: string;
  engine: EngineType;
  owner: string;
  avgDurationSec: number;
  passRate30d: number;
  lastStatus: 'passed' | 'failed' | 'flaky';
  tags: string[];
}

export interface CIPipeline {
  id: string;
  provider: 'GitHub Actions' | 'GitLab CI' | 'Jenkins' | 'CircleCI' | 'Azure DevOps';
  name: string;
  repository: string;
  branchPattern: string;
  triggerEvent: string;
  engines: EngineType[];
  parallelShards: number;
  enabled: boolean;
  webhookUrl: string;
  lastRunAt: string;
  lastStatus: 'passed' | 'failed' | 'flaky';
  avgDurationMin: number;
}

export interface ReportSchedule {
  id: string;
  name: string;
  cadence: string;
  format: 'HTML Summary' | 'JUnit XML' | 'CSV Metrics' | 'JSON Payload';
  recipients: string;
  enabled: boolean;
  lastSentAt: string;
}

export interface SlackRule {
  id: string;
  channel: string;
  event: string;
  engineScope: 'All' | 'Playwright' | 'Appium';
  minSeverity: 'All Events' | 'Failures Only' | 'Critical & Flaky';
  enabled: boolean;
}

export interface SlackDispatch {
  id: string;
  channel: string;
  timestamp: string;
  title: string;
  summary: string;
  status: 'passed' | 'failed' | 'warning';
  runId: string;
  branch: string;
  deliveryState: 'Delivered' | 'Queued';
}

export interface JiraConfig {
  workspaceUrl: string;
  projectKey: string;
  issueType: 'Bug' | 'Defect' | 'Incident';
  autoCreateOnFailure: boolean;
  attachTraceAndScreenshot: boolean;
  defaultPriority: 'Highest' | 'High' | 'Medium';
  assigneeRule: string;
}

export interface JiraIssue {
  key: string;
  summary: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  priority: 'Highest' | 'High' | 'Medium';
  engine: EngineType;
  target: string;
  linkedRunId: string;
  specTitle: string;
  assignee: string;
  createdAt: string;
}

export type AuditCategory = 'Execution' | 'CI/CD' | 'Integrations' | 'Configuration' | 'Reports';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  category: AuditCategory;
  severity: 'Info' | 'Warning' | 'Critical';
  action: string;
  resource: string;
  ipAddress: string;
  complianceRef: string;
  payload: Record<string, unknown>;
}

export type AnalyticsWidgetId =
  | 'pass-rate-trend'
  | 'platform-duration'
  | 'flaky-leaderboard'
  | 'defect-velocity'
  | 'coverage-matrix'
  | 'ci-throughput';

export interface CustomDashboardPreset {
  id: string;
  name: string;
  description: string;
  owner: string;
  updatedAt: string;
  widgets: AnalyticsWidgetId[];
}

export interface ActiveExecutionState {
  runId: string;
  suiteName: string;
  branch: string;
  engines: EngineType[];
  targets: string[];
  totalSteps: number;
  completedSteps: number;
  passed: number;
  failed: number;
  flaky: number;
  currentSpec: string;
  currentEngine: EngineType;
  currentTarget: string;
  logs: { time: string; engine: EngineType; message: string; level: 'info' | 'pass' | 'fail' | 'warn' }[];
}
