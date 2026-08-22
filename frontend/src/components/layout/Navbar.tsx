import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../ui/Button';

export interface NavbarProps {
  onOpenMobileMenu: () => void;
  onQuickAddExpense: () => void;
  activeTabTitle: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileMenu,
  onQuickAddExpense,
  activeTabTitle,
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-6 bg-surface-card/80 backdrop-blur-md border-b border-surface-border transition-colors">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
          aria-label="Open mobile navigation"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Page Context Title */}
        <div>
          <h1 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
            {activeTabTitle}
          </h1>
          <p className="hidden sm:block text-[11px] text-text-muted">
            Personal Expense Management
          </p>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5">
        {/* Theme toggle button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-surface-border bg-surface-card hover:bg-surface-hover text-text-secondary hover:text-text-primary transition-all duration-150"
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          aria-label="Toggle theme"
        >
          {isDark ? (
            <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Quick Add Expense Action */}
        <Button
          variant="primary"
          size="sm"
          onClick={onQuickAddExpense}
          leftIcon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          <span className="hidden xs:inline">Add Expense</span>
          <span className="xs:hidden">Add</span>
        </Button>
      </div>
    </header>
  );
};
