import api from '../api/axios';
import { Category, CategoryFormData } from '../types';

const INITIAL_CATEGORIES: Category[] = [
  { id: 1, name: 'Food', description: 'Groceries, dining out, food delivery', colorCode: '#FF6B6B', isDefault: true, isActive: true },
  { id: 2, name: 'Transport', description: 'Fuel, public transit, cab rides', colorCode: '#4D96FF', isDefault: true, isActive: true },
  { id: 3, name: 'Shopping', description: 'Clothing, electronics, general retail', colorCode: '#FFB84C', isDefault: true, isActive: true },
  { id: 4, name: 'Bills', description: 'Utilities, rent, subscriptions', colorCode: '#6BCB77', isDefault: true, isActive: true },
  { id: 5, name: 'Health', description: 'Medical, pharmacy, fitness', colorCode: '#C780FA', isDefault: true, isActive: true },
  { id: 6, name: 'Entertainment', description: 'Movies, games, hobbies', colorCode: '#FF6FB5', isDefault: true, isActive: true },
  { id: 7, name: 'Other', description: 'Anything that does not fit elsewhere', colorCode: '#A0A0A0', isDefault: true, isActive: true },
];

const LOCAL_STORAGE_KEY = 'pennypilot_categories';

const getLocalCategories = (): Category[] => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_CATEGORIES));
    return INITIAL_CATEGORIES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_CATEGORIES;
  }
};

const saveLocalCategories = (categories: Category[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(categories));
};

export const categoryService = {
  async getCategories(activeOnly = false): Promise<Category[]> {
    try {
      const response = await api.get<Category[]>('/v1/categories', {
        params: activeOnly ? { activeOnly: true } : undefined,
      });
      if (response.data && Array.isArray(response.data)) {
        saveLocalCategories(response.data);
        return activeOnly ? response.data.filter(c => c.isActive) : response.data;
      }
      return getLocalCategories();
    } catch {
      const local = getLocalCategories();
      return activeOnly ? local.filter(c => c.isActive) : local;
    }
  },

  async getCategoryById(id: number): Promise<Category> {
    try {
      const response = await api.get<Category>(`/v1/categories/${id}`);
      return response.data;
    } catch {
      const local = getLocalCategories();
      const found = local.find(c => c.id === id);
      if (!found) throw new Error('Category not found');
      return found;
    }
  },

  async createCategory(data: CategoryFormData): Promise<Category> {
    try {
      const response = await api.post<Category>('/v1/categories', data);
      const local = getLocalCategories();
      local.push(response.data);
      saveLocalCategories(local);
      return response.data;
    } catch {
      const local = getLocalCategories();
      const duplicate = local.some(c => c.name.toLowerCase() === data.name.trim().toLowerCase());
      if (duplicate) {
        throw new Error('A category with this name already exists.');
      }
      const newCategory: Category = {
        id: Date.now(),
        name: data.name.trim(),
        description: data.description?.trim() || '',
        colorCode: data.colorCode || '#4F46E5',
        isDefault: false,
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdAt: new Date().toISOString(),
      };
      local.push(newCategory);
      saveLocalCategories(local);
      return newCategory;
    }
  },

  async updateCategory(id: number, data: Partial<CategoryFormData>): Promise<Category> {
    try {
      const response = await api.put<Category>(`/v1/categories/${id}`, data);
      const local = getLocalCategories();
      const index = local.findIndex(c => c.id === id);
      if (index !== -1) {
        local[index] = response.data;
        saveLocalCategories(local);
      }
      return response.data;
    } catch {
      const local = getLocalCategories();
      const index = local.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Category not found');
      
      if (data.name) {
        const duplicate = local.some(c => c.id !== id && c.name.toLowerCase() === data.name!.trim().toLowerCase());
        if (duplicate) throw new Error('A category with this name already exists.');
      }

      const updated = {
        ...local[index],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      local[index] = updated;
      saveLocalCategories(local);
      return updated;
    }
  },

  async deleteCategory(id: number): Promise<void> {
    try {
      await api.delete(`/v1/categories/${id}`);
      const local = getLocalCategories().filter(c => c.id !== id);
      saveLocalCategories(local);
    } catch {
      const local = getLocalCategories().filter(c => c.id !== id);
      saveLocalCategories(local);
    }
  }
};
