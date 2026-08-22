import { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, ExpenseFormData, ExpenseFilter, ExpenseSummary, Category } from '../types';
import { expenseService } from '../services/expenseService';
import { useToast } from '../context/ToastContext';

export const useExpenses = (categories: Category[] = []) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<ExpenseFilter>({
    categoryId: 'ALL',
    startDate: '',
    endDate: '',
    search: '',
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const fetchExpenses = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await expenseService.getExpenses(filter);
      setExpenses(data);
    } catch (err: any) {
      const msg = err?.message || 'Failed to load expenses';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = async (data: ExpenseFormData): Promise<Expense> => {
    try {
      const created = await expenseService.createExpense(data);
      setExpenses(prev => [created, ...prev]);
      toast.success(`Expense "${created.title}" of ₹${Number(created.amount).toLocaleString('en-IN')} added.`);
      return created;
    } catch (err: any) {
      const msg = err?.message || 'Failed to add expense';
      toast.error(msg);
      throw err;
    }
  };

  const updateExpense = async (id: number, data: Partial<ExpenseFormData>): Promise<Expense> => {
    try {
      const updated = await expenseService.updateExpense(id, data);
      setExpenses(prev => prev.map(e => (e.id === id ? updated : e)));
      toast.success(`Expense "${updated.title}" updated successfully.`);
      return updated;
    } catch (err: any) {
      const msg = err?.message || 'Failed to update expense';
      toast.error(msg);
      throw err;
    }
  };

  const deleteExpense = async (id: number, expenseTitle: string): Promise<void> => {
    try {
      await expenseService.deleteExpense(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
      toast.success(`Expense "${expenseTitle}" deleted.`);
    } catch (err: any) {
      const msg = err?.message || 'Failed to delete expense';
      toast.error(msg);
      throw err;
    }
  };

  const summary: ExpenseSummary = useMemo(() => {
    return expenseService.calculateSummary(expenses, categories);
  }, [expenses, categories]);

  const updateFilter = (newFilter: Partial<ExpenseFilter>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
  };

  const resetFilter = () => {
    setFilter({
      categoryId: 'ALL',
      startDate: '',
      endDate: '',
      search: '',
    });
  };

  return {
    expenses,
    filter,
    summary,
    isLoading,
    error,
    refetch: fetchExpenses,
    updateFilter,
    resetFilter,
    addExpense,
    updateExpense,
    deleteExpense,
  };
};
