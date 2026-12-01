import {
  ArrowRight,
  Captions,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../../data/initialData';
import { NavSection } from '../../types/suite';

export interface VideoChapter {
  id: number;
  startSec: number;
  endSec: number;
  title: string;
  shortTitle: string;
  caption: string;
  narration: string;
  actionLabel: string;
  target: NavSection | 'run-modal';
}

export const WALKTHROUGH_CHAPTERS: VideoChapter[] = [
  {
    id: 1,
    startSec: 0,
    endSec: 15,
    title: '01. Playwright Web & Appium Device Matrix',
    shortTitle: 'Browsers & Devices',
    caption:
      'Enable Playwright browsers and Appium iOS/Android devices in Suites & Devices, or edit W3C JSON capabilities for each worker.',
    narration:
      'Step one. Open Suites and Devices to select Playwright web browsers and Appium native mobile devices, and customize their JSON capabilities.',
    actionLabel: 'Open Suites & Devices',
    target: 'suites',
  },
  {
    id: 2,
    startSec: 15,
    endSec: 30,
    title: '02. Live Cross-Platform Test Execution',
    shortTitle: 'Live Test Execution',
    caption:
      'Click Run Suite from any screen to pick a branch, environment, and matrix, then watch live step logs and progress stream in real time.',
    narration:
      'Step two. Click Run Suite to launch a live cross-platform run and monitor Playwright and Appium execution logs streaming in real time.',
    actionLabel: 'Launch Run Suite',
    target: 'run-modal',
  },
  {
    id: 3,
    startSec: 30,
    endSec: 45,
    title: '03. Failure Traces & Captured Screenshots',
    shortTitle: 'Traces & Screenshots',
    caption:
      'Expand any test run to inspect failing assertions, step-by-step command timelines, web and mobile screenshots, and file Jira bugs directly.',
    narration:
      'Step three. Expand any completed build to examine failing assertions, command timelines, and captured web or mobile screenshots.',
    actionLabel: 'Go to Live Overview',
    target: 'overview',
  },
  {
    id: 4,
    startSec: 45,
    endSec: 60,
    title: '04. CI/CD YAML Pipelines & Report Exports',
    shortTitle: 'CI/CD & Exports',
    caption:
      'Generate sharded YAML configs for GitHub Actions, GitLab CI, Jenkins, or CircleCI, trigger webhook runs, and export JUnit XML, HTML, CSV, or JSON.',
    narration:
      'Step four. Connect CI pipelines, download generated YAML workflows for parallel sharding, and export JUnit XML, HTML, CSV, or JSON reports.',
    actionLabel: 'Open CI/CD & Reports',
    target: 'cicd',
  },
  {
    id: 5,
    startSec: 60,
    endSec: 75,
    title: '05. Real-Time Slack Alerts & Jira Tracking',
    shortTitle: 'Slack & Jira Alerts',
    caption:
      'Route failure and flaky alerts to Slack channels, dispatch live test notifications, and manage auto-created Jira defects to resolution.',
    narration:
      'Step five. Configure Slack alert channels for immediate failure notifications and track linked Jira defects from open to resolved.',
    actionLabel: 'Open Slack & Jira',
    target: 'integrations',
  },
  {
    id: 6,
    startSec: 75,
    endSec: 90,
    title: '06. Custom Analytics & Compliance Audit Logs',
    shortTitle: 'Analytics & Audit',
    caption:
      'Customize executive KPI dashboards by reordering widgets across 7 to 90 day ranges, and export SOC2 and ISO-27001 audit logs.',
    narration:
      'Step six. Build custom quality analytics dashboards with reorderable widgets and export immutable compliance audit logs.',
    actionLabel: 'Open Custom Analytics',
    target: 'analytics',
  },
];

const TOTAL_DURATION = 90;

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, Math.floor(sec)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

interface WalkthroughVideoPlayerProps {
  onNavigate: (section: NavSection) => void;
  onOpenRunModal: () => void;
  isRunningLive: boolean;
}

export function WalkthroughVideoPlayer({
  onNavigate,
  onOpenRunModal,
  isRunningLive,
}: WalkthroughVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pwImgRef = useRef<HTMLImageElement | null>(null);
  const apImgRef = useRef<HTMLImageElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const lastSpokenChapterRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);

  const currentChapter =
    WALKTHROUGH_CHAPTERS.find(
      (c) => currentTime >= c.startSec && currentTime < c.endSec
    ) || WALKTHROUGH_CHAPTERS[WALKTHROUGH_CHAPTERS.length - 1];

  // Preload captured artifacts for Canvas Scene 3
  useEffect(() => {
    const pw = new Image();
    pw.crossOrigin = 'anonymous';
    pw.src = ASSETS.playwrightSnap;
    pw.onload = () => {
      pwImgRef.current = pw;
    };

    const ap = new Image();
    ap.crossOrigin = 'anonymous';
    ap.src = ASSETS.appiumSnap;
    ap.onload = () => {
      apImgRef.current = ap;
    };
  }, []);

  // Optional browser speech synthesis narration synced to chapter boundaries
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (!isPlaying || !voiceEnabled) {
      window.speechSynthesis.cancel();
      if (!isPlaying) lastSpokenChapterRef.current = null;
      return;
    }

    if (lastSpokenChapterRef.current !== currentChapter.id) {
      lastSpokenChapterRef.current = currentChapter.id;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentChapter.narration);
      utterance.rate = playbackRate;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  }, [isPlaying, voiceEnabled, currentChapter.id, currentChapter.narration, playbackRate]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) {
      lastFrameTsRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = (ts: number) => {
      if (lastFrameTsRef.current !== null) {
        const dt = ((ts - lastFrameTsRef.current) / 1000) * playbackRate;
        setCurrentTime((prev) => {
          const next = prev + dt;
          if (next >= TOTAL_DURATION) {
            setIsPlaying(false);
            return TOTAL_DURATION;
          }
          return next;
        });
      }
      lastFrameTsRef.current = ts;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackRate]);

  // HD 1280x720 Canvas Renderer
  const drawFrame = useCallback((timeSec: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1280;
    const H = 720;

    // Dark precision studio backdrop
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, W, H);

    // Subtle grid texture
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= W; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy <= H; gy += 64) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Outer app chrome frame
    drawRoundedRect(ctx, 48, 40, W - 96, H - 140, 14);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // App top header inside video frame
    ctx.fillStyle = '#111827';
    ctx.fillRect(49, 41, W - 98, 48);
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(49, 89);
    ctx.lineTo(W - 49, 89);
    ctx.stroke();

    // Brand mark
    drawRoundedRect(ctx, 68, 53, 24, 24, 5);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('V', 75, 70);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Veritas Suite', 102, 70);

    const chapterIdx = Math.min(5, Math.floor(timeSec / 15));
    const localT = (timeSec - chapterIdx * 15) / 15; // 0..1 inside chapter
    const chap = WALKTHROUGH_CHAPTERS[chapterIdx];

    ctx.fillStyle = '#64748b';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText('/', 208, 70);
    ctx.fillStyle = '#93c5fd';
    ctx.fillText(chap.title, 222, 70);

    // Run Suite CTA inside chrome
    drawRoundedRect(ctx, W - 188, 51, 120, 28, 6);
    ctx.fillStyle = chapterIdx === 1 && localT < 0.25 ? '#2563eb' : '#1d4ed8';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 12px "DM Sans", sans-serif';
    ctx.fillText('▶  Run Suite', W - 166, 69);

    // Sidebar rail inside chrome
    ctx.fillStyle = '#0d1424';
    ctx.fillRect(49, 90, 196, H - 190);
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(245, 90);
    ctx.lineTo(245, H - 101);
    ctx.stroke();

    const navLabels = [
      { name: 'Live Overview', activeOn: [1, 2] },
      { name: 'Suites & Devices', activeOn: [0] },
      { name: 'CI/CD & Reports', activeOn: [3] },
      { name: 'Slack & Jira', activeOn: [4] },
      { name: 'Custom Analytics', activeOn: [5] },
      { name: 'Audit Logs', activeOn: [5] },
    ];
    navLabels.forEach((n, idx) => {
      const ny = 114 + idx * 42;
      const isAct = n.activeOn.includes(chapterIdx) && !(chapterIdx === 5 && idx === 4 && localT > 0.55) && !(chapterIdx === 5 && idx === 5 && localT <= 0.55);
      if (isAct) {
        drawRoundedRect(ctx, 62, ny - 20, 170, 32, 6);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.2)';
        ctx.fill();
      }
      ctx.fillStyle = isAct ? '#93c5fd' : '#94a3b8';
      ctx.font = isAct ? '600 13px "DM Sans", sans-serif' : '500 13px "DM Sans", sans-serif';
      ctx.fillText(n.name, 78, ny);
    });

    // Main viewport coordinates: x=268..1204 (w=936), y=108..600 (h=492)
    const vx = 274;
    const vy = 114;
    const vw = 928;

    // --- SCENE 0: Playwright & Appium Device Matrix ---
    if (chapterIdx === 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Playwright & Appium Execution Matrix', vx, vy + 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText('Toggle desktop browsers and native iOS / Android targets, then edit W3C capabilities.', vx, vy + 46);

      const targets = [
        { name: 'Chromium Desktop', sub: 'Playwright 134 · 1440×900', type: 'Web', activeAt: 0.05 },
        { name: 'WebKit Safari', sub: 'Playwright 18.2 · macOS 15.3', type: 'Web', activeAt: 0.18 },
        { name: 'Firefox ESR', sub: 'Playwright 135 · 1280×800', type: 'Web', activeAt: 0.30 },
        { name: 'iPhone 16 Pro', sub: 'Appium XCUITest · iOS 18.2', type: 'iOS', activeAt: 0.42 },
        { name: 'Pixel 9 Pro', sub: 'Appium UiAutomator2 · Android 15', type: 'Android', activeAt: 0.54 },
        { name: 'Galaxy S24 Ultra', sub: 'Appium UiAutomator2 · Android 14', type: 'Android', activeAt: 0.72 },
      ];

      targets.forEach((t, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = vx + col * 312;
        const cy = vy + 74 + row * 124;
        const enabled = localT >= t.activeAt;

        drawRoundedRect(ctx, cx, cy, 296, 108, 10);
        ctx.fillStyle = enabled ? '#131f38' : '#111827';
        ctx.fill();
        ctx.strokeStyle = enabled ? '#2563eb' : '#1e293b';
        ctx.lineWidth = enabled ? 1.5 : 1;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(t.name, cx + 18, cy + 32);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '400 12px "DM Sans", sans-serif';
        ctx.fillText(t.sub, cx + 18, cy + 54);

        ctx.fillStyle = enabled ? '#34d399' : '#64748b';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(enabled ? '✓ Matrix Active' : '○ Standby', cx + 18, cy + 86);

        ctx.fillStyle = '#60a5fa';
        ctx.fillText('Capabilities →', cx + 184, cy + 86);
      });

      // JSON capability preview strip at bottom
      const capReveal = Math.min(1, Math.max(0, (localT - 0.35) / 0.3));
      if (capReveal > 0) {
        ctx.save();
        ctx.globalAlpha = capReveal;
        drawRoundedRect(ctx, vx, vy + 336, vw, 134, 10);
        ctx.fillStyle = '#020617';
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.stroke();

        ctx.fillStyle = '#93c5fd';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText('W3C Capabilities · iPhone 16 Pro (Appium XCUITest)', vx + 18, vy + 362);

        const capLines = [
          '{ "platformName": "iOS", "appium:automationName": "XCUITest",',
          '  "appium:deviceName": "iPhone 16 Pro", "appium:platformVersion": "18.2",',
          '  "appium:wdaLaunchTimeout": 60000, "appium:noReset": false }',
        ];
        ctx.fillStyle = '#cbd5e1';
        capLines.forEach((line, li) => {
          ctx.fillText(line, vx + 18, vy + 392 + li * 22);
        });
        ctx.restore();
      }
    }

    // --- SCENE 1: Live Cross-Platform Test Execution ---
    else if (chapterIdx === 1) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Live Cross-Platform Execution Stream', vx, vy + 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText('Streaming Playwright and Appium spec steps with real-time progress and counters.', vx, vy + 46);

      const progress = Math.min(1, localT * 1.15);
      const passedCount = Math.floor(progress * 46);
      const failedCount = progress > 0.78 ? 1 : 0;

      // Live Run Card
      drawRoundedRect(ctx, vx, vy + 70, vw, 396, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#60a5fa';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(progress < 1 ? '● RUNNING  ·  run-4822  ·  release/4.18' : '✓ COMPLETED  ·  run-4822  ·  release/4.18', vx + 22, vy + 102);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Release 4.18 Cross-Platform Verification Matrix', vx + 22, vy + 130);

      // Right-aligned live counts
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#34d399';
      ctx.fillText(`${passedCount} passed`, vx + vw - 240, vy + 126);
      ctx.fillStyle = failedCount > 0 ? '#f87171' : '#64748b';
      ctx.fillText(`${failedCount} failed`, vx + vw - 130, vy + 126);

      // Progress Bar
      drawRoundedRect(ctx, vx + 22, vy + 150, vw - 44, 12, 6);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      drawRoundedRect(ctx, vx + 22, vy + 150, Math.max(12, (vw - 44) * progress), 12, 6);
      ctx.fillStyle = '#2563eb';
      ctx.fill();

      // Terminal Stream Box
      drawRoundedRect(ctx, vx + 22, vy + 184, vw - 44, 260, 8);
      ctx.fillStyle = '#020617';
      ctx.fill();

      const streamLogs = [
        { t: 0.05, eng: 'PLAYWRIGHT', msg: 'Provisioning Chromium 134, WebKit 18.2, Firefox 135 workers...', col: '#94a3b8' },
        { t: 0.16, eng: 'APPIUM', msg: 'Connected XCUITest session on iPhone 16 Pro (iOS 18.2)', col: '#94a3b8' },
        { t: 0.28, eng: 'PLAYWRIGHT', msg: 'PASS  web/auth/sso-saml-login.spec.ts (8.1s)', col: '#34d399' },
        { t: 0.42, eng: 'APPIUM', msg: 'PASS  mobile/ios/card-freeze-toggle.spec.ts (14.6s)', col: '#34d399' },
        { t: 0.56, eng: 'PLAYWRIGHT', msg: 'PASS  web/dashboard/realtime-export.spec.ts (10.9s)', col: '#34d399' },
        { t: 0.68, eng: 'APPIUM', msg: 'FLAKY mobile/android/push-deep-link.spec.ts (passed on retry #1)', col: '#fbbf24' },
        { t: 0.80, eng: 'PLAYWRIGHT', msg: 'FAIL  web/checkout/stripe-subscription.spec.ts — Pay button timeout', col: '#f87171' },
        { t: 0.92, eng: 'VERITAS', msg: 'Uploaded trace artifacts & dispatched alert to Slack #qa-alerts', col: '#60a5fa' },
      ];

      ctx.font = '400 12.5px "JetBrains Mono", monospace';
      let lineY = vy + 214;
      streamLogs.forEach((log) => {
        if (localT >= log.t) {
          ctx.fillStyle = '#475569';
          ctx.fillText('09:42:' + String(Math.floor(18 + log.t * 40)).padStart(2, '0'), vx + 38, lineY);
          ctx.fillStyle = '#60a5fa';
          ctx.fillText(log.eng.padEnd(11, ' '), vx + 114, lineY);
          ctx.fillStyle = log.col;
          ctx.fillText(log.msg, vx + 212, lineY);
          lineY += 28;
        }
      });
    }

    // --- SCENE 2: Failure Traces & Captured Screenshots ---
    else if (chapterIdx === 2) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Failure Trace Inspector & Visual Artifacts', vx, vy + 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText('Inspect stack traces, command steps, and captured screenshots, then file Jira bugs in one click.', vx, vy + 46);

      // Left diagnostic panel
      drawRoundedRect(ctx, vx, vy + 70, 440, 396, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.fillStyle = '#f87171';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('✕ FAILED · WebKit Safari · 14.8s', vx + 20, vy + 100);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Annual Pro plan checkout with coupon code', vx + 20, vy + 126);

      // Assertion box
      drawRoundedRect(ctx, vx + 20, vy + 144, 400, 92, 8);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
      ctx.stroke();
      ctx.fillStyle = '#fca5a5';
      ctx.font = '400 11.5px "JetBrains Mono", monospace';
      ctx.fillText('TimeoutError: locator.click() 10000ms exceeded', vx + 32, vy + 170);
      ctx.fillText('waiting for button[data-testid="pay-submit-btn"]', vx + 32, vy + 190);
      ctx.fillText('at checkout.page.ts:118:24', vx + 32, vy + 214);

      // Step timeline
      const steps = [
        { cmd: 'page.goto("/billing/checkout")', ms: '640ms', ok: true },
        { cmd: 'locator("#coupon-input").fill("ANNUAL20")', ms: '120ms', ok: true },
        { cmd: 'expect(".total-due").toHaveText("$375.84")', ms: '185ms', ok: true },
        { cmd: 'locator("[data-testid=pay-submit]").click()', ms: '10015ms', ok: false },
      ];
      steps.forEach((st, idx) => {
        const sy = vy + 264 + idx * 36;
        ctx.fillStyle = st.ok ? '#34d399' : '#f87171';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(st.ok ? '✓' : '✕', vx + 22, sy);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(st.cmd, vx + 40, sy);
        ctx.fillStyle = '#64748b';
        ctx.fillText(st.ms, vx + 362, sy);
      });

      // File Jira Bug button highlight
      drawRoundedRect(ctx, vx + 20, vy + 412, 166, 36, 7);
      ctx.fillStyle = localT > 0.65 ? '#2563eb' : '#1e293b';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 12px "DM Sans", sans-serif';
      ctx.fillText(localT > 0.72 ? '✓ Linked ENG-2841' : 'File Jira Bug →', vx + 38, vy + 435);

      // Right visual captures (Playwright + Appium real generated screenshots)
      drawRoundedRect(ctx, vx + 460, vy + 70, 468, 396, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      const showingMobile = localT > 0.5;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 12px "DM Sans", sans-serif';
      ctx.fillText(
        showingMobile
          ? 'Captured Artifact · Appium iPhone 16 Pro (iOS 18.2)'
          : 'Captured Artifact · Playwright WebKit Safari (1440×900)',
        vx + 480,
        vy + 98
      );

      if (!showingMobile && pwImgRef.current) {
        ctx.save();
        drawRoundedRect(ctx, vx + 480, vy + 114, 428, 250, 8);
        ctx.clip();
        ctx.drawImage(pwImgRef.current, vx + 480, vy + 114, 428, 250);
        ctx.restore();
        // Highlight failing button zone
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(vx + 558, vy + 318, 174, 24);
      } else if (showingMobile && apImgRef.current) {
        ctx.save();
        drawRoundedRect(ctx, vx + 584, vy + 114, 220, 326, 8);
        ctx.clip();
        ctx.drawImage(apImgRef.current, vx + 584, vy + 114, 220, 326);
        ctx.restore();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(vx + 620, vy + 372, 148, 28);
      }
    }

    // --- SCENE 3: CI/CD Pipelines & Automated Reporting ---
    else if (chapterIdx === 3) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('CI/CD Pipeline Generator & Automated Exports', vx, vy + 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText('Generate sharded GitHub Actions / GitLab / Jenkins YAML and download JUnit XML, HTML, CSV, or JSON.', vx, vy + 46);

      // Left YAML Panel
      drawRoundedRect(ctx, vx, vy + 70, 540, 396, 10);
      ctx.fillStyle = '#020617';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('veritas-ci.yml · GitHub Actions · 4 Parallel Shards', vx + 20, vy + 98);

      const yamlLines = [
        'name: Veritas Cross-Platform Automation',
        'on: [push, pull_request]',
        'jobs:',
        '  playwright-web:',
        '    runs-on: ubuntu-latest',
        '    strategy:',
        '      matrix: { shard: [1/4, 2/4, 3/4, 4/4] }',
        '    steps:',
        '      - run: npx playwright test --shard=${{ matrix.shard }}',
        '  appium-mobile:',
        '    runs-on: macos-15',
        '    steps:',
        '      - run: npx veritas-runner --engine appium --junit-out',
      ];
      const visibleLines = Math.max(3, Math.ceil(localT * yamlLines.length * 1.3));
      ctx.font = '400 12px "JetBrains Mono", monospace';
      yamlLines.slice(0, visibleLines).forEach((line, idx) => {
        ctx.fillStyle = line.trim().startsWith('-') ? '#34d399' : line.includes(':') ? '#e2e8f0' : '#94a3b8';
        ctx.fillText(line, vx + 20, vy + 132 + idx * 24);
      });

      // Right Export Formats Grid
      const exports = [
        { title: 'HTML Summary', desc: 'Printable executive QA digest', at: 0.2 },
        { title: 'JUnit XML', desc: 'Native CI test parser format', at: 0.4 },
        { title: 'CSV Metrics', desc: 'Spreadsheet & BI analytics', at: 0.6 },
        { title: 'JSON Payload', desc: 'Full structured trace schema', at: 0.8 },
      ];
      exports.forEach((ex, i) => {
        const ey = vy + 70 + i * 102;
        const active = localT >= ex.at;
        drawRoundedRect(ctx, vx + 560, ey, 368, 88, 10);
        ctx.fillStyle = active ? '#131f38' : '#111827';
        ctx.fill();
        ctx.strokeStyle = active ? '#2563eb' : '#1e293b';
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(ex.title, vx + 580, ey + 36);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '400 12px "DM Sans", sans-serif';
        ctx.fillText(ex.desc, vx + 580, ey + 58);

        ctx.fillStyle = active ? '#34d399' : '#64748b';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(active ? '✓ Ready' : 'Download', vx + 848, ey + 48);
      });
    }

    // --- SCENE 4: Slack Alerts & Jira Tracking ---
    else if (chapterIdx === 4) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Real-Time Slack Alerts & Jira Defect Workflow', vx, vy + 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText('Dispatch failure notifications to Slack channels and sync bug resolutions in Jira.', vx, vy + 46);

      // Left Slack Dispatch Card
      drawRoundedRect(ctx, vx, vy + 74, 444, 390, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Slack Webhook Feed', vx + 20, vy + 106);

      const dispatches = [
        { ch: '#qa-alerts', st: 'FAILED', col: '#f87171', title: 'Build #4821 — Release 4.18 Regression', sub: '144/148 passed · Linked ENG-2841 & MOB-1409', at: 0.05 },
        { ch: '#mobile-releases', st: 'WARNING', col: '#fbbf24', title: 'Build #4819 — Nightly Device Farm', sub: '3 flaky retries on Pixel 9 Pro & Galaxy S24', at: 0.32 },
        { ch: '#web-platform-ci', st: 'PASSED', col: '#34d399', title: 'Build #4822 — Checkout Hotfix Verified', sub: '64/64 Playwright specs passed in 91s', at: 0.62 },
      ];

      dispatches.forEach((d, idx) => {
        if (localT < d.at) return;
        const dy = vy + 132 + idx * 108;
        drawRoundedRect(ctx, vx + 18, dy, 408, 94, 8);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.stroke();

        ctx.fillStyle = '#93c5fd';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(d.ch, vx + 32, dy + 26);
        ctx.fillStyle = d.col;
        ctx.fillText(d.st, vx + 340, dy + 26);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 13px "DM Sans", sans-serif';
        ctx.fillText(d.title, vx + 32, dy + 52);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '400 12px "DM Sans", sans-serif';
        ctx.fillText(d.sub, vx + 32, dy + 74);
      });

      // Right Jira Issues Tracker
      drawRoundedRect(ctx, vx + 464, vy + 74, 464, 390, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Linked Jira Defects', vx + 484, vy + 106);

      const issues = [
        { key: 'ENG-2841', desc: 'WebKit pay button disabled after coupon', status: localT > 0.7 ? 'Resolved' : 'In Progress', owner: 'Elena Vance' },
        { key: 'MOB-1409', desc: 'iOS 18.2 FaceID transfer 504 timeout', status: localT > 0.45 ? 'In Progress' : 'Open', owner: 'David Okafor' },
        { key: 'MOB-1398', desc: 'Android cold-start deep link flake', status: 'In Progress', owner: 'Sofia Morales' },
        { key: 'ENG-2812', desc: 'Firefox CSV modal viewport clip', status: 'Resolved', owner: 'Priya Nair' },
      ];

      issues.forEach((iss, idx) => {
        const iy = vy + 136 + idx * 80;
        drawRoundedRect(ctx, vx + 482, iy, 428, 66, 8);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.stroke();

        ctx.fillStyle = '#60a5fa';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(iss.key, vx + 498, iy + 26);

        ctx.fillStyle = iss.status === 'Resolved' ? '#34d399' : iss.status === 'In Progress' ? '#fbbf24' : '#f87171';
        ctx.fillText(iss.status, vx + 812, iy + 26);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '500 12.5px "DM Sans", sans-serif';
        ctx.fillText(iss.desc, vx + 498, iy + 48);
      });
    }

    // --- SCENE 5: Custom Analytics & Compliance Audit Logs ---
    else {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Custom Quality Analytics & Compliance Audit Logs', vx, vy + 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText('Reorder team KPI widgets across 7D–90D windows and export SOC2 / ISO-27001 audit trails.', vx, vy + 46);

      // Top Chart Widget
      drawRoundedRect(ctx, vx, vy + 70, vw, 210, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Cross-Platform Pass Rate Trend (Playwright 98.6% · Appium 95.9%)', vx + 20, vy + 100);

      const pwPts = [95.2, 96.4, 97.1, 97.9, 98.4, 98.8, 98.6];
      const apPts = [90.8, 92.1, 93.4, 94.0, 95.2, 96.1, 95.9];
      const drawSteps = Math.max(2, Math.ceil(localT * pwPts.length * 1.5));
      const chartX = vx + 40;
      const chartY = vy + 250;
      const chartW = vw - 80;
      const chartH = 120;

      // Grid lines
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.moveTo(chartX, chartY - g * 50);
        ctx.lineTo(chartX + chartW, chartY - g * 50);
        ctx.stroke();
      }

      const drawSeries = (pts: number[], color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const count = Math.min(pts.length, drawSteps);
        for (let i = 0; i < count; i++) {
          const px = chartX + (i / (pts.length - 1)) * chartW;
          const py = chartY - ((pts[i] - 88) / 12) * chartH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };
      drawSeries(pwPts, '#3b82f6');
      drawSeries(apPts, '#22c55e');

      // Bottom Audit Log Panel
      drawRoundedRect(ctx, vx, vy + 298, vw, 168, 10);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.fillStyle = '#34d399';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('✓ SOC2 Type II & ISO-27001 Immutable Audit Ledger', vx + 20, vy + 328);

      const audits = [
        { ts: '09:47:02', actor: 'Automation Engine', act: 'Auto-created Jira defect MOB-1409', ref: 'SOC2-CC7.2' },
        { ts: '09:45:56', actor: 'Slack Worker', act: 'Dispatched failure alert to #qa-alerts', ref: 'SOC2-CC7.3' },
        { ts: '09:42:18', actor: 'Kenji Takahashi', act: 'Updated Appium XCUITest timeout capabilities', ref: 'SOC2-CC6.1' },
      ];
      ctx.font = '400 12px "JetBrains Mono", monospace';
      audits.forEach((a, idx) => {
        const ay = vy + 362 + idx * 32;
        ctx.fillStyle = '#64748b';
        ctx.fillText(a.ts, vx + 20, ay);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(a.actor, vx + 116, ay);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(a.act, vx + 296, ay);
        ctx.fillStyle = '#60a5fa';
        ctx.fillText(a.ref, vx + vw - 110, ay);
      });
    }
  }, []);

  useEffect(() => {
    drawFrame(currentTime);
  }, [currentTime, drawFrame]);

  const handleTogglePlay = () => {
    if (currentTime >= TOTAL_DURATION) {
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleSeek = (sec: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, sec));
    lastSpokenChapterRef.current = null;
    setCurrentTime(clamped);
  };

  const handleSelectChapter = (chapter: VideoChapter) => {
    lastSpokenChapterRef.current = null;
    setCurrentTime(chapter.startSec);
    setIsPlaying(true);
  };

  const handleStepChapter = (delta: -1 | 1) => {
    const idx = WALKTHROUGH_CHAPTERS.findIndex((c) => c.id === currentChapter.id);
    const nextIdx = Math.max(0, Math.min(WALKTHROUGH_CHAPTERS.length - 1, idx + delta));
    handleSelectChapter(WALKTHROUGH_CHAPTERS[nextIdx]);
  };

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const cycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  return (
    <section
      aria-label="Full Product Walkthrough Video"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      <div className="grid grid-cols-1 xl:grid-cols-12">
        {/* Video Viewport Column */}
        <div ref={containerRef} className="xl:col-span-8 relative bg-slate-950 flex flex-col justify-between">
          <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              onClick={handleTogglePlay}
              className="w-full h-full object-contain cursor-pointer block"
              aria-label="Veritas Suite full walkthrough video canvas"
            />

            {/* Center Play Overlay when paused */}
            {!isPlaying && (
              <div
                onClick={handleTogglePlay}
                className="absolute inset-0 bg-slate-950/35 flex flex-col items-center justify-center gap-3 cursor-pointer transition-opacity"
              >
                <button
                  type="button"
                  aria-label={currentTime >= TOTAL_DURATION ? 'Replay guide video' : 'Play full guide video'}
                  className="w-16 h-16 rounded-full bg-blue-700 hover:bg-blue-600 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {currentTime >= TOTAL_DURATION ? (
                    <RotateCcw className="w-7 h-7" />
                  ) : (
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  )}
                </button>
                <div className="text-center px-4">
                  <p className="text-sm font-display font-semibold text-white">
                    {currentTime >= TOTAL_DURATION
                      ? 'Replay Full Walkthrough (01:30)'
                      : 'Play Full Veritas Suite Walkthrough (01:30)'}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    6 chapters · Playwright, Appium, CI/CD, Slack, Jira & Compliance
                  </p>
                </div>
              </div>
            )}

            {/* Synchronized Closed Captions with measured contrast scrim */}
            {showCaptions && (
              <div className="pointer-events-none absolute inset-x-0 bottom-14 px-4 sm:px-8 flex justify-center">
                <p className="max-w-2xl rounded-lg bg-slate-950/85 border border-slate-800/80 px-3.5 py-2 text-center text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {currentChapter.caption}
                </p>
              </div>
            )}

            {/* Bottom Video Controls Bar */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pt-6 pb-2.5 px-3 sm:px-4 space-y-2">
              {/* Interactive Scrubber with Chapter Markers */}
              <div className="relative flex items-center group">
                <input
                  type="range"
                  min={0}
                  max={TOTAL_DURATION}
                  step={0.2}
                  value={currentTime}
                  aria-label="Seek walkthrough video timeline"
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="w-full h-1.5 accent-blue-500 cursor-pointer bg-slate-700 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-slate-200">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    className="p-1.5 rounded hover:bg-slate-800 text-white"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepChapter(-1)}
                    aria-label="Previous chapter"
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepChapter(1)}
                    aria-label="Next chapter"
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <span className="font-mono text-xs tabular-nums text-slate-300 ml-1 whitespace-nowrap">
                    {formatClock(currentTime)} / {formatClock(TOTAL_DURATION)}
                  </span>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    aria-label={voiceEnabled ? 'Mute voice narration' : 'Enable voice narration'}
                    title={voiceEnabled ? 'Voice narration on' : 'Voice narration muted'}
                    className={`p-1.5 rounded hover:bg-slate-800 ${
                      voiceEnabled ? 'text-blue-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCaptions((v) => !v)}
                    aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
                    title="Toggle captions"
                    className={`p-1.5 rounded hover:bg-slate-800 ${
                      showCaptions ? 'text-blue-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Captions className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={cycleSpeed}
                    aria-label="Change playback speed"
                    className="px-2 py-1 rounded hover:bg-slate-800 font-mono text-xs text-slate-300 hover:text-white tabular-nums"
                  >
                    {playbackRate}x
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Synchronized Chapter Playlist Column */}
        <div className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between bg-white dark:bg-slate-900">
          <div>
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  Video Chapters
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Jump directly to any workflow segment
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                01:30
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {WALKTHROUGH_CHAPTERS.map((chap) => {
                const isActive = chap.id === currentChapter.id;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => handleSelectChapter(chap)}
                    className={`w-full text-left px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                      isActive
                        ? 'bg-blue-50/70 dark:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium truncate ${
                          isActive
                            ? 'text-blue-800 dark:text-blue-300 font-semibold'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {chap.title}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {formatClock(chap.startSec)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chapter Direct Launch Bar */}
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
              Now showing: <span className="font-medium text-slate-900 dark:text-slate-100">{currentChapter.shortTitle}</span>
            </span>
            <button
              type="button"
              disabled={currentChapter.target === 'run-modal' && isRunningLive}
              onClick={() =>
                currentChapter.target === 'run-modal'
                  ? onOpenRunModal()
                  : onNavigate(currentChapter.target)
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <span>{currentChapter.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
