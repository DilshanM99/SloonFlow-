import React from 'react';
import { PageHeader } from '../../../components/ui/page-header.js';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog.js';
import { RoleForm } from '../../../components/forms/role-form.js';
import { Modal } from '../../../components/ui/modal.js';
import { Drawer } from '../../../components/ui/drawer.js';
import { Tooltip } from '../../../components/ui/tooltip.js';
import { useRoles, useCreateRole, useUpdateRole, useDeleteRole } from '../../../hooks/use-roles.js';
import { usePermissions } from '../../../hooks/use-permissions.js';
import type { Role } from '../../../hooks/use-roles.js';
import type { CreateRoleInput, UpdateRoleInput } from '@sloon/types';

// ─── Role Card ────────────────────────────────────────────────────────────────
function RoleCard({
  role,
  onView,
  onEdit,
  onDelete,
}: {
  role: Role;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  // Group permissions by category for display
  const grouped = role.permissions.reduce<Record<string, string[]>>((acc, p) => {
    const cat = p.action.split(':')[0];
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p.description);
    return acc;
  }, {});

  return (
    <div className="card bg-[var(--background)] border border-border rounded-[var(--panel-radius)] p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between mb-3 gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={onView}
                className="text-base font-semibold text-[var(--foreground)] hover:text-primary transition-colors cursor-pointer text-left focus:outline-none"
              >
                {role.name}
              </button>
              {role.isSystem && (
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide rounded-full bg-primary/10 text-primary border border-primary/5">
                  System
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {role.userCount} employee{role.userCount !== 1 ? 's' : ''} assigned
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 relative" ref={menuRef}>
            <Tooltip content="View Permissions">
              <button
                onClick={onView}
                className="p-1.5 rounded-md text-[var(--muted-foreground)] hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </Tooltip>
            {!role.isSystem && (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="p-1.5 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="12" cy="5" r="1.5" />
                    <circle cx="12" cy="19" r="1.5" />
                  </svg>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-1.5 w-32 bg-[var(--background)] border border-border rounded-lg shadow-lg py-1 z-[100] animate-fadeIn">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit();
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-[var(--foreground)] hover:bg-amber-500/10 hover:text-amber-500 transition-colors flex items-center gap-2 cursor-pointer focus:outline-none"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Edit Role
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete();
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-red-500 hover:bg-red-500/10 transition-colors flex items-center gap-2 cursor-pointer focus:outline-none"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                      </svg>
                      Delete Role
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Permission tags preview */}
        <div className="space-y-2.5 mt-3">
          {role.permissions.some((p) => p.action === '*') ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-primary/10 text-primary border border-primary/5">
              ✦ Full Access (All Permissions)
            </span>
          ) : (
            Object.entries(grouped).slice(0, 3).map(([cat, descs]) => (
              <div key={cat} className="flex items-start gap-2 min-w-0">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] w-16 shrink-0 pt-0.5 capitalize truncate">
                  {cat}
                </span>
                <div className="flex flex-wrap gap-1 min-w-0">
                  {descs.slice(0, 3).map((desc) => (
                    <span key={desc} className="px-2 py-0.5 text-[10px] rounded-full bg-primary/10 text-primary font-semibold border border-primary/5 truncate max-w-[120px]">
                      {desc}
                    </span>
                  ))}
                  {descs.length > 3 && (
                    <span className="text-[10px] text-[var(--muted-foreground)] self-center pl-0.5 font-semibold">
                      +{descs.length - 3}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
          {!role.permissions.some((p) => p.action === '*') && Object.keys(grouped).length > 3 && (
            <button
              onClick={onView}
              className="text-[10px] font-bold text-primary hover:underline block pt-1.5 focus:outline-none cursor-pointer"
            >
              Show all {role.permissions.length} permissions…
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Role Detail View ────────────────────────────────────────────────────────
function RoleDetailView({
  role,
  onClose,
}: {
  role: Role;
  onClose: () => void;
}) {
  const grouped = role.permissions.reduce<Record<string, string[]>>((acc, p) => {
    const cat = p.action.split(':')[0];
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p.description);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      {/* Info List */}
      <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
        {role.permissions.some((p) => p.action === '*') ? (
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/5 text-center">
            <span className="text-sm font-bold text-primary block">✦ Full Access</span>
            <span className="text-xs text-[var(--muted-foreground)] mt-1 block">
              This system role has complete administrator privileges across all modules.
            </span>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([cat, descs]) => (
              <div key={cat} className="space-y-2 py-1">
                <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider block capitalize">
                  {cat}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {descs.map((desc) => (
                    <span
                      key={desc}
                      className="px-2.5 py-0.5 text-xs rounded-full bg-primary/10 text-primary font-semibold border border-primary/5"
                    >
                      {desc}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Close Button */}
      <div className="flex items-center justify-end pt-3 border-t border-border">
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

// ─── Roles Page ───────────────────────────────────────────────────────────────
export function RolesPage() {
  const [modalMode, setModalMode] = React.useState<'create' | 'edit' | 'view' | null>(null);
  const [selectedRole, setSelectedRole] = React.useState<Role | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Role | null>(null);
  const [deleteBlockedTarget, setDeleteBlockedTarget] = React.useState<Role | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const { data: roles = [], isLoading } = useRoles();
  const { data: permCatalog = [] } = usePermissions();

  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const handleCreate = async (data: CreateRoleInput | UpdateRoleInput) => {
    try {
      setError(null);
      await createRole.mutateAsync(data as CreateRoleInput);
      setModalMode(null);
    } catch (e: any) {
      setError(e?.error?.message ?? 'Failed to create role');
    }
  };

  const handleUpdate = async (data: CreateRoleInput | UpdateRoleInput) => {
    if (!selectedRole) return;
    try {
      setError(null);
      await updateRole.mutateAsync({ id: selectedRole.id, data: data as UpdateRoleInput });
      setModalMode(null);
      setSelectedRole(null);
    } catch (e: any) {
      setError(e?.error?.message ?? 'Failed to update role');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setError(null);
      await deleteRole.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e: any) {
      setError(e?.error?.message ?? 'Failed to delete role');
      setDeleteTarget(null);
    }
  };

  // Standardized entity profile header for view modal
  const headerProfile = selectedRole
    ? {
        avatar: (
          <div className="w-11 h-11 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center border border-primary/10 shrink-0">
            {/* Key Icon */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3M15.5 7.5l2-2" />
            </svg>
          </div>
        ),
        title: selectedRole.name,
        subtitle: `${selectedRole.userCount} employee${selectedRole.userCount !== 1 ? 's' : ''} assigned`,
        badge: selectedRole.isSystem ? (
          <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide rounded-full bg-primary/10 text-primary border border-primary/5 shrink-0">
            System
          </span>
        ) : undefined,
      }
    : undefined;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Roles & Permissions"
        description="Define what each employee type can see and do in SaloonFlow"
        actions={
          <button
            onClick={() => { setSelectedRole(null); setModalMode('create'); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] text-white shadow-[0_4px_14px_var(--primary-hover)] hover:scale-[1.02] active:scale-[0.99] transition-transform cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Create Role
          </button>
        }
      />

      {/* Error banner */}
      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-500 animate-fadeIn">
          {error}
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 rounded-[var(--panel-radius)] bg-[var(--muted)] animate-pulse" />
          ))}
        </div>
      )}

      {/* Role cards */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              onView={() => { setSelectedRole(role); setModalMode('view'); }}
              onEdit={() => { setSelectedRole(role); setModalMode('edit'); }}
              onDelete={() => {
                if (role.userCount > 0) {
                  setDeleteBlockedTarget(role);
                } else {
                  setDeleteTarget(role);
                }
              }}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Form Drawer */}
      <Drawer
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Role' : `Edit Role — ${selectedRole?.name}`}
        onClose={() => { setModalMode(null); setSelectedRole(null); }}
        widthClassName="max-w-2xl"
      >
        <RoleForm
          mode={modalMode === 'create' ? 'create' : 'edit'}
          role={selectedRole ?? undefined}
          permissionCatalog={permCatalog}
          isSubmitting={createRole.isPending || updateRole.isPending}
          onSubmit={modalMode === 'create' ? handleCreate : handleUpdate}
          onCancel={() => { setModalMode(null); setSelectedRole(null); }}
        />
      </Drawer>

      {/* View Details Modal */}
      <Modal
        open={modalMode === 'view' && selectedRole !== null}
        headerProfile={headerProfile}
        onClose={() => { setModalMode(null); setSelectedRole(null); }}
        widthClassName="max-w-md"
      >
        {selectedRole && (
          <RoleDetailView
            role={selectedRole}
            onClose={() => { setModalMode(null); setSelectedRole(null); }}
          />
        )}
      </Modal>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleteRole.isPending}
        title={`Delete "${deleteTarget?.name}"?`}
        description={`This role will be permanently deleted. You cannot delete a role that has employees assigned to it.`}
        confirmLabel="Delete Role"
      />

      {/* Delete Blocked Dialog */}
      <ConfirmDialog
        open={deleteBlockedTarget !== null}
        onClose={() => setDeleteBlockedTarget(null)}
        onConfirm={() => setDeleteBlockedTarget(null)}
        title={`Cannot Delete "${deleteBlockedTarget?.name}"`}
        description={`This role is currently assigned to ${deleteBlockedTarget?.userCount} employee${
          deleteBlockedTarget?.userCount !== 1 ? 's' : ''
        }. Before you can delete this role, you must first assign these employees to a different role in the Employees dashboard settings.`}
        confirmLabel="Understood"
        confirmVariant="primary"
        showCancel={false}
      />
    </div>
  );
}
