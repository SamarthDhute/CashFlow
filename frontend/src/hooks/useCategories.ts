import { useState, useEffect, useCallback } from 'react';
import { Category, CategoryFormData } from '../types';
import { categoryService } from '../services/categoryService';
import { useToast } from '../context/ToastContext';

export const useCategories = (activeOnly = false) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const fetchCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await categoryService.getCategories(activeOnly);
      setCategories(data);
    } catch (err: any) {
      const msg = err?.message || 'Failed to load categories';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [activeOnly, toast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const addCategory = async (data: CategoryFormData): Promise<Category> => {
    try {
      const created = await categoryService.createCategory(data);
      setCategories(prev => [...prev, created]);
      toast.success(`Category "${created.name}" created successfully.`);
      return created;
    } catch (err: any) {
      const msg = err?.message || 'Failed to create category';
      toast.error(msg);
      throw err;
    }
  };

  const updateCategory = async (id: number, data: Partial<CategoryFormData>): Promise<Category> => {
    try {
      const updated = await categoryService.updateCategory(id, data);
      setCategories(prev => prev.map(c => (c.id === id ? updated : c)));
      toast.success(`Category "${updated.name}" updated successfully.`);
      return updated;
    } catch (err: any) {
      const msg = err?.message || 'Failed to update category';
      toast.error(msg);
      throw err;
    }
  };

  const deleteCategory = async (id: number, categoryName: string): Promise<void> => {
    try {
      await categoryService.deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success(`Category "${categoryName}" deleted.`);
    } catch (err: any) {
      const msg = err?.message || 'Failed to delete category';
      toast.error(msg);
      throw err;
    }
  };

  return {
    categories,
    isLoading,
    error,
    refetch: fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
  };
};
