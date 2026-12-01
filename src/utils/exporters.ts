import { AuditLogEntry, EngineType, TestRun } from '../types/suite';

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportRunsToJUnitXml(runs: TestRun[]) {
  const totalTests = runs.reduce((acc, r) => acc + r.totalTests, 0);
  const totalFailures = runs.reduce((acc, r) => acc + r.failedTests, 0);
  const totalTime = runs.reduce((acc, r) => acc + r.durationSec, 0);

  const suitesXml = runs
    .map((run) => {
      const casesXml = run.cases
        .map((c) => {
          const failureNode =
            c.status === 'failed'
              ? `\n      <failure message="${escapeXml(c.errorMessage || 'Assertion failed')}">${escapeXml(c.stackTrace || '')}</failure>`
              : '';
          return `    <testcase classname="${escapeXml(c.suite)}" name="${escapeXml(c.title)} [${escapeXml(c.targetName)}]" time="${(c.durationMs / 1000).toFixed(2)}">${failureNode}</testcase>`;
        })
        .join('\n');

      return `  <testsuite name="${escapeXml(run.suiteName)} (${escapeXml(run.buildNumber)})" tests="${run.totalTests}" failures="${run.failedTests}" time="${run.durationSec}" timestamp="${escapeXml(run.startedAt)}">\n${casesXml}\n  </testsuite>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites name="Veritas Suite Cross-Platform Report" tests="${totalTests}" failures="${totalFailures}" time="${totalTime}">\n${suitesXml}\n</testsuites>\n`;
  triggerDownload(xml, `veritas-junit-report-${new Date().toISOString().slice(0, 10)}.xml`, 'application/xml');
}

export function exportRunsToCsv(runs: TestRun[]) {
  const headers = [
    'Run ID',
    'Build',
    'Suite Name',
    'Branch',
    'Trigger',
    'Engines',
    'Status',
    'Total Tests',
    'Passed',
    'Failed',
    'Flaky',
    'Duration (s)',
    'Started At',
  ];
  const rows = runs.map((r) =>
    [
      r.id,
      r.buildNumber,
      `"${r.suiteName.replace(/"/g, '""')}"`,
      r.branch,
      r.triggerSource,
      `"${r.engines.join(', ')}"`,
      r.status,
      r.totalTests,
      r.passedTests,
      r.failedTests,
      r.flakyTests,
      r.durationSec,
      r.startedAt,
    ].join(',')
  );

  triggerDownload(
    [headers.join(','), ...rows].join('\n'),
    `veritas-test-runs-${new Date().toISOString().slice(0, 10)}.csv`,
    'text/csv;charset=utf-8;'
  );
}

export function exportRunsToJson(runs: TestRun[]) {
  const payload = {
    generatedAt: new Date().toISOString(),
    suite: 'Veritas Suite Universal Automation',
    summary: {
      runCount: runs.length,
      totalTests: runs.reduce((a, r) => a + r.totalTests, 0),
      passedTests: runs.reduce((a, r) => a + r.passedTests, 0),
      failedTests: runs.reduce((a, r) => a + r.failedTests, 0),
    },
    runs,
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `veritas-report-${new Date().toISOString().slice(0, 10)}.json`,
    'application/json'
  );
}

export function exportRunsToHtmlReport(runs: TestRun[]) {
  const totalTests = runs.reduce((a, r) => a + r.totalTests, 0);
  const passedTests = runs.reduce((a, r) => a + r.passedTests, 0);
  const passRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : '0.0';

  const rowsHtml = runs
    .map(
      (r) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace;">${r.buildNumber}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;">${r.suiteName}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${r.engines.join(' + ')}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${r.branch}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:${r.status === 'passed' ? '#16a34a' : r.status === 'failed' ? '#dc2626' : '#d97706'};">${r.status.toUpperCase()}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;">${r.passedTests}/${r.totalTests}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;">${r.durationSec}s</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Veritas Suite — Automated QA Summary Report</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:32px;">
  <div style="max-width:960px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:32px;">
    <h1 style="margin:0 0 8px 0;font-size:24px;">Veritas Suite — Automated Cross-Platform QA Report</h1>
    <p style="margin:0 0 24px 0;color:#64748b;font-size:14px;">Generated ${new Date().toLocaleString()} · Playwright Web &amp; Appium Native Mobile Matrix</p>
    <div style="display:flex;gap:24px;margin-bottom:28px;padding:16px 0;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
      <div><div style="font-size:12px;color:#64748b;">Overall Pass Rate</div><div style="font-size:24px;font-weight:700;color:#16a34a;">${passRate}%</div></div>
      <div><div style="font-size:12px;color:#64748b;">Total Executed Specs</div><div style="font-size:24px;font-weight:700;">${totalTests}</div></div>
      <div><div style="font-size:12px;color:#64748b;">Test Runs Included</div><div style="font-size:24px;font-weight:700;">${runs.length}</div></div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="background:#f8fafc;text-align:left;color:#475569;">
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Build</th>
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Suite</th>
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Engines</th>
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Branch</th>
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Status</th>
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">Passed</th>
          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">Duration</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>
</body>
</html>`;

  triggerDownload(html, `veritas-summary-${new Date().toISOString().slice(0, 10)}.html`, 'text/html');
}

export function exportAuditLogsToCsv(logs: AuditLogEntry[]) {
  const headers = ['ID', 'Timestamp', 'Actor', 'Role', 'Category', 'Severity', 'Action', 'Resource', 'IP Address', 'Compliance Ref'];
  const rows = logs.map((l) =>
    [
      l.id,
      l.timestamp,
      `"${l.actor}"`,
      `"${l.role}"`,
      l.category,
      l.severity,
      `"${l.action.replace(/"/g, '""')}"`,
      `"${l.resource.replace(/"/g, '""')}"`,
      l.ipAddress,
      l.complianceRef,
    ].join(',')
  );

  triggerDownload(
    [headers.join(','), ...rows].join('\n'),
    `veritas-audit-compliance-${new Date().toISOString().slice(0, 10)}.csv`,
    'text/csv;charset=utf-8;'
  );
}

