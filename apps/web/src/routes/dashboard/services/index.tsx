import React, { useState, useRef, useEffect } from 'react';
import { PageHeader } from '../../../components/ui/page-header.js';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog.js';
import { Modal } from '../../../components/ui/modal.js';
import { Drawer } from '../../../components/ui/drawer.js';
import { Tooltip } from '../../../components/ui/tooltip.js';
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  useServices,
  useCreateService,
  useUpdateService,
  useDeleteService,
  type Service,
  type ServiceCategory,
} from '../../../hooks/use-services.js';
import { CategoryForm } from '../../../components/forms/category-form.js';
import { ServiceForm } from '../../../components/forms/service-form.js';
import { StylistOverrideForm } from '../../../components/forms/stylist-override-form.js';
import { formatPrice, formatDuration } from '../../../lib/format.js';

// ─── Service Card Component ──────────────────────────────────────────────────
function ServiceCard({
  service,
  onEdit,
  onManageStylists,
  onToggleActive,
  onDelete,
}: {
  service: Service;
  onEdit: () => void;
  onManageStylists: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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

  const hasPromo = service.promotionalPrice !== null && service.promotionalPrice !== undefined;

  return (
    <div
      className={`card border rounded-[var(--panel-radius)] p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between relative ${
        service.isActive
          ? 'bg-[var(--background)] border-border'
          : 'bg-[var(--muted)]/50 border-dashed border-border/70 opacity-70'
      }`}
    >
      <div>
        {/* Header: Name, Active Status & Menu */}
        <div className="flex items-start justify-between mb-2 gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[var(--foreground)] break-words pr-6">
              {service.name}
            </h4>
            <span className="inline-block mt-1 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-[var(--muted)] text-[var(--muted-foreground)] border border-border">
              {service.category?.name ?? 'Uncategorized'}
            </span>
          </div>

          <div className="absolute right-4 top-4" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer focus:outline-none"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1 w-36 bg-[var(--background)] border border-border rounded-lg shadow-lg py-1 z-30 animate-fadeIn">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-[var(--foreground)] hover:bg-primary/10 transition-colors flex items-center gap-2 cursor-pointer focus:outline-none"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  Edit Service
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onManageStylists();
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-[var(--foreground)] hover:bg-primary/10 transition-colors flex items-center gap-2 cursor-pointer focus:outline-none"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 11l2 2 4-4" />
                  </svg>
                  Stylists
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleActive();
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center gap-2 cursor-pointer focus:outline-none ${
                    service.isActive
                      ? 'text-amber-600 hover:bg-amber-500/10'
                      : 'text-emerald-600 hover:bg-emerald-500/10'
                  }`}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="m4.9 4.9 14.2 14.2" />
                  </svg>
                  {service.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <div className="h-px bg-border my-1" />
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-red-500 hover:bg-red-500/10 transition-colors flex items-center gap-2 cursor-pointer focus:outline-none"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4h8v2" />
                  </svg>
                  Delete Service
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mt-2 h-8">
          {service.description || 'No description provided.'}
        </p>

        {/* Price & Duration details */}
        <div className="mt-4 flex items-baseline justify-between border-t border-border/40 pt-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block tracking-wider">
              Price
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              {hasPromo ? (
                <>
                  <span className="text-xs line-through text-[var(--muted-foreground)]">
                    {formatPrice(service.basePrice)}
                  </span>
                  <span className="text-sm font-bold text-red-500">
                    {formatPrice(service.promotionalPrice!)}
                  </span>
                </>
              ) : (
                <span className="text-sm font-bold text-[var(--foreground)]">
                  {formatPrice(service.basePrice)}
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block tracking-wider">
              Duration
            </span>
            <span className="text-xs font-semibold text-[var(--foreground)] mt-0.5 block">
              {formatDuration(service.baseDuration)}
              {service.bufferTime > 0 && (
                <span className="text-[10px] text-[var(--muted-foreground)] ml-1">
                  (+{service.bufferTime}m buffer)
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ServicesPage Main Component ─────────────────────────────────────────────
export function ServicesPage() {
  const [activeTab, setActiveTab] = useState<'services' | 'categories'>('services');

  // Queries
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: services = [], isLoading: isLoadingServices } = useServices();

  // Category Mutations
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  // Service Mutations
  const createServiceMutation = useCreateService();
  const updateServiceMutation = useUpdateService();
  const deleteServiceMutation = useDeleteService();

  // Drawer / Modal / Dialog state
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);

  const [serviceDrawerOpen, setServiceDrawerOpen] = useState(false);
  const [serviceDrawerMode, setServiceDrawerMode] = useState<'create' | 'edit'>('create');

  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false);
  const [categoryDrawerMode, setCategoryDrawerMode] = useState<'create' | 'edit'>('create');

  const [overridesModalOpen, setOverridesModalOpen] = useState(false);

  // Dialog targets for confirmations
  const [deactivateServiceTarget, setDeactivateServiceTarget] = useState<Service | null>(null);
  const [deleteServiceTarget, setDeleteServiceTarget] = useState<Service | null>(null);
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<ServiceCategory | null>(null);
  const [deleteCategoryBlockedTarget, setDeleteCategoryBlockedTarget] = useState<ServiceCategory | null>(null);

  // Filters for services tab
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryIdFilter, setSelectedCategoryIdFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // ─── Actions handlers ──────────────────────────────────────────────────────

  const handleCreateService = async (data: any) => {
    try {
      await createServiceMutation.mutateAsync(data);
      setServiceDrawerOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateService = async (data: any) => {
    if (!selectedService) return;
    try {
      await updateServiceMutation.mutateAsync({
        id: selectedService.id,
        data,
      });
      setServiceDrawerOpen(false);
      setSelectedService(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleServiceActive = async (service: Service) => {
    try {
      await updateServiceMutation.mutateAsync({
        id: service.id,
        data: { isActive: !service.isActive },
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteService = async () => {
    if (!deleteServiceTarget) return;
    try {
      await deleteServiceMutation.mutateAsync(deleteServiceTarget.id);
      setDeleteServiceTarget(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCategory = async (data: any) => {
    try {
      await createCategoryMutation.mutateAsync(data);
      setCategoryDrawerOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCategory = async (data: any) => {
    if (!selectedCategory) return;
    try {
      await updateCategoryMutation.mutateAsync({
        id: selectedCategory.id,
        data,
      });
      setCategoryDrawerOpen(false);
      setSelectedCategory(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCategoryTarget) return;
    try {
      await deleteCategoryMutation.mutateAsync(deleteCategoryTarget.id);
      setDeleteCategoryTarget(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter logic
  const filteredServices = services.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategoryIdFilter === 'all'
        ? true
        : selectedCategoryIdFilter === 'uncategorized'
        ? s.categoryId === null
        : s.categoryId === Number(selectedCategoryIdFilter);
    const matchesStatus =
      statusFilter === 'all' ? true : statusFilter === 'active' ? s.isActive : !s.isActive;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6 text-[var(--foreground)] animate-fadeIn">
      {/* Page Title & Add triggers */}
      <div className="flex items-end justify-between px-1">
        <div>
          <h1 className="text-3xl font-display font-medium text-foreground tracking-tight mt-0.5">
            Service Catalog
          </h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            Manage your service catalog, categorizations, pricing, and stylist overrides.
          </p>
        </div>
        <div>
          {activeTab === 'services' ? (
            <button
              onClick={() => {
                setServiceDrawerMode('create');
                setSelectedService(null);
                setServiceDrawerOpen(true);
              }}
              className="btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-[0_8px_20px_rgba(79,70,229,0.15)] rounded-full text-xs font-bold px-5 py-2.5 flex items-center gap-1.5 border-0 cursor-pointer transition hover:scale-[1.01] active:scale-[0.99]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add Service
            </button>
          ) : (
            <button
              onClick={() => {
                setCategoryDrawerMode('create');
                setSelectedCategory(null);
                setCategoryDrawerOpen(true);
              }}
              className="btn bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-[0_8px_20px_rgba(79,70,229,0.15)] rounded-full text-xs font-bold px-5 py-2.5 flex items-center gap-1.5 border-0 cursor-pointer transition hover:scale-[1.01] active:scale-[0.99]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add Category
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border/80">
        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'services'
              ? 'border-[var(--primary)] text-[var(--primary)]'
              : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          All Services
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'categories'
              ? 'border-[var(--primary)] text-[var(--primary)]'
              : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          Categories ({categories.length})
        </button>
      </div>

      {/* Tab 1: Services Catalog */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          {/* Filters toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] pointer-events-none">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-border bg-glass-strong/30 text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
              />
            </div>

            {/* Category Filter */}
            <div className="w-full sm:w-44">
              <select
                value={selectedCategoryIdFilter}
                onChange={(e) => setSelectedCategoryIdFilter(e.target.value)}
                className="field-input field-select h-10 text-xs cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="uncategorized">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-36">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="field-input field-select h-10 text-xs cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          {isLoadingServices ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-44 rounded-[var(--panel-radius)] bg-[var(--muted)] animate-pulse" />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="flex h-[35vh] flex-col items-center justify-center border border-dashed border-border/80 rounded-[var(--panel-radius)] bg-glass text-center p-6">
              <div className="text-3xl mb-3">💈</div>
              <h3 className="text-base font-semibold text-[var(--foreground)]">No services found</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-1.5 max-w-sm">
                There are no services matching your filters, or you haven't created any services yet.
              </p>
              {searchQuery || selectedCategoryIdFilter !== 'all' || statusFilter !== 'all' ? (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategoryIdFilter('all');
                    setStatusFilter('all');
                  }}
                  className="mt-4 px-4 py-1.5 text-xs font-semibold rounded-full border border-border text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={() => {
                    setServiceDrawerMode('create');
                    setSelectedService(null);
                    setServiceDrawerOpen(true);
                  }}
                  className="mt-4 px-4 py-1.5 text-xs font-semibold rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors cursor-pointer"
                >
                  Create Service
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onEdit={() => {
                    setSelectedService(service);
                    setServiceDrawerMode('edit');
                    setServiceDrawerOpen(true);
                  }}
                  onManageStylists={() => {
                    setSelectedService(service);
                    setOverridesModalOpen(true);
                  }}
                  onToggleActive={() => handleToggleServiceActive(service)}
                  onDelete={() => setDeleteServiceTarget(service)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Categories Management */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          {isLoadingCategories ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-[var(--muted)] animate-pulse" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex h-[35vh] flex-col items-center justify-center border border-dashed border-border/80 rounded-[var(--panel-radius)] bg-glass text-center p-6">
              <div className="text-3xl mb-3">🏷️</div>
              <h3 className="text-base font-semibold text-[var(--foreground)]">No categories defined</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-1.5 max-w-sm">
                Group services together (e.g. "Haircuts", "Color", "Nail Treatments") to organize your catalog.
              </p>
              <button
                onClick={() => {
                  setCategoryDrawerMode('create');
                  setSelectedCategory(null);
                  setCategoryDrawerOpen(true);
                }}
                className="mt-4 px-4 py-1.5 text-xs font-semibold rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors cursor-pointer"
              >
                Create Category
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="card bg-[var(--background)] border border-border rounded-[var(--panel-radius)] p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-[var(--foreground)]">
                          {cat.name}
                        </h4>
                        <p className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mt-1">
                          {cat._count?.services ?? 0} service{(cat._count?.services ?? 0) !== 1 ? 's' : ''}
                        </p>
                      </div>

                      {/* Options menu */}
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedCategory(cat);
                            setCategoryDrawerMode('edit');
                            setCategoryDrawerOpen(true);
                          }}
                          className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-primary transition-colors cursor-pointer focus:outline-none"
                          title="Edit Category"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => {
                            if (cat._count && cat._count.services > 0) {
                              setDeleteCategoryBlockedTarget(cat);
                            } else {
                              setDeleteCategoryTarget(cat);
                            }
                          }}
                          className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-red-500 transition-colors cursor-pointer focus:outline-none"
                          title="Delete Category"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4h8v2" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--muted-foreground)] mt-2 line-clamp-2">
                      {cat.description || 'No description provided.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Service Form Drawer ──────────────────────────────────────────────── */}
      <Drawer
        open={serviceDrawerOpen}
        onClose={() => {
          setServiceDrawerOpen(false);
          setSelectedService(null);
        }}
        title={serviceDrawerMode === 'create' ? 'Create Service' : 'Edit Service'}
        widthClassName="max-w-xl"
      >
        <div className="py-4">
          <ServiceForm
            mode={serviceDrawerMode}
            service={selectedService ?? undefined}
            categories={categories}
            isSubmitting={createServiceMutation.isPending || updateServiceMutation.isPending}
            onSubmit={serviceDrawerMode === 'create' ? handleCreateService : handleUpdateService}
            onCancel={() => {
              setServiceDrawerOpen(false);
              setSelectedService(null);
            }}
          />
        </div>
      </Drawer>

      {/* ─── Category Form Drawer ─────────────────────────────────────────────── */}
      <Drawer
        open={categoryDrawerOpen}
        onClose={() => {
          setCategoryDrawerOpen(false);
          setSelectedCategory(null);
        }}
        title={categoryDrawerMode === 'create' ? 'Create Category' : 'Edit Category'}
        widthClassName="max-w-xl"
      >
        <div className="py-4">
          <CategoryForm
            mode={categoryDrawerMode}
            category={selectedCategory ?? undefined}
            isSubmitting={createCategoryMutation.isPending || updateCategoryMutation.isPending}
            onSubmit={categoryDrawerMode === 'create' ? handleCreateCategory : handleUpdateCategory}
            onCancel={() => {
              setCategoryDrawerOpen(false);
              setSelectedCategory(null);
            }}
          />
        </div>
      </Drawer>

      {/* ─── Stylist Overrides Modal ──────────────────────────────────────────── */}
      <Modal
        open={overridesModalOpen}
        onClose={() => {
          setOverridesModalOpen(false);
          setSelectedService(null);
        }}
        title={`Stylist Assignments — ${selectedService?.name}`}
      >
        {selectedService && <StylistOverrideForm service={selectedService} />}
      </Modal>

      {/* ─── Confirmations dialogs ───────────────────────────────────────────── */}

      {/* Delete Service Alert */}
      <ConfirmDialog
        open={deleteServiceTarget !== null}
        title="Delete Service"
        description={`Are you sure you want to delete service "${deleteServiceTarget?.name}"? Historically completed bookings will preserve their details, but the service will no longer be visible for future appointments.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDeleteService}
        onClose={() => setDeleteServiceTarget(null)}
      />

      {/* Delete Category Alert */}
      <ConfirmDialog
        open={deleteCategoryTarget !== null}
        title="Delete Category"
        description={`Are you sure you want to delete service category "${deleteCategoryTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDeleteCategory}
        onClose={() => setDeleteCategoryTarget(null)}
      />

      {/* Delete Category Blocked Alert */}
      <ConfirmDialog
        open={deleteCategoryBlockedTarget !== null}
        showCancel={false}
        confirmLabel="Understood"
        title="Category Deletion Blocked"
        description={`The service category "${deleteCategoryBlockedTarget?.name}" currently contains ${
          deleteCategoryBlockedTarget?._count?.services ?? 0
        } service(s). You must re-assign or delete those services before deleting this category.`}
        onConfirm={() => setDeleteCategoryBlockedTarget(null)}
        onClose={() => setDeleteCategoryBlockedTarget(null)}
      />
    </div>
  );
}
