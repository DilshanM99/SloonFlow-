import React, { useState } from 'react';
import { useUsers, type Employee } from '../../hooks/use-users.js';
import {
  useStylistOverrides,
  useUpsertStylistOverride,
  useRemoveStylistOverride,
  type Service,
} from '../../hooks/use-services.js';
import { formatPrice, formatDuration } from '../../lib/format.js';

interface StylistOverrideFormProps {
  service: Service;
}

export function StylistOverrideForm({ service }: StylistOverrideFormProps) {
  // Query active employees
  const { data: employeesData, isLoading: isLoadingEmployees } = useUsers({ isActive: true });
  const employees = employeesData?.users ?? [];

  // Query overrides
  const { data: overrides = [], isLoading: isLoadingOverrides } = useStylistOverrides(service.id);

  // Mutations
  const upsertMutation = useUpsertStylistOverride(service.id);
  const removeMutation = useRemoveStylistOverride(service.id);

  // Form state
  const [selectedStylistId, setSelectedStylistId] = useState<string>('');
  const [priceOverride, setPriceOverride] = useState<string>('');
  const [durationOverride, setDurationOverride] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleEdit = (stylistId: number, price: number | null, duration: number | null) => {
    setSelectedStylistId(String(stylistId));
    setPriceOverride(price ? (price / 100).toFixed(2) : '');
    setDurationOverride(duration ? String(duration) : '');
    setErrorMessage('');
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStylistId) {
      setErrorMessage('Please select a stylist');
      return;
    }

    const stylistId = Number(selectedStylistId);
    let price: number | null = null;
    let duration: number | null = null;

    if (priceOverride !== '') {
      const parsedPrice = parseFloat(priceOverride);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        setErrorMessage('Price must be a positive number');
        return;
      }
      price = Math.round(parsedPrice * 100);
    }

    if (durationOverride !== '') {
      const parsedDuration = parseInt(durationOverride);
      if (isNaN(parsedDuration) || parsedDuration < 5 || parsedDuration > 480) {
        setErrorMessage('Duration must be between 5 and 480 minutes');
        return;
      }
      duration = parsedDuration;
    }

    try {
      setErrorMessage('');
      await upsertMutation.mutateAsync({
        stylistId,
        price,
        duration,
      });
      // Clear form
      setSelectedStylistId('');
      setPriceOverride('');
      setDurationOverride('');
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.error?.message ?? 'Failed to assign stylist');
    }
  };

  const handleRemove = async (stylistId: number) => {
    try {
      setErrorMessage('');
      await removeMutation.mutateAsync(stylistId);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.error?.message ?? 'Failed to remove stylist');
    }
  };

  const isSubmitting = upsertMutation.isPending || removeMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="bg-[var(--muted)] border border-border rounded-xl p-4">
        <h4 className="text-sm font-semibold text-[var(--foreground)] mb-3">
          Assign Stylist & Set Overrides
        </h4>
        <form onSubmit={handleAssign} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Stylist Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
                Stylist
              </label>
              <select
                value={selectedStylistId}
                onChange={(e) => setSelectedStylistId(e.target.value)}
                disabled={isLoadingEmployees || isSubmitting}
                className="field-input field-select text-xs h-9 cursor-pointer"
              >
                <option value="">Select stylist...</option>
                {employees
                  .filter((emp: Employee) => !emp.isOwner) // owners are usually admin-only
                  .map((emp: Employee) => (
                    <option key={emp.id} value={String(emp.id)}>
                      {emp.firstName} {emp.lastName}
                    </option>
                  ))}
              </select>
            </div>

            {/* Price Override */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
                Custom Price ($)
              </label>
              <input
                type="text"
                value={priceOverride}
                onChange={(e) => setPriceOverride(e.target.value)}
                disabled={isSubmitting}
                placeholder={`Default: ${formatPrice(service.basePrice)}`}
                className="w-full px-2.5 py-1.5 text-xs rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
              />
            </div>

            {/* Duration Override */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
                Custom Duration (mins)
              </label>
              <input
                type="number"
                value={durationOverride}
                onChange={(e) => setDurationOverride(e.target.value)}
                disabled={isSubmitting}
                placeholder={`Default: ${formatDuration(service.baseDuration)}`}
                className="w-full px-2.5 py-1.5 text-xs rounded-md border border-border bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
              />
            </div>
          </div>

          {errorMessage && <p className="text-xs text-red-500">{errorMessage}</p>}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isSubmitting || !selectedStylistId}
              className="px-4 py-1.5 text-xs font-semibold rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white disabled:opacity-50 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {isSubmitting ? 'Saving...' : 'Assign & Save'}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-[var(--foreground)] mb-3">
          Assigned Stylists ({overrides.length})
        </h4>

        {isLoadingOverrides ? (
          <div className="flex items-center justify-center py-6">
            <svg className="animate-spin text-[var(--primary)]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          </div>
        ) : overrides.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-border rounded-xl text-xs text-[var(--muted-foreground)]">
            No stylists explicitly assigned. All stylists can perform this service at base rate.
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--muted)] border-b border-border text-[var(--muted-foreground)] uppercase font-semibold">
                <tr>
                  <th className="px-4 py-2">Stylist</th>
                  <th className="px-4 py-2">Price</th>
                  <th className="px-4 py-2">Duration</th>
                  <th className="px-4 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {overrides.map((ov) => {
                  const hasPriceOverride = ov.price !== null;
                  const hasDurationOverride = ov.duration !== null;

                  return (
                    <tr key={ov.id} className="hover:bg-white/30 dark:hover:bg-white/5 transition-colors">
                      <td className="px-4 py-2.5 font-medium text-[var(--foreground)]">
                        {ov.user ? `${ov.user.firstName} ${ov.user.lastName}` : `Stylist #${ov.userId}`}
                      </td>
                      <td className="px-4 py-2.5">
                        {hasPriceOverride ? (
                          <span className="font-semibold text-[var(--primary)]">
                            {formatPrice(ov.price!)}
                          </span>
                        ) : (
                          <span className="text-[var(--muted-foreground)]">
                            Base ({formatPrice(service.basePrice)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {hasDurationOverride ? (
                          <span className="font-semibold">
                            {formatDuration(ov.duration!)}
                          </span>
                        ) : (
                          <span className="text-[var(--muted-foreground)]">
                            Base ({formatDuration(service.baseDuration)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(ov.userId, ov.price ?? null, ov.duration ?? null)}
                          disabled={isSubmitting}
                          className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] cursor-pointer transition-colors"
                          title="Edit override values"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(ov.userId)}
                          disabled={isSubmitting}
                          className="p-1 rounded-md text-red-500 hover:bg-red-500/10 cursor-pointer transition-colors"
                          title="Remove assignment & overrides"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
