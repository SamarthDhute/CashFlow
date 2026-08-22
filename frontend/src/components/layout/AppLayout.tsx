import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { NavigationTab } from '../../types';

export interface AppLayoutProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  onQuickAddExpense: () => void;
  expenseCount?: number;
  categoryCount?: number;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeTab,
  onSelectTab,
  onQuickAddExpense,
  expenseCount = 0,
  categoryCount = 0,
  children,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const tabTitles: Record<NavigationTab, string> = {
    dashboard: 'Financial Dashboard',
    expenses: 'Expense Management',
    categories: 'Expense Categories',
    reports: 'Financial Analytics',
  };

  return (
    <div className="min-h-screen bg-surface-bg flex flex-row">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        expenseCount={expenseCount}
        categoryCount={categoryCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar
          activeTabTitle={tabTitles[activeTab]}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onQuickAddExpense={onQuickAddExpense}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};
