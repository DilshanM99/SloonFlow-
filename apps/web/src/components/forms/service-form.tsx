import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { CreateServiceInput, UpdateServiceInput } from '@sloon/types';
import type { Service, ServiceCategory } from '../../hooks/use-services.js';

interface ServiceFormProps {
  mode: 'create' | 'edit';
  service?: Service;
  categories: ServiceCategory[];
  isSubmitting: boolean;
  onSubmit: (data: any) => void; // transformed parent schema
  onCancel: () => void;
}

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional().nullable(),
  basePrice: z.union([z.number(), z.string()]).refine(
    (val: any) => val !== '' && !isNaN(Number(val)) && Number(val) >= 0,
    'Price must be a valid positive number',
  ),
  promotionalPrice: z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .refine((val: any) => {
      if (val === undefined || val === null || val === '') return true;
      return !isNaN(Number(val)) && Number(val) >= 0;
    }, 'Promotional price must be a valid positive number'),
  baseDuration: z.coerce.number().int().min(5, 'Duration must be at least 5 minutes').max(480),
  bufferTime: z.coerce.number().int().min(0, 'Buffer time cannot be negative').max(60).default(0),
  categoryId: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

type FormValues = z.infer<typeof formSchema>;

function FieldError({ message }: { message?: any }) {
  if (!message) return null;
  const errorMsg = typeof message === 'string' ? message : message?.message?.toString();
  if (!errorMsg) return null;
  return <p className="text-xs text-red-500 mt-1">{errorMsg}</p>;
}

export function ServiceForm({
  mode,
  service,
  categories,
  isSubmitting,
  onSubmit,
  onCancel,
}: ServiceFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: service?.name ?? '',
      description: service?.description ?? '',
      basePrice: service ? (service.basePrice / 100).toFixed(2) : '',
      promotionalPrice: service?.promotionalPrice
        ? (service.promotionalPrice / 100).toFixed(2)
        : '',
      baseDuration: service?.baseDuration ?? 30,
      bufferTime: service?.bufferTime ?? 0,
      categoryId: service?.categoryId ? String(service.categoryId) : '',
      isActive: service?.isActive ?? true,
      sortOrder: service?.sortOrder ?? 0,
    },
  });

  const handleFormSubmit = (data: any) => {
    const centsPrice = Math.round(parseFloat(String(data.basePrice)) * 100);
    const centsPromo =
      data.promotionalPrice && data.promotionalPrice !== ''
        ? Math.round(parseFloat(String(data.promotionalPrice)) * 100)
        : null;
    const catId = data.categoryId && data.categoryId !== '' ? Number(data.categoryId) : null;

    onSubmit({
      name: data.name,
      description: data.description || null,
      basePrice: centsPrice,
      promotionalPrice: centsPromo,
      baseDuration: data.baseDuration,
      bufferTime: data.bufferTime,
      categoryId: catId,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Service name <span className="text-red-500">*</span>
        </label>
        <input
          {...register('name')}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
          placeholder="e.g. Classic Haircut, Facial Hydration"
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
          rows={2}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow resize-none"
          placeholder="Describe what is included in this service..."
        />
        <FieldError message={errors.description?.message} />
      </div>

      {/* Category Selection */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Category
        </label>
        <select
          {...register('categoryId')}
          className="field-input field-select text-sm h-10 cursor-pointer"
        >
          <option value="">Uncategorized</option>
          {categories.map((cat) => (
            <option key={cat.id} value={String(cat.id)}>
              {cat.name}
            </option>
          ))}
        </select>
        <FieldError message={errors.categoryId?.message} />
      </div>

      {/* Pricing block (Base Price & Promo Price) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Base price ($) <span className="text-red-500">*</span>
          </label>
          <input
            {...register('basePrice')}
            type="text"
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="e.g. 25.00"
          />
          <FieldError message={errors.basePrice?.message} />
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Special/Sale price ($)
          </label>
          <input
            {...register('promotionalPrice')}
            type="text"
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="Optional sale price"
          />
          <FieldError message={errors.promotionalPrice?.message} />
        </div>
      </div>

      {/* Duration block (Base Duration & Buffer Time) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Duration (minutes) <span className="text-red-500">*</span>
          </label>
          <input
            {...register('baseDuration')}
            type="number"
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="e.g. 30"
          />
          <FieldError message={errors.baseDuration?.message} />
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Buffer time (minutes)
          </label>
          <input
            {...register('bufferTime')}
            type="number"
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="e.g. 5"
          />
          <FieldError message={errors.bufferTime?.message} />
        </div>
      </div>

      {/* Settings (Active toggle & Sort Order) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Sort order
          </label>
          <input
            {...register('sortOrder')}
            type="number"
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="e.g. 0"
          />
          <FieldError message={errors.sortOrder?.message} />
        </div>

        <div className="flex items-center gap-3 mt-5">
          <input
            {...register('isActive')}
            type="checkbox"
            id="service-is-active"
            className="w-4 h-4 rounded border border-border accent-[var(--primary)]"
          />
          <label
            htmlFor="service-is-active"
            className="text-sm font-medium text-[var(--foreground)] cursor-pointer select-none"
          >
            Available for booking
          </label>
          <FieldError message={errors.isActive?.message} />
        </div>
      </div>

      <div className="border-t border-border pt-4 mt-6" />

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
          {mode === 'create' ? 'Create Service' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
