import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createRoleSchema, updateRoleSchema } from '@sloon/types';
import type { CreateRoleInput, UpdateRoleInput } from '@sloon/types';
import type { Role, RolePermission } from '../../hooks/use-roles.js';
import type { PermissionCatalogItem } from '../../hooks/use-permissions.js';

// ─── Types ────────────────────────────────────────────────────────────────────
interface RoleFormProps {
  mode: 'create' | 'edit';
  role?: Role;
  permissionCatalog: PermissionCatalogItem[];
  isSubmitting: boolean;
  onSubmit: (data: CreateRoleInput | UpdateRoleInput) => void;
  onCancel: () => void;
}

// ─── FieldError helper ────────────────────────────────────────────────────────
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-500 mt-1">{message}</p>;
}

// ─── Category label formatting ────────────────────────────────────────────────
const CATEGORY_LABELS: Record<string, string> = {
  bookings: 'Bookings',
  users: 'Employees',
  roles: 'Roles',
  services: 'Services',
  shifts: 'Shifts',
  company: 'Company',
  branches: 'Branches',
  customers: 'Customers',
  notifications: 'Notifications',
};

// ─── RoleForm Component ───────────────────────────────────────────────────────
export function RoleForm({
  mode,
  role,
  permissionCatalog,
  isSubmitting,
  onSubmit,
  onCancel,
}: RoleFormProps) {
  const schema = mode === 'create' ? createRoleSchema : updateRoleSchema;

  // Pre-select existing permissions when editing
  const defaultSelectedIds = role?.permissions.map((p: RolePermission) => p.id) ?? [];
  const [selectedIds, setSelectedIds] = React.useState<number[]>(defaultSelectedIds);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateRoleInput | UpdateRoleInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: role?.name ?? '', permissionIds: defaultSelectedIds },
  });

  // Sync selected IDs to react-hook-form value so zod resolver validates it correctly
  React.useEffect(() => {
    setValue('permissionIds', selectedIds, { shouldValidate: true });
  }, [selectedIds, setValue]);

  // Group permissions by category
  const grouped = permissionCatalog.reduce<Record<string, PermissionCatalogItem[]>>(
    (acc, perm) => {
      if (!acc[perm.category]) acc[perm.category] = [];
      acc[perm.category].push(perm);
      return acc;
    },
    {},
  );

  const togglePermission = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCategory = (perms: PermissionCatalogItem[]) => {
    const ids = perms.map((p) => p.id);
    const allSelected = ids.every((id) => selectedIds.includes(id));
    setSelectedIds((prev) =>
      allSelected ? prev.filter((id) => !ids.includes(id)) : [...new Set([...prev, ...ids])],
    );
  };

  const handleFormSubmit = (data: CreateRoleInput | UpdateRoleInput) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Role name */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
          Role name <span className="text-red-500">*</span>
        </label>
        <input
          {...register('name')}
          className="w-full px-3 py-2 text-sm rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-shadow"
          placeholder="e.g. Senior Stylist, Receptionist"
        />
        <FieldError message={errors.name?.message} />
      </div>

      {/* Permissions by category */}
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-3">
          Permissions <span className="text-red-500">*</span>
        </label>
        <div className="space-y-4">
          {Object.entries(grouped).map(([category, perms]) => {
            const ids = perms.map((p) => p.id);
            const allSelected = ids.every((id) => selectedIds.includes(id));
            const someSelected = ids.some((id) => selectedIds.includes(id));

            return (
              <div key={category} className="border border-border rounded-lg p-4">
                {/* Category header with "select all" toggle */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-[var(--foreground)]">
                    {CATEGORY_LABELS[category] ?? category}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCategory(perms)}
                    className={`text-xs font-medium px-2 py-0.5 rounded transition-colors ${
                      allSelected
                        ? 'text-[var(--primary)] hover:text-[var(--primary-hover)]'
                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {allSelected ? 'Deselect all' : someSelected ? 'Select remaining' : 'Select all'}
                  </button>
                </div>
                <div className="space-y-2">
                  {perms.map((perm) => {
                    const isChecked = selectedIds.includes(perm.id);
                    return (
                      <label
                        key={perm.action}
                        className="flex items-center gap-3 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => togglePermission(perm.id)}
                          className="w-4 h-4 rounded border border-border accent-[var(--primary)]"
                        />
                        <div>
                          <span className="text-sm text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                            {perm.description}
                          </span>
                          <span className="text-xs text-[var(--muted-foreground)] block font-mono">
                            {perm.action}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <FieldError message={(errors as any).permissionIds?.message} />
      </div>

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
          {mode === 'create' ? 'Create Role' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
