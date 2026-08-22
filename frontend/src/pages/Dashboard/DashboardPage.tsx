import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, Column } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Expense, Category, ExpenseSummary } from '../../types';

export interface DashboardPageProps {
  expenses: Expense[];
  categories: Category[];
  summary: ExpenseSummary;
  isLoading: boolean;
  onAddExpense: () => void;
  onViewAllExpenses: () => void;
  onManageCategories: () => void;
  onEditExpense: (expense: Expense) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  expenses,
  categories,
  summary,
  isLoading,
  onAddExpense,
  onViewAllExpenses,
  onManageCategories,
  onEditExpense,
}) => {
  const categoryMap = new Map<number, Category>();
  categories.forEach(c => categoryMap.set(c.id, c));

  const recentExpenses = expenses.slice(0, 5);

  const columns: Column<Expense>[] = [
    {
      header: 'Expense Item',
      accessor: item => {
        const cat = categoryMap.get(item.categoryId);
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-text-primary">{item.title}</span>
            {item.description && (
              <span className="text-xs text-text-muted truncate max-w-xs">{item.description}</span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Category',
      accessor: item => {
        const cat = categoryMap.get(item.categoryId);
        return (
          <Badge colorCode={cat?.colorCode || '#818cf8'} dot size="sm">
            {cat?.name || 'Uncategorized'}
          </Badge>
        );
      },
    },
    {
      header: 'Date',
      accessor: item => (
        <span className="text-xs text-text-secondary font-medium">
          {new Date(item.expenseDate).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </span>
      ),
    },
    {
      header: 'Amount',
      align: 'right',
      accessor: item => (
        <span className="text-sm font-bold text-currency text-text-primary">
          ₹{Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-indigo-200 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              PennyPilot Core v1.0
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Financial Overview
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-lg">
              Track and optimize your daily expenditures in real-time.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={onManageCategories}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md"
            >
              Categories
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onAddExpense}
              className="bg-white text-indigo-900 hover:bg-indigo-50 border-transparent shadow-md"
              leftIcon={
                <svg className="w-4 h-4 text-indigo-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              Add Expense
            </Button>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Spend Card */}
        <Card variant="elevated" hoverable>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Total Spent</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black tracking-tight text-currency text-text-primary">
              ₹{summary.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-text-secondary mt-1">Across all logged expenses</p>
          </div>
        </Card>

        {/* Total Transactions */}
        <Card variant="elevated" hoverable>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Transactions</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black tracking-tight text-currency text-text-primary">
              {summary.totalCount}
            </div>
            <p className="text-xs text-text-secondary mt-1">Total recorded receipts</p>
          </div>
        </Card>

        {/* Average Transaction */}
        <Card variant="elevated" hoverable>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Average Spend</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black tracking-tight text-currency text-text-primary">
              ₹{summary.averageAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-text-secondary mt-1">Per transaction average</p>
          </div>
        </Card>

        {/* Largest Single Expense */}
        <Card variant="elevated" hoverable>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Highest Expense</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black tracking-tight text-currency text-text-primary">
              ₹{(summary.maxExpense ? Number(summary.maxExpense.amount) : 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-text-secondary mt-1 truncate">
              {summary.maxExpense ? summary.maxExpense.title : 'None yet'}
            </p>
          </div>
        </Card>
      </div>

      {/* Grid: Category Breakdown & Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Progress */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>Visual breakdown of expenditures</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-4 pt-2">
            {summary.categoryBreakdown.length === 0 ? (
              <p className="text-xs text-text-muted text-center py-8">No category data available.</p>
            ) : (
              summary.categoryBreakdown.slice(0, 6).map(item => (
                <div key={item.category.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.category.colorCode || '#6366F1' }}
                      />
                      <span className="text-text-primary">{item.category.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-text-primary font-mono font-bold">
                        ₹{item.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-text-muted ml-1.5 text-[11px]">({item.percentage.toFixed(1)}%)</span>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-surface-hover overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.max(item.percentage, 2)}%`,
                        backgroundColor: item.category.colorCode || '#6366F1',
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions List */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Recent Expenses</CardTitle>
              <CardDescription>Latest entries logged in your account</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onViewAllExpenses}>
              View All →
            </Button>
          </CardHeader>
          <CardContent className="flex-1 pt-1">
            <Table
              columns={columns}
              data={recentExpenses}
              keyExtractor={item => item.id}
              onRowClick={onEditExpense}
              emptyMessage="No expenses recorded yet. Add your first expense!"
              isLoading={isLoading}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