export function exportAuditLogsToJson(logs: AuditLogEntry[]) {
  triggerDownload(
    JSON.stringify({ exportedAt: new Date().toISOString(), standard: 'SOC2-TypeII / ISO-27001', entries: logs }, null, 2),
    `veritas-audit-compliance-${new Date().toISOString().slice(0, 10)}.json`,
    'application/json'
  );
}

export function generatePipelineYaml(
  provider: 'GitHub Actions' | 'GitLab CI' | 'Jenkins' | 'CircleCI',
  engines: EngineType[],
  shards: number,
  notifySlack: boolean
): string {
  const hasPlaywright = engines.includes('playwright');
  const hasAppium = engines.includes('appium');

  if (provider === 'GitHub Actions') {
    return `name: Veritas Cross-Platform Automation
on:
  push:
    branches: [ main, release/* ]
  pull_request:
    branches: [ main ]

jobs:${
      hasPlaywright
        ? `
  playwright-web:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shard: [1/${shards}, ${Math.min(2, shards)}/${shards}]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npx playwright install --with-deps chromium firefox webkit
      - run: npx playwright test --shard=\${{ matrix.shard }} --reporter=junit,html
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report-\${{ strategy.job-index }}
          path: playwright-report/`
        : ''
    }${
      hasAppium
        ? `
  appium-mobile:
    runs-on: macos-15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci && npx appium driver install xcuitest uiautomator2
      - run: npx veritas-runner --engine appium --devices "iPhone 16 Pro,Pixel 9 Pro" --junit-out reports/mobile.xml`
        : ''
    }${
      notifySlack
        ? `
  publish-and-notify:
    needs: [${[hasPlaywright ? 'playwright-web' : '', hasAppium ? 'appium-mobile' : ''].filter(Boolean).join(', ')}]
    if: always()
    runs-on: ubuntu-latest
    steps:
      - run: curl -X POST "$VERITAS_WEBHOOK_URL" -H "Authorization: Bearer $VERITAS_TOKEN" -d '{"notifySlack":true,"syncJira":true}'`
        : ''
    }
`;
  }

  if (provider === 'GitLab CI') {
    return `stages:
  - test
  - report
${
  hasPlaywright
    ? `
playwright_web_matrix:
  stage: test
  image: mcr.microsoft.com/playwright:v1.50.0-noble
  parallel: ${shards}
  script:
    - npm ci
    - npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL --reporter=junit
  artifacts:
    when: always
    reports:
      junit: test-results/junit.xml
`
    : ''
}${
      hasAppium
        ? `
appium_native_devices:
  stage: test
  tags: [macos-device-lab]
  script:
    - npm ci
    - npx veritas-runner --engine appium --platform ios,android --reporter=junit
  artifacts:
    when: always
    reports:
      junit: reports/appium-junit.xml
`
        : ''
    }
publish_veritas_report:
  stage: report
  when: always
  script:
    - npx veritas-cli upload --junit "reports/*.xml"${notifySlack ? ' --slack-notify --jira-sync' : ''}
`;
  }

  if (provider === 'Jenkins') {
    return `pipeline {
  agent any
  stages {${
    hasPlaywright
      ? `
    stage('Playwright Web Suite') {
      steps {
        sh 'npm ci'
        sh 'npx playwright test --workers=${shards} --reporter=junit'
      }
    }`
      : ''
  }${
      hasAppium
        ? `
    stage('Appium Mobile Lab') {
      agent { label 'ios-android-farm' }
      steps {
        sh 'npx veritas-runner --engine appium --devices "iPhone 16 Pro,Pixel 9 Pro"'
      }
    }`
        : ''
    }
  }
  post {
    always {
      junit 'reports/**/*.xml'${notifySlack ? `\n      sh 'npx veritas-cli notify --slack --jira-auto-file'` : ''}
    }
  }
}
`;
  }

  return `version: 2.1
jobs:${
    hasPlaywright
      ? `
  playwright-web:
    docker:
      - image: mcr.microsoft.com/playwright:v1.50.0-noble
    parallelism: ${shards}
    steps:
      - checkout
      - run: npm ci && npx playwright test --reporter=junit
      - store_test_results:
          path: test-results`
      : ''
  }${
    hasAppium
      ? `
  appium-mobile:
    macos:
      xcode: "16.2.0"
    steps:
      - checkout
      - run: npm ci && npx veritas-runner --engine appium --devices "iPhone 16 Pro,Pixel 9 Pro"
      - store_test_results:
          path: reports`
      : ''
  }
workflows:
  veritas-ci:
    jobs:${hasPlaywright ? '\n      - playwright-web' : ''}${hasAppium ? '\n      - appium-mobile' : ''}
`;
}

export function downloadTextFile(content: string, filename: string) {
  triggerDownload(content, filename, 'text/plain;charset=utf-8;');
}
