export interface Category {
  id: number;
  name: string;
  description?: string;
  colorCode?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Expense {
  id: number;
  title: string;
  amount: number;
  categoryId: number;
  category?: Category;
  expenseDate: string; // YYYY-MM-DD
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExpenseFormData {
  title: string;
  amount: string | number;
  categoryId: string | number;
  expenseDate: string;
  description?: string;
}

export interface CategoryFormData {
  name: string;
  description?: string;
  colorCode: string;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface ExpenseFilter {
  categoryId?: number | 'ALL';
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface ExpenseSummary {
  totalAmount: number;
  totalCount: number;
  averageAmount: number;
  maxExpense?: Expense;
  categoryBreakdown: {
    category: Category;
    totalAmount: number;
    count: number;
    percentage: number;
  }[];
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastNotification {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type NavigationTab = 'dashboard' | 'expenses' | 'categories' | 'reports';
