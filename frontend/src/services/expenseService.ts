import api from '../api/axios';
import { Expense, ExpenseFormData, ExpenseFilter, ExpenseSummary, Category } from '../types';
import { categoryService } from './categoryService';

const LOCAL_STORAGE_KEY = 'pennypilot_expenses';

const INITIAL_EXPENSES: Expense[] = [
  {
    id: 101,
    title: 'Supermarket Grocery Run',
    amount: 3450.00,
    categoryId: 1,
    expenseDate: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    description: 'Weekly organic veggies, milk, fruits, and bread',
    createdAt: new Date().toISOString(),
  },
  {
    id: 102,
    title: 'Monthly Metro Pass & Fuel',
    amount: 1850.50,
    categoryId: 2,
    expenseDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    description: 'Metro smartcard recharge and petrol',
    createdAt: new Date().toISOString(),
  },
  {
    id: 103,
    title: 'High-Speed Fiber Internet Bill',
    amount: 1199.00,
    categoryId: 4,
    expenseDate: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    description: 'Airtel broadband 200Mbps monthly cycle',
    createdAt: new Date().toISOString(),
  },
  {
    id: 104,
    title: 'Ergonomic Desk Accessories',
    amount: 4299.00,
    categoryId: 3,
    expenseDate: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
    description: 'Laptop stand and wrist rest from Amazon',
    createdAt: new Date().toISOString(),
  },
  {
    id: 105,
    title: 'Weekend Cinema & Snacks',
    amount: 980.00,
    categoryId: 6,
    expenseDate: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    description: 'IMAX Movie tickets & popcorn combo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 106,
    title: 'Pharmacy Vitamins & Supplements',
    amount: 1450.00,
    categoryId: 5,
    expenseDate: new Date(Date.now() - 86400000 * 7).toISOString().split('T')[0],
    description: 'Multivitamins & Omega-3 capsules',
    createdAt: new Date().toISOString(),
  },
];

const getLocalExpenses = (): Expense[] => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_EXPENSES));
    return INITIAL_EXPENSES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_EXPENSES;
  }
};

const saveLocalExpenses = (expenses: Expense[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(expenses));
};

export const expenseService = {
  async getExpenses(filter?: ExpenseFilter): Promise<Expense[]> {
    try {
      const params: Record<string, any> = {};
      if (filter?.categoryId && filter.categoryId !== 'ALL') {
        params.categoryId = filter.categoryId;
      }
      if (filter?.startDate) params.fromDate = filter.startDate;
      if (filter?.endDate) params.toDate = filter.endDate;

      const response = await api.get<Expense[]>('/v1/expenses', { params });
      if (response.data && Array.isArray(response.data)) {
        saveLocalExpenses(response.data);
        return this.applyLocalFilter(response.data, filter);
      }
      return this.applyLocalFilter(getLocalExpenses(), filter);
    } catch {
      return this.applyLocalFilter(getLocalExpenses(), filter);
    }
  },

  applyLocalFilter(expenses: Expense[], filter?: ExpenseFilter): Expense[] {
    let result = [...expenses];
    if (filter?.categoryId && filter.categoryId !== 'ALL') {
      const catId = Number(filter.categoryId);
      result = result.filter(e => e.categoryId === catId);
    }
    if (filter?.startDate) {
      result = result.filter(e => e.expenseDate >= filter.startDate!);
    }
    if (filter?.endDate) {
      result = result.filter(e => e.expenseDate <= filter.endDate!);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase().trim();
      result = result.filter(
        e => e.title.toLowerCase().includes(q) || (e.description && e.description.toLowerCase().includes(q))
      );
    }
    // Sort descending by date, then id
    return result.sort((a, b) => {
      const dateDiff = new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime();
      return dateDiff !== 0 ? dateDiff : b.id - a.id;
    });
  },

  async createExpense(data: ExpenseFormData): Promise<Expense> {
    const payload = {
      title: data.title.trim(),
      amount: Number(data.amount),
      categoryId: Number(data.categoryId),
      expenseDate: data.expenseDate,
      description: data.description?.trim() || '',
    };

    try {
      const response = await api.post<Expense>('/v1/expenses', payload);
      const local = getLocalExpenses();
      local.unshift(response.data);
      saveLocalExpenses(local);
      return response.data;
    } catch {
      const newExpense: Expense = {
        id: Date.now(),
        ...payload,
        createdAt: new Date().toISOString(),
      };
      const local = getLocalExpenses();
      local.unshift(newExpense);
      saveLocalExpenses(local);
      return newExpense;
    }
  },

  async updateExpense(id: number, data: Partial<ExpenseFormData>): Promise<Expense> {
    const payload: Partial<Expense> = {};
    if (data.title !== undefined) payload.title = data.title.trim();
    if (data.amount !== undefined) payload.amount = Number(data.amount);
    if (data.categoryId !== undefined) payload.categoryId = Number(data.categoryId);
    if (data.expenseDate !== undefined) payload.expenseDate = data.expenseDate;
    if (data.description !== undefined) payload.description = data.description.trim();

    try {
      const response = await api.put<Expense>(`/v1/expenses/${id}`, payload);
      const local = getLocalExpenses();
      const index = local.findIndex(e => e.id === id);
      if (index !== -1) {
        local[index] = response.data;
        saveLocalExpenses(local);
      }
      return response.data;
    } catch {
      const local = getLocalExpenses();
      const index = local.findIndex(e => e.id === id);
      if (index === -1) throw new Error('Expense not found');
      const updated = {
        ...local[index],
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      local[index] = updated;
      saveLocalExpenses(local);
      return updated;
    }
  },

  async deleteExpense(id: number): Promise<void> {
    try {
      await api.delete(`/v1/expenses/${id}`);
      const local = getLocalExpenses().filter(e => e.id !== id);
      saveLocalExpenses(local);
    } catch {
      const local = getLocalExpenses().filter(e => e.id !== id);
      saveLocalExpenses(local);
    }
  },

  calculateSummary(expenses: Expense[], categories: Category[]): ExpenseSummary {
    const totalAmount = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    const totalCount = expenses.length;
    const averageAmount = totalCount > 0 ? totalAmount / totalCount : 0;
    
    let maxExpense: Expense | undefined = undefined;
    if (expenses.length > 0) {
      maxExpense = expenses.reduce((prev, current) => 
        (Number(prev.amount) > Number(current.amount)) ? prev : current
      );
    }

    const categoryMap = new Map<number, { amount: number; count: number }>();
    expenses.forEach(e => {
      const prev = categoryMap.get(e.categoryId) || { amount: 0, count: 0 };
      categoryMap.set(e.categoryId, {
        amount: prev.amount + Number(e.amount || 0),
        count: prev.count + 1,
      });
    });

    const categoryBreakdown = categories.map(category => {
      const data = categoryMap.get(category.id) || { amount: 0, count: 0 };
      return {
        category,
        totalAmount: data.amount,
        count: data.count,
        percentage: totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0,
      };
    }).filter(item => item.count > 0 || item.category.isActive)
      .sort((a, b) => b.totalAmount - a.totalAmount);

    return {
      totalAmount,
      totalCount,
      averageAmount,
      maxExpense,
      categoryBreakdown,
    };
  }
};
