import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUserSchema, updateUserSchema } from '@sloon/types';
import type { CreateUserInput, UpdateUserInput } from '@sloon/types';
import type { Employee } from '../../hooks/use-users.js';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Branch {
  id: number;
  name: string;
}

interface Role {
  id: number;
  name: string;
}

interface EmployeeFormProps {
  mode: 'create' | 'edit';
  employee?: Employee;
  branches: Branch[];
  roles: Role[];
  isSubmitting: boolean;
  onSubmit: (data: CreateUserInput | UpdateUserInput) => void;
  onCancel: () => void;
}

// ─── Field Error Helper ───────────────────────────────────────────────────────
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-500 mt-1">{message}</p>;
}

// ─── Multi-select checkboxes ──────────────────────────────────────────────────
function CheckboxGroup({
  label,
  options,
  selected,
  onChange,
  error,
}: {
  label: string;
  options: { id: number; name: string }[];
  selected: number[];
  onChange: (ids: number[]) => void;
  error?: string;
}) {
  const toggle = (id: number) => {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-[var(--foreground)] mb-2">{label} <span className="text-red-500">*</span></label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const checked = selected.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggle(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 cursor-pointer ${
                checked
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : 'bg-transparent border-border text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]'
              }`}
            >
              {opt.name}
            </button>
          );
        })}
      </div>
      <FieldError message={error} />
    </div>
  );
}

interface FormValues {
  firstName: string;
  lastName: string;
  email?: string;
  password?: string;
  phone?: string;
  branchIds: number[];
  roleIds: number[];
  createdAt?: string;
}

// ─── EmployeeForm Component ───────────────────────────────────────────────────
export function EmployeeForm({
  mode,
  employee,
  branches,
  roles,
  isSubmitting,
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const schema = mode === 'create' ? createUserSchema : updateUserSchema;
  const defaultBranchIds = employee?.branches.map((ub) => ub.branch.id) ?? [];
  const defaultRoleIds = employee?.userRoles.map((ur) => ur.role.id) ?? [];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: {
      firstName: employee?.firstName ?? '',
      lastName: employee?.lastName ?? '',
      email: employee?.email ?? '',
      password: '',
      phone: employee?.phone ?? '',
      branchIds: defaultBranchIds,
      roleIds: defaultRoleIds,
      createdAt: employee?.createdAt
        ? new Date(employee.createdAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
    },
  });

  // Watch fields so we get the current array values automatically
  const selectedBranches = watch('branchIds') ?? [];
  const selectedRoles = watch('roleIds') ?? [];
  const selectedDate = watch('createdAt');

  // Helper to format date string to local locale string safely without timezone day shifts
  const formatJoinedDate = (dateStr?: string) => {
    if (!dateStr) return 'Select date';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return 'Select date';
    const [year, month, day] = parts.map(Number);
    if (!year || !month || !day) return 'Select date';
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleToggleBranch = (nextIds: number[]) => {
    setValue('branchIds', nextIds, { shouldValidate: true });
  };

  const handleToggleRole = (nextIds: number[]) => {
    setValue('roleIds', nextIds, { shouldValidate: true });
  };

  const handleFormSubmit = (data: FormValues) => {
    onSubmit(data as any);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Name row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            First name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('firstName')}
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="Jane"
          />
          <FieldError message={errors.firstName?.message} />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Last name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('lastName')}
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="Smith"
          />
          <FieldError message={errors.lastName?.message} />
        </div>
      </div>

      {/* Email + Password (create only) */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Email address <span className="text-red-500">*</span>
        </label>
        <input
          {...register('email')}
          type="email"
          disabled={mode === 'edit'}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow disabled:opacity-50"
          placeholder="jane@yoursalon.com"
        />
        <FieldError message={errors.email?.message} />
      </div>

      {mode === 'create' && (
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Temporary password <span className="text-red-500">*</span>
          </label>
          <input
            {...register('password')}
            type="password"
            className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
            placeholder="Min 8 characters"
          />
          <FieldError message={errors.password?.message} />
        </div>
      )}

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Phone number
        </label>
        <input
          {...register('phone')}
          type="tel"
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
          placeholder="+94 77 123 4567"
        />
      </div>

      {/* Joined Date */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Joined date
        </label>
        <div className="relative">
          {/* Shadcn-like visual button trigger */}
          <div className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] pointer-events-none transition-shadow">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--muted-foreground)]">
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
            <span className={selectedDate ? 'text-[var(--foreground)] font-medium' : 'text-[var(--muted-foreground)]'}>
              {formatJoinedDate(selectedDate)}
            </span>
          </div>
          {/* Real native date picker input, positioned absolutely and transparent */}
          <input
            {...register('createdAt')}
            type="date"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>

      {/* Branch multi-select */}
      <CheckboxGroup
        label="Assigned branches"
        options={branches}
        selected={selectedBranches}
        onChange={handleToggleBranch}
        error={errors.branchIds?.message}
      />

      {/* Role multi-select */}
      <CheckboxGroup
        label="Roles"
        options={roles}
        selected={selectedRoles}
        onChange={handleToggleRole}
        error={errors.roleIds?.message}
      />

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Footer actions */}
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
          {mode === 'create' ? 'Add Employee' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
