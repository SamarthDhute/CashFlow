import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { ExpensesPage } from './pages/Expenses/ExpensesPage';
import { CategoriesPage } from './pages/Categories/CategoriesPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { ExpenseFormModal } from './components/expenses/ExpenseFormModal';
import { CategoryFormModal } from './components/categories/CategoryFormModal';
import { useCategories } from './hooks/useCategories';
import { useExpenses } from './hooks/useExpenses';
import { NavigationTab, Expense, Category, ExpenseFormData, CategoryFormData } from './types';
import { LoadingScreen } from './components/ui/LoadingState';

const MainApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');

  // Modal states
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);

  // Data hooks
  const {
    categories,
    isLoading: isCategoriesLoading,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  const {
    expenses,
    filter,
    summary,
    isLoading: isExpensesLoading,
    updateFilter,
    resetFilter,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useExpenses(categories);

  // Expense modal handlers
  const handleOpenAddExpense = () => {
    setExpenseToEdit(null);
    setIsExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: Expense) => {
    setExpenseToEdit(expense);
    setIsExpenseModalOpen(true);
  };

  const handleExpenseSubmit = async (data: ExpenseFormData) => {
    if (expenseToEdit) {
      await updateExpense(expenseToEdit.id, data);
    } else {
      await addExpense(data);
    }
  };

  // Category modal handlers
  const handleOpenAddCategory = () => {
    setCategoryToEdit(null);
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (category: Category) => {
    setCategoryToEdit(category);
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (data: CategoryFormData) => {
    if (categoryToEdit) {
      await updateCategory(categoryToEdit.id, data);
    } else {
      await addCategory(data);
    }
  };

  const handleToggleCategoryActive = async (category: Category) => {
    await updateCategory(category.id, { isActive: !category.isActive });
  };

  const isLoadingInitial = isCategoriesLoading && categories.length === 0;

  return (
    <AppLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onQuickAddExpense={handleOpenAddExpense}
      expenseCount={expenses.length}
      categoryCount={categories.length}
    >
      {isLoadingInitial ? (
        <LoadingScreen message="Initializing PennyPilot..." />
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <DashboardPage
              expenses={expenses}
              categories={categories}
              summary={summary}
              isLoading={isExpensesLoading}
              onAddExpense={handleOpenAddExpense}
              onViewAllExpenses={() => setActiveTab('expenses')}
              onManageCategories={() => setActiveTab('categories')}
              onEditExpense={handleOpenEditExpense}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesPage
              expenses={expenses}
              categories={categories}
              filter={filter}
              summary={summary}
              isLoading={isExpensesLoading}
              onUpdateFilter={updateFilter}
              onResetFilter={resetFilter}
              onAddExpense={handleOpenAddExpense}
              onEditExpense={handleOpenEditExpense}
              onDeleteExpense={deleteExpense}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesPage
              categories={categories}
              expenses={expenses}
              isLoading={isCategoriesLoading}
              onAddCategory={handleOpenAddCategory}
              onEditCategory={handleOpenEditCategory}
              onDeleteCategory={deleteCategory}
              onToggleActive={handleToggleCategoryActive}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsPage
              expenses={expenses}
              categories={categories}
              summary={summary}
            />
          )}
        </>
      )}

      {/* Expense Modal */}
      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSubmit={handleExpenseSubmit}
        categories={categories}
        expenseToEdit={expenseToEdit}
      />

      {/* Category Modal */}
      <CategoryFormModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSubmit={handleCategorySubmit}
        categoryToEdit={categoryToEdit}
      />
    </AppLayout>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <MainApp />
      </ToastProvider>
    </ThemeProvider>
  );
}
