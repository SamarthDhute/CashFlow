import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table, Column } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Expense, Category, ExpenseFilter, ExpenseSummary } from '../../types';

export interface ExpensesPageProps {
  expenses: Expense[];
  categories: Category[];
  filter: ExpenseFilter;
  summary: ExpenseSummary;
  isLoading: boolean;
  onUpdateFilter: (filter: Partial<ExpenseFilter>) => void;
  onResetFilter: () => void;
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: number, title: string) => Promise<void>;
}

export const ExpensesPage: React.FC<ExpensesPageProps> = ({
  expenses,
  categories,
  filter,
  summary,
  isLoading,
  onUpdateFilter,
  onResetFilter,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) => {
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoryMap = new Map<number, Category>();
  categories.forEach(c => categoryMap.set(c.id, c));

  const categoryOptions = [
    { value: 'ALL', label: 'All Categories' },
    ...categories.map(c => ({
      value: c.id,
      label: c.name,
      colorCode: c.colorCode,
    })),
  ];

  const handleDeleteConfirm = async () => {
    if (!expenseToDelete) return;
    try {
      setIsDeleting(true);
      await onDeleteExpense(expenseToDelete.id, expenseToDelete.title);
      setExpenseToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<Expense>[] = [
    {
      header: 'Title & Notes',
      accessor: item => {
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-text-primary">{item.title}</span>
            {item.description && (
              <span className="text-xs text-text-muted line-clamp-1">{item.description}</span>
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
      header: 'Amount (₹)',
      align: 'right',
      accessor: item => (
        <span className="text-sm font-bold text-currency text-text-primary">
          ₹{Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      accessor: item => (
        <div className="flex items-center justify-end gap-1.5" onClick={e => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditExpense(item)}
            className="p-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
            title="Edit Expense"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpenseToDelete(item)}
            className="p-1.5 text-text-muted hover:text-rose-600 dark:hover:text-rose-400"
            title="Delete Expense"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
        </div>
      ),
    },
  ];

  const hasActiveFilters =
    (filter.categoryId && filter.categoryId !== 'ALL') ||
    filter.startDate ||
    filter.endDate ||
    filter.search;

  return (
    <div className="space-y-6">
      {/* Page Header with Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-text-primary tracking-tight">
            Expenses
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            View, filter, and manage your complete expense logs.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={onAddExpense}
          leftIcon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          Add New Expense
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <Card variant="default">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            placeholder="Search by title or notes..."
            value={filter.search || ''}
            onChange={e => onUpdateFilter({ search: e.target.value })}
            leftElement={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />

          <Select
            options={categoryOptions}
            value={filter.categoryId || 'ALL'}
            onChange={e => onUpdateFilter({ categoryId: e.target.value === 'ALL' ? 'ALL' : Number(e.target.value) })}
          />

          <Input
            type="date"
            placeholder="From Date"
            value={filter.startDate || ''}
            onChange={e => onUpdateFilter({ startDate: e.target.value })}
          />

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Input
                type="date"
                placeholder="To Date"
                value={filter.endDate || ''}
                onChange={e => onUpdateFilter({ endDate: e.target.value })}
              />
            </div>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="md"
                onClick={onResetFilter}
                className="shrink-0 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="Reset all filters"
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Filter KPI Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-surface-border text-xs text-text-secondary">
          <div className="flex items-center gap-4">
            <span>
              Showing <strong className="text-text-primary">{expenses.length}</strong> items
            </span>
            <span>
              Filtered Total:{' '}
              <strong className="text-text-primary text-sm font-mono">
                ₹{summary.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </span>
          </div>
          {hasActiveFilters && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold">
              Active Filters Applied
            </span>
          )}
        </div>
      </Card>

      {/* Expenses Table */}
      <Table
        columns={columns}
        data={expenses}
        keyExtractor={item => item.id}
        onRowClick={onEditExpense}
        emptyMessage="No expenses match your active filters. Try adjusting your query."
        isLoading={isLoading}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(expenseToDelete)}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expenseToDelete?.title}" for ₹${Number(expenseToDelete?.amount || 0).toLocaleString('en-IN')}? This action cannot be undone.`}
        confirmLabel="Delete Record"
        isLoading={isDeleting}
      />
    </div>
  );
};
