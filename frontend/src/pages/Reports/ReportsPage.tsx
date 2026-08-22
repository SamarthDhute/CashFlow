import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Expense, Category, ExpenseSummary } from '../../types';

export interface ReportsPageProps {
  expenses: Expense[];
  categories: Category[];
  summary: ExpenseSummary;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  expenses,
  categories,
  summary,
}) => {
  // Monthly spending groupings
  const monthlyMap = new Map<string, { total: number; count: number }>();
  expenses.forEach(e => {
    const monthKey = e.expenseDate.substring(0, 7); // YYYY-MM
    const prev = monthlyMap.get(monthKey) || { total: 0, count: 0 };
    monthlyMap.set(monthKey, {
      total: prev.total + Number(e.amount || 0),
      count: prev.count + 1,
    });
  });

  const monthlyList = Array.from(monthlyMap.entries())
    .map(([month, data]) => ({ month, ...data }))
    .sort((a, b) => b.month.localeCompare(a.month));

  const maxMonthSpend = Math.max(...monthlyList.map(m => m.total), 1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-text-primary tracking-tight">
          Analytics & Spending Reports
        </h2>
        <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
          Deep-dive analysis of your spending habits, category distribution, and timeline trends.
        </p>
      </div>

      {/* Top Level Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="elevated">
          <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Total Outflow</span>
          <div className="text-2xl font-black text-currency text-text-primary mt-2">
            ₹{summary.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-text-secondary mt-1">Cumulative expenditure</p>
        </Card>

        <Card variant="elevated">
          <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Average Ticket Size</span>
          <div className="text-2xl font-black text-currency text-text-primary mt-2">
            ₹{summary.averageAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-text-secondary mt-1">Across {summary.totalCount} transactions</p>
        </Card>

        <Card variant="elevated">
          <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Top Category</span>
          <div className="text-xl font-bold text-text-primary mt-2 truncate">
            {summary.categoryBreakdown[0] ? summary.categoryBreakdown[0].category.name : 'N/A'}
          </div>
          <p className="text-xs text-text-secondary mt-1">
            {summary.categoryBreakdown[0]
              ? `${summary.categoryBreakdown[0].percentage.toFixed(1)}% of total budget`
              : 'No transactions yet'}
          </p>
        </Card>
      </div>

      {/* Timeline Monthly Trend */}
      <Card variant="elevated">
        <CardHeader>
          <div>
            <CardTitle>Monthly Expenditure Trajectory</CardTitle>
            <CardDescription>Monthly aggregated spending bars</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {monthlyList.length === 0 ? (
            <p className="text-xs text-text-muted text-center py-6">No historical data available.</p>
          ) : (
            monthlyList.map(item => {
              const dateObj = new Date(`${item.month}-01`);
              const monthLabel = dateObj.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
              const pct = (item.total / maxMonthSpend) * 100;
              return (
                <div key={item.month} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text-primary">{monthLabel}</span>
                    <span className="font-mono text-text-primary font-bold">
                      ₹{item.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      <span className="text-text-muted font-normal ml-2">({item.count} items)</span>
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-hover overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
                      style={{ width: `${Math.max(pct, 3)}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Category Breakdown Breakdown Matrix */}
      <Card variant="elevated">
        <CardHeader>
          <div>
            <CardTitle>Category Distribution Matrix</CardTitle>
            <CardDescription>Detailed share per category</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.categoryBreakdown.map(item => (
              <div
                key={item.category.id}
                className="p-4 rounded-xl border border-surface-border bg-surface-card/60 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.category.colorCode || '#4F46E5' }}
                    />
                    <span className="text-sm font-bold text-text-primary">{item.category.name}</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-surface-hover text-text-secondary">
                    {item.percentage.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2 pt-2 border-t border-surface-border/50 flex items-center justify-between text-xs">
                  <span className="text-text-muted">{item.count} receipts</span>
                  <span className="font-mono font-bold text-text-primary">
                    ₹{item.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
