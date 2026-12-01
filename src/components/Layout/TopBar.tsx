import { Menu, Moon, Play, Sun } from 'lucide-react';
import { NavSection } from '../../types/suite';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onOpenRunModal: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isRunningLive: boolean;
}

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Live Overview',
  suites: 'Suites & Devices',
  cicd: 'CI/CD & Reports',
  integrations: 'Slack & Jira',
  analytics: 'Custom Analytics',
  audit: 'Audit Logs',
  guide: 'Usage Guide',
};

export function TopBar({
  activeSection,
  onOpenMobileMenu,
  onOpenRunModal,
  darkMode,
  onToggleDarkMode,
  isRunningLive,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-md focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Workspace
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate whitespace-nowrap">
            {SECTION_TITLES[activeSection]}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenRunModal}
          disabled={isRunningLive}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>{isRunningLive ? 'Suite Running…' : 'Run Suite'}</span>
        </button>
      </div>
    </header>
  );
}
