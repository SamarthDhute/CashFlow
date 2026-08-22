import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Category, Expense } from '../../types';

export interface CategoriesPageProps {
  categories: Category[];
  expenses: Expense[];
  isLoading: boolean;
  onAddCategory: () => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (id: number, name: string) => Promise<void>;
  onToggleActive: (category: Category) => Promise<void>;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  expenses,
  isLoading,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onToggleActive,
}) => {
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Calculate expense count and total spend per category
  const categoryStats = new Map<number, { count: number; total: number }>();
  expenses.forEach(e => {
    const prev = categoryStats.get(e.categoryId) || { count: 0, total: 0 };
    categoryStats.set(e.categoryId, {
      count: prev.count + 1,
      total: prev.total + Number(e.amount || 0),
    });
  });

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;
    try {
      setIsDeleting(true);
      await onDeleteCategory(categoryToDelete.id, categoryToDelete.name);
      setCategoryToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const getDependentCount = (catId: number): number => {
    return categoryStats.get(catId)?.count || 0;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-text-primary tracking-tight">
            Categories Management
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Organize and customize spending buckets, colors, and active statuses.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={onAddCategory}
          leftIcon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          Add New Category
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map(cat => {
          const stats = categoryStats.get(cat.id) || { count: 0, total: 0 };
          return (
            <Card
              key={cat.id}
              variant="elevated"
              hoverable
              className={`flex flex-col justify-between border-t-4 transition-all ${
                !cat.isActive ? 'opacity-70 bg-surface-card/60' : ''
              }`}
              style={{ borderTopColor: cat.colorCode || '#4F46E5' }}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: cat.colorCode || '#4F46E5' }}
                    />
                    <h3 className="text-base font-bold text-text-primary">{cat.name}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {cat.isDefault && (
                      <Badge size="sm" variant="info">
                        Default
                      </Badge>
                    )}
                    <Badge size="sm" variant={cat.isActive ? 'success' : 'default'} dot>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <p className="text-xs text-text-secondary line-clamp-2 min-h-[32px] mb-4">
                  {cat.description || 'No description provided.'}
                </p>
              </div>

              <div>
                {/* Stats bar */}
                <div className="p-3 rounded-lg bg-surface-hover/70 flex items-center justify-between text-xs mb-4">
                  <div>
                    <span className="text-text-muted block text-[10px] uppercase font-bold">Logged</span>
                    <span className="font-bold text-text-primary">{stats.count} expenses</span>
                  </div>
                  <div className="text-right">
                    <span className="text-text-muted block text-[10px] uppercase font-bold">Total Spent</span>
                    <span className="font-bold font-mono text-text-primary">
                      ₹{stats.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-surface-border/60">
                  <button
                    type="button"
                    onClick={() => onToggleActive(cat)}
                    className="text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors"
                  >
                    {cat.isActive ? 'Deactivate' : 'Activate'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEditCategory(cat)}
                      className="p-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
                      title="Edit Category"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCategoryToDelete(cat)}
                      className="p-1.5 text-text-muted hover:text-rose-600 dark:hover:text-rose-400"
                      title="Delete Category"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Category"
        message={
          categoryToDelete && getDependentCount(categoryToDelete.id) > 0
            ? `Warning: "${categoryToDelete.name}" is linked to ${getDependentCount(
                categoryToDelete.id
              )} expense records. Deleting this category will remove it from the system.`
            : `Are you sure you want to delete category "${categoryToDelete?.name}"?`
        }
        confirmLabel="Confirm Delete"
        isLoading={isDeleting}
      />
    </div>
  );
};
