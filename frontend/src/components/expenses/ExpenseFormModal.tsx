import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Category, Expense, ExpenseFormData } from '../../types';

export interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  categories: Category[];
  expenseToEdit?: Expense | null;
}

export const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  categories,
  expenseToEdit,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<string | number>('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (expenseToEdit) {
      setTitle(expenseToEdit.title);
      setAmount(String(expenseToEdit.amount));
      setCategoryId(String(expenseToEdit.categoryId));
      setExpenseDate(expenseToEdit.expenseDate);
      setDescription(expenseToEdit.description || '');
    } else {
      setTitle('');
      setAmount('');
      setCategoryId(categories.length > 0 ? String(categories[0].id) : '');
      setExpenseDate(new Date().toISOString().split('T')[0]);
      setDescription('');
    }
    setErrors({});
  }, [expenseToEdit, categories, isOpen]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!title.trim()) {
      errs.title = 'Title is required';
    } else if (title.trim().length > 150) {
      errs.title = 'Title cannot exceed 150 characters';
    }

    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      errs.amount = 'Amount must be greater than 0';
    } else if (numAmount > 9999999.99) {
      errs.amount = 'Amount exceeds maximum limit (₹9,999,999.99)';
    }

    if (!categoryId) {
      errs.categoryId = 'Please select a category';
    }

    if (!expenseDate) {
      errs.expenseDate = 'Expense date is required';
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (expenseDate > today) {
        errs.expenseDate = 'Expense date cannot be in the future';
      }
    }

    if (description && description.length > 500) {
      errs.description = 'Description cannot exceed 500 characters';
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
        title,
        amount,
        categoryId,
        expenseDate,
        description,
      });
      onClose();
    } catch {
      // Error handled by hook toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeCategories = categories.filter(c => c.isActive || (expenseToEdit && c.id === expenseToEdit.categoryId));
  const categoryOptions = activeCategories.map(c => ({
    value: c.id,
    label: c.name,
    colorCode: c.colorCode,
  }));

  const maxDate = new Date().toISOString().split('T')[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={expenseToEdit ? 'Edit Expense' : 'Add New Expense'}
      description={expenseToEdit ? 'Update details for this transaction.' : 'Log a new expense into your records.'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Expense Title"
          placeholder="e.g. Weekly Grocery Run, Flight Ticket"
          value={title}
          onChange={e => setTitle(e.target.value)}
          error={errors.title}
          required
          autoFocus
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            min="0.01"
            max="9999999.99"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            error={errors.amount}
            required
            leftElement={<span className="font-bold text-text-primary text-xs">₹</span>}
          />

          <Select
            label="Category"
            options={categoryOptions}
            placeholder="Select a category"
            value={categoryId}
            onChange={e => setCategoryId(e.target.value)}
            error={errors.categoryId}
            required
          />
        </div>

        <Input
          label="Expense Date"
          type="date"
          max={maxDate}
          value={expenseDate}
          onChange={e => setExpenseDate(e.target.value)}
          error={errors.expenseDate}
          required
        />

        <div className="w-full flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-text-secondary tracking-wide">
            Notes / Description (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Add payment method, vendor name, invoice reference..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full rounded-lg bg-surface-card border border-surface-border text-sm text-text-primary placeholder:text-text-muted transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 p-3"
          />
          {errors.description && (
            <p className="text-xs text-rose-500 font-medium">{errors.description}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
          <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {expenseToEdit ? 'Save Changes' : 'Add Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
