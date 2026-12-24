import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { CatalogItem, CurrencyCode } from '../types/invoice';
import { createId, formatCurrency } from '../utils/invoiceMath';
import { Modal } from './Modal';

interface CatalogViewProps {
  catalog: CatalogItem[];
  defaultCurrency: CurrencyCode;
  onSaveItem: (item: CatalogItem) => void;
  onDeleteItem: (id: string) => void;
  onAddToActiveInvoice: (item: CatalogItem) => void;
}

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/15 focus:outline-none';
const labelClass = 'block text-xs font-medium text-slate-600 mb-1.5';

function blankItem(): CatalogItem {
  return {
    id: createId('cat'),
    name: '',
    description: '',
    sku: '',
    unit: 'hrs',
    rate: 0,
    taxable: true,
  };
}

export function CatalogView({
  catalog,
  defaultCurrency,
  onSaveItem,
  onDeleteItem,
  onAddToActiveInvoice,
}: CatalogViewProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CatalogItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q)
    );
  }, [catalog, search]);

  const openAdd = () => {
    setEditing(blankItem());
    setIsNew(true);
    setError('');
  };

  const openEdit = (item: CatalogItem) => {
    setEditing({ ...item });
    setIsNew(false);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim()) {
      setError('Item or service name is required.');
      return;
    }
    if (!Number.isFinite(editing.rate) || editing.rate < 0) {
      setError('Rate must be 0 or greater.');
      return;
    }
    onSaveItem({ ...editing, name: editing.name.trim() });
    setEditing(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">
            Save reusable services and products for quick line-item insertion.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Item
        </button>
      </header>

      <div className="relative max-w-sm">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search items or SKU..."
          aria-label="Search catalog"
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">
              {catalog.length === 0 ? 'No catalog items yet' : 'No matching items'}
            </p>
            <p className="text-xs text-slate-500">
              {catalog.length === 0
                ? 'Save hourly rates, retainers, or flat-fee packages here.'
                : 'Try a different search query.'}
            </p>
            {catalog.length === 0 && (
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add First Item
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">Item</th>
                  <th className="py-3 px-3 hidden sm:table-cell">SKU</th>
                  <th className="py-3 px-3 hidden md:table-cell">Tax</th>
                  <th className="py-3 px-3 text-right">Rate</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 pl-5 pr-3 max-w-md">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      {item.description && (
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-3 font-mono text-xs text-slate-500 hidden sm:table-cell whitespace-nowrap">
                      {item.sku || '—'}
                    </td>
                    <td className="py-4 px-3 text-xs text-slate-600 hidden md:table-cell whitespace-nowrap">
                      {item.taxable ? 'Taxable' : 'Exempt'}
                    </td>
                    <td className="py-4 px-3 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.rate, defaultCurrency)}
                      <span className="text-slate-400"> / {item.unit || 'unit'}</span>
                    </td>
                    <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAddToActiveInvoice(item)}
                          className="px-2.5 py-1.5 text-xs font-medium text-[#0F4C3A] bg-[#EDF4F1] hover:bg-[#DFECE7] rounded-md transition-colors whitespace-nowrap"
                        >
                          Add to draft
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={Boolean(editing)}
        title={isNew ? 'Add catalog item' : 'Edit catalog item'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cat-name" className={labelClass}>
                Name *
              </label>
              <input
                id="cat-name"
                type="text"
                value={editing.name}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  setError('');
                }}
                className={inputClass}
                placeholder="Frontend Engineering"
              />
            </div>

            <div>
              <label htmlFor="cat-desc" className={labelClass}>
                Description
              </label>
              <textarea
                id="cat-desc"
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="cat-sku" className={labelClass}>
                  SKU / Code
                </label>
                <input
                  id="cat-sku"
                  type="text"
                  value={editing.sku}
                  onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="cat-unit" className={labelClass}>
                  Unit
                </label>
                <select
                  id="cat-unit"
                  value={editing.unit}
                  onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
                  className={inputClass}
                >
                  <option value="hrs">hrs</option>
                  <option value="fixed">fixed</option>
                  <option value="unit">unit</option>
                  <option value="day">day</option>
                  <option value="month">month</option>
                  <option value="item">item</option>
                </select>
              </div>
              <div>
                <label htmlFor="cat-rate" className={labelClass}>
                  Rate ({defaultCurrency})
                </label>
                <input
                  id="cat-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={editing.rate}
                  onChange={(e) =>
                    setEditing({ ...editing, rate: parseFloat(e.target.value) || 0 })
                  }
                  className={`${inputClass} font-mono text-right tabular-nums`}
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={editing.taxable}
                onChange={(e) => setEditing({ ...editing, taxable: e.target.checked })}
                className="rounded border-slate-300 text-[#0F4C3A] focus:ring-[#0F4C3A]"
              />
              Apply default invoice tax to this item
            </label>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C]"
              >
                Save Item
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        title="Delete catalog item"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from your catalog? Existing invoices are unaffected.`
            : undefined
        }
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTarget) onDeleteItem(deleteTarget.id);
              setDeleteTarget(null);
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Delete Item
          </button>
        </div>
      </Modal>
    </div>
  );
}
