import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createCategorySchema, updateCategorySchema } from '@sloon/types';
import type { CreateCategoryInput, UpdateCategoryInput } from '@sloon/types';
import type { ServiceCategory } from '../../hooks/use-services.js';

interface CategoryFormProps {
  mode: 'create' | 'edit';
  category?: ServiceCategory;
  isSubmitting: boolean;
  onSubmit: (data: CreateCategoryInput | UpdateCategoryInput) => void;
  onCancel: () => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-500 mt-1">{message}</p>;
}

export function CategoryForm({
  mode,
  category,
  isSubmitting,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const schema = mode === 'create' ? createCategorySchema : updateCategorySchema;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCategoryInput | UpdateCategoryInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
      sortOrder: category?.sortOrder ?? 0,
    },
  });

  const handleFormSubmit = (data: CreateCategoryInput | UpdateCategoryInput) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Category Name */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Category name <span className="text-red-500">*</span>
        </label>
        <input
          {...register('name')}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
          placeholder="e.g. Hair Services, Spa, Nails"
        />
        <FieldError message={errors.name?.message} />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow resize-none"
          placeholder="Brief description of this service category..."
        />
        <FieldError message={errors.description?.message} />
      </div>

      {/* Sort Order */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Display order
        </label>
        <input
          type="number"
          {...register('sortOrder', { valueAsNumber: true })}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
          placeholder="e.g. 0, 1, 2"
        />
        <FieldError message={errors.sortOrder?.message} />
      </div>

      <div className="border-t border-border pt-4" />

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2 text-sm font-medium rounded-full border border-border text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 text-sm font-semibold rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
        >
          {isSubmitting && (
            <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          )}
          {mode === 'create' ? 'Create Category' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
