import React from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '../../../components/ui/data-table.js';
import { PageHeader } from '../../../components/ui/page-header.js';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog.js';
import { EmployeeForm } from '../../../components/forms/employee-form.js';
import { Modal } from '../../../components/ui/modal.js';
import { Drawer } from '../../../components/ui/drawer.js';
import { Tooltip } from '../../../components/ui/tooltip.js';
import { useUsers, useCreateUser, useUpdateUser, useDeactivateUser } from '../../../hooks/use-users.js';
import { useRoles } from '../../../hooks/use-roles.js';
import { useBranches } from '../../../hooks/use-branches.js';
import type { Employee } from '../../../hooks/use-users.js';
import type { CreateUserInput, UpdateUserInput } from '@sloon/types';

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        isActive
          ? 'bg-emerald-500/10 text-emerald-500'
          : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-[var(--muted-foreground)]'}`} />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}



// ─── Employee Detail View ─────────────────────────────────────────────────────
function EmployeeDetailView({
  employee,
  onClose,
}: {
  employee: Employee;
  onClose: () => void;
}) {
  return (
    <div className="space-y-5">
      {/* Info List */}
      <div className="space-y-4">
        {/* Phone */}
        <div className="space-y-1 py-1.5">
          <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider block">Phone</span>
          <span className="text-sm font-medium text-[var(--foreground)] block">
            {employee.phone || 'No phone number'}
          </span>
        </div>

        {/* Branches */}
        <div className="space-y-2 py-1.5">
          <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider block">Assigned Branches</span>
          <div className="flex flex-wrap gap-1.5">
            {employee.branches.map((ub) => (
              <span
                key={ub.branch.id}
                className="px-2.5 py-0.5 text-xs rounded-full bg-primary/10 text-primary font-semibold border border-primary/10"
              >
                {ub.branch.name}
              </span>
            ))}
          </div>
        </div>

        {/* Roles */}
        <div className="space-y-2 py-1.5">
          <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider block">Assigned Roles</span>
          <div className="flex flex-wrap gap-1.5">
            {employee.userRoles.map((ur) => (
              <span
                key={ur.role.id}
                className="px-2.5 py-0.5 text-xs rounded-full bg-primary/10 text-primary font-semibold border border-primary/10"
              >
                {ur.role.name}
              </span>
            ))}
          </div>
        </div>

        {/* Joined Date */}
        <div className="space-y-1 py-1.5">
          <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider block">Joined Date</span>
          <span className="text-sm font-medium text-[var(--foreground)] block">
            {new Date(employee.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* Footer Close Button */}
      <div className="flex items-center justify-end pt-3">
        <button
          onClick={onClose}
          className="px-5 py-2 text-sm font-semibold rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors cursor-pointer shadow-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ─── Employees Page ───────────────────────────────────────────────────────────
export function EmployeesPage() {
  const [search, setSearch] = React.useState('');
  const [filterActive, setFilterActive] = React.useState<boolean | undefined>(true);
  const [drawerMode, setDrawerMode] = React.useState<'create' | 'edit' | 'view' | null>(null);
  const [selectedEmployee, setSelectedEmployee] = React.useState<Employee | null>(null);
  const [deactivateTarget, setDeactivateTarget] = React.useState<Employee | null>(null);

  // Data queries
  const { data, isLoading } = useUsers({ search: search || undefined, isActive: filterActive });
  const { data: branches = [] } = useBranches();
  const { data: roles = [] } = useRoles();

  // Mutations
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deactivateUser = useDeactivateUser();

  // ─── Table Columns ──────────────────────────────────────────────────────────
  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: 'firstName',
      header: 'Employee',
      cell: ({ row }) => {
        const e = row.original;
        const initials = `${e.firstName[0]}${e.lastName[0]}`.toUpperCase();
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 border border-primary/10">
              {initials}
            </div>
            <div className="min-w-0">
              <button
                onClick={() => {
                  setSelectedEmployee(e);
                  setDrawerMode('view');
                }}
                className="font-semibold text-[var(--foreground)] hover:text-primary transition-colors cursor-pointer text-left focus:outline-none truncate max-w-[150px] block"
                title={`${e.firstName} ${e.lastName}`}
              >
                {e.firstName} {e.lastName}
              </button>
              <div className="text-xs text-[var(--muted-foreground)] truncate max-w-[150px]" title={e.email}>{e.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'userRoles',
      header: 'Role',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.userRoles.map((ur) => (
            <span key={ur.role.id} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary font-medium">
              {ur.role.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'branches',
      header: 'Branch',
      cell: ({ row }) => {
        const branchList = row.original.branches.map((ub) => ub.branch.name).join(', ');
        return (
          <span className="text-sm text-[var(--muted-foreground)] truncate max-w-[150px] block" title={branchList}>
            {branchList}
          </span>
        );
      },
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => <StatusBadge isActive={row.original.isActive} />,
    },
    {
      id: 'actions',
      header: '',
      size: 100,
      cell: ({ row }) => {
        const e = row.original;
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Tooltip content="View Details">
              <button
                onClick={() => {
                  setSelectedEmployee(e);
                  setDrawerMode('view');
                }}
                className="p-1.5 rounded-md text-[var(--muted-foreground)] hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </Tooltip>

            <Tooltip content="Edit Employee">
              <button
                onClick={() => {
                  setSelectedEmployee(e);
                  setDrawerMode('edit');
                }}
                className="p-1.5 rounded-md text-[var(--muted-foreground)] hover:text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
            </Tooltip>

            {!e.isOwner && e.isActive && (
              <Tooltip content="Deactivate Employee">
                <button
                  onClick={() => setDeactivateTarget(e)}
                  className="p-1.5 rounded-md text-[var(--muted-foreground)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M15 9l-6 6M9 9l6 6" />
                  </svg>
                </button>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  // ─── Handlers ───────────────────────────────────────────────────────────────
  const handleCreate = async (data: CreateUserInput | UpdateUserInput) => {
    await createUser.mutateAsync(data as CreateUserInput);
    setDrawerMode(null);
  };

  const handleUpdate = async (data: CreateUserInput | UpdateUserInput) => {
    if (!selectedEmployee) return;
    await updateUser.mutateAsync({ id: selectedEmployee.id, data: data as UpdateUserInput });
    setDrawerMode(null);
    setSelectedEmployee(null);
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    await deactivateUser.mutateAsync(deactivateTarget.id);
    setDeactivateTarget(null);
  };

  const roleOptions = roles.map((r) => ({ id: r.id, name: r.name }));
  const branchOptions = branches.map((b) => ({ id: b.id, name: b.name }));

  // Initials for avatar
  const initials = selectedEmployee
    ? `${selectedEmployee.firstName[0]}${selectedEmployee.lastName[0]}`.toUpperCase()
    : '';

  // Standardized entity profile header for view modal
  const headerProfile = selectedEmployee
    ? {
        avatar: (
          <div className="w-11 h-11 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center border border-primary/10 shrink-0">
            {initials}
          </div>
        ),
        title: `${selectedEmployee.firstName} ${selectedEmployee.lastName}`,
        subtitle: selectedEmployee.email,
        badge: (
          <div className="flex items-center gap-1.5 shrink-0">
            <StatusBadge isActive={selectedEmployee.isActive} />
            {selectedEmployee.isOwner && (
              <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide rounded-full bg-primary/10 text-primary border border-primary/5">
                Owner
              </span>
            )}
          </div>
        ),
      }
    : undefined;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Employees"
        description="Manage your salon staff, roles, and branch assignments"
        actions={
          <button
            onClick={() => { setSelectedEmployee(null); setDrawerMode('create'); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] text-white shadow-[0_4px_14px_var(--primary-hover)] hover:scale-[1.02] active:scale-[0.99] transition-transform cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add Employee
          </button>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees…"
            className="w-full pl-9 pr-4 h-10 text-sm rounded-full border border-border bg-glass-strong/30 text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
          />
        </div>
        <div className="flex items-center h-10 p-0.5 rounded-full border border-border bg-glass/20 overflow-hidden text-sm">
          {([
            { label: 'Active', value: true },
            { label: 'Inactive', value: false },
            { label: 'All', value: undefined },
          ] as const).map(({ label, value }) => (
            <button
              key={label}
              onClick={() => setFilterActive(value as any)}
              className={`h-full px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                filterActive === value
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.users ?? []}
        isLoading={isLoading}
        emptyMessage="No employees found. Add your first team member above."
      />

      {/* Create/Edit Drawer */}
      <Drawer
        open={drawerMode === 'create' || drawerMode === 'edit'}
        title={
          drawerMode === 'create'
            ? 'Add Employee'
            : `Edit — ${selectedEmployee?.firstName} ${selectedEmployee?.lastName}`
        }
        onClose={() => { setDrawerMode(null); setSelectedEmployee(null); }}
        widthClassName="max-w-2xl"
      >
        <EmployeeForm
          mode={drawerMode === 'create' ? 'create' : 'edit'}
          employee={selectedEmployee ?? undefined}
          branches={branchOptions}
          roles={roleOptions}
          isSubmitting={createUser.isPending || updateUser.isPending}
          onSubmit={drawerMode === 'create' ? handleCreate : handleUpdate}
          onCancel={() => { setDrawerMode(null); setSelectedEmployee(null); }}
        />
      </Drawer>

      {/* View Modal */}
      <Modal
        open={drawerMode === 'view' && selectedEmployee !== null}
        headerProfile={headerProfile}
        onClose={() => { setDrawerMode(null); setSelectedEmployee(null); }}
        widthClassName="max-w-md"
      >
        {selectedEmployee && (
          <EmployeeDetailView
            employee={selectedEmployee}
            onClose={() => { setDrawerMode(null); setSelectedEmployee(null); }}
          />
        )}
      </Modal>

      {/* Deactivate Confirm Dialog */}
      <ConfirmDialog
        open={deactivateTarget !== null}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivate}
        isLoading={deactivateUser.isPending}
        title={`Deactivate ${deactivateTarget?.firstName}?`}
        description={`${deactivateTarget?.firstName} ${deactivateTarget?.lastName} will be marked as inactive and will no longer be able to log in. Their booking history will be preserved.`}
        confirmLabel="Deactivate Employee"
      />
    </div>
  );
}
