import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Category, CategoryFormData } from '../../types';

export interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  categoryToEdit?: Category | null;
}

const COLOR_PRESETS = [
  '#FF6B6B', // Red
  '#4D96FF', // Blue
  '#FFB84C', // Orange
  '#6BCB77', // Green
  '#C780FA', // Purple
  '#FF6FB5', // Pink
  '#00C49F', // Teal
  '#FFBB28', // Yellow
  '#A0A0A0', // Gray
  '#6366F1', // Indigo
];

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  categoryToEdit,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [colorCode, setColorCode] = useState(COLOR_PRESETS[0]);
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name);
      setDescription(categoryToEdit.description || '');
      setColorCode(categoryToEdit.colorCode || COLOR_PRESETS[0]);
      setIsActive(categoryToEdit.isActive);
    } else {
      setName('');
      setDescription('');
      setColorCode(COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)]);
      setIsActive(true);
    }
    setErrors({});
  }, [categoryToEdit, isOpen]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!name.trim()) {
      errs.name = 'Category name is required';
    } else if (name.trim().length > 50) {
      errs.name = 'Category name cannot exceed 50 characters';
    }

    if (description && description.length > 255) {
      errs.description = 'Description cannot exceed 255 characters';
    }

    if (!colorCode || !/^#([0-9A-F]{3}){1,2}$/i.test(colorCode)) {
      errs.colorCode = 'Invalid color format (must be #HEX)';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        colorCode,
        isActive,
      });
      onClose();
    } catch {
      // Handled by hook toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={categoryToEdit ? 'Edit Category' : 'Add New Category'}
      description={categoryToEdit ? 'Customize category attributes and color styling.' : 'Create a custom category for classifying expenses.'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Category Name"
          placeholder="e.g. Subscriptions, Groceries, Fitness"
          value={name}
          onChange={e => setName(e.target.value)}
          error={errors.name}
          required
          autoFocus
        />

        <div className="w-full flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-text-secondary tracking-wide">
            Description (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Brief note about what belongs in this category..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full rounded-lg bg-surface-card border border-surface-border text-sm text-text-primary placeholder:text-text-muted transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 p-3"
          />
          {errors.description && (
            <p className="text-xs text-rose-500 font-medium">{errors.description}</p>
          )}
        </div>

        {/* Color Palette Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text-secondary tracking-wide block">
            Category Color Tag
          </label>
          <div className="flex flex-wrap gap-2.5 items-center">
            {COLOR_PRESETS.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => setColorCode(preset)}
                className={`w-7 h-7 rounded-full transition-transform duration-150 flex items-center justify-center ${
                  colorCode.toUpperCase() === preset.toUpperCase() ? 'scale-125 ring-2 ring-offset-2 ring-indigo-500' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: preset }}
                aria-label={`Select color ${preset}`}
              >
                {colorCode.toUpperCase() === preset.toUpperCase() && (
                  <svg className="w-3.5 h-3.5 text-white stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
            <div className="flex items-center gap-1.5 ml-2">
              <input
                type="color"
                value={colorCode}
                onChange={e => setColorCode(e.target.value)}
                className="w-7 h-7 rounded-md cursor-pointer border-0 bg-transparent"
                title="Custom color"
              />
              <span className="text-xs font-mono text-text-muted">{colorCode.toUpperCase()}</span>
            </div>
          </div>
          {errors.colorCode && (
            <p className="text-xs text-rose-500 font-medium">{errors.colorCode}</p>
          )}
        </div>

        {/* Active status checkbox */}
        <div className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            id="category-is-active"
            checked={isActive}
            onChange={e => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-surface-border cursor-pointer"
          />
          <label htmlFor="category-is-active" className="text-sm font-medium text-text-primary cursor-pointer select-none">
            Active Category (available in expense dropdown)
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
          <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {categoryToEdit ? 'Save Changes' : 'Create Category'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
