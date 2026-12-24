import { useMemo, useState } from 'react';
import { Pencil, Plus, ReceiptText, Search, Trash2 } from 'lucide-react';
import type { Client, CurrencyCode, Invoice } from '../types/invoice';
import { calculateInvoiceTotals, createId, formatCurrency } from '../utils/invoiceMath';
import { Modal } from './Modal';

interface ClientsViewProps {
  clients: Client[];
  invoices: Invoice[];
  defaultCurrency: CurrencyCode;
  onSaveClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
  onCreateInvoiceForClient: (client: Client) => void;
}

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/15 focus:outline-none';
const labelClass = 'block text-xs font-medium text-slate-600 mb-1.5';

function blankClient(): Client {
  return {
    id: createId('cli'),
    name: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    taxId: '',
    notes: '',
    createdAt: new Date().toISOString(),
  };
}

export function ClientsView({
  clients,
  invoices,
  defaultCurrency,
  onSaveClient,
  onDeleteClient,
  onCreateInvoiceForClient,
}: ClientsViewProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Client | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  const statsByClient = useMemo(() => {
    const map = new Map<string, { count: number; billed: number }>();
    for (const inv of invoices) {
      if (!inv.clientId) continue;
      const cur = map.get(inv.clientId) ?? { count: 0, billed: 0 };
      const totals = calculateInvoiceTotals(inv);
      map.set(inv.clientId, {
        count: cur.count + 1,
        billed: cur.billed + totals.grandTotal,
      });
    }
    return map;
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const openAdd = () => {
    setEditing(blankClient());
    setIsNew(true);
    setError('');
  };

  const openEdit = (client: Client) => {
    setEditing({ ...client });
    setIsNew(false);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim()) {
      setError('Client or company name is required.');
      return;
    }
    if (editing.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editing.email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    onSaveClient({ ...editing, name: editing.name.trim(), email: editing.email.trim() });
    setEditing(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">Clients</h1>
          <p className="mt-1 text-sm text-slate-500">
            Save billing details once and autofill them into any invoice.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Client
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
          placeholder="Search clients..."
          aria-label="Search clients"
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">
              {clients.length === 0 ? 'No clients saved yet' : 'No matching clients'}
            </p>
            <p className="text-xs text-slate-500">
              {clients.length === 0
                ? 'Add a client to reuse their address, email, and tax ID.'
                : 'Try another search term.'}
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add First Client
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filtered.map((client) => {
              const stats = statsByClient.get(client.id) ?? { count: 0, billed: 0 };
              return (
                <div
                  key={client.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold text-slate-900">{client.name}</p>
                    <p className="text-xs text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5">
                      {client.contactName && <span>{client.contactName}</span>}
                      {client.contactName && client.email && <span aria-hidden="true">·</span>}
                      {client.email && <span>{client.email}</span>}
                      {client.phone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{client.phone}</span>
                        </>
                      )}
                    </p>
                    <p className="text-xs font-mono text-slate-500 tabular-nums">
                      {stats.count} {stats.count === 1 ? 'invoice' : 'invoices'} ·{' '}
                      {formatCurrency(stats.billed, defaultCurrency)} billed
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onCreateInvoiceForClient(client)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F4C3A] bg-[#EDF4F1] hover:bg-[#DFECE7] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
                      New invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(client)}
                      aria-label={`Edit ${client.name}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(client)}
                      aria-label={`Delete ${client.name}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Client Modal */}
      <Modal
        open={Boolean(editing)}
        title={isNew ? 'Add client' : 'Edit client'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="cli-name" className={labelClass}>
                  Company / client name *
                </label>
                <input
                  id="cli-name"
                  type="text"
                  value={editing.name}
                  onChange={(e) => {
                    setEditing({ ...editing, name: e.target.value });
                    setError('');
                  }}
                  className={inputClass}
                  placeholder="Meridian Architecture"
                />
              </div>
              <div>
                <label htmlFor="cli-contact" className={labelClass}>
                  Contact person
                </label>
                <input
                  id="cli-contact"
                  type="text"
                  value={editing.contactName}
                  onChange={(e) => setEditing({ ...editing, contactName: e.target.value })}
                  className={inputClass}
                  placeholder="Claire Bennett"
                />
              </div>
              <div>
                <label htmlFor="cli-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="cli-email"
                  type="email"
                  value={editing.email}
                  onChange={(e) => {
                    setEditing({ ...editing, email: e.target.value });
                    setError('');
                  }}
                  className={inputClass}
                  placeholder="accounts@client.com"
                />
              </div>
              <div>
                <label htmlFor="cli-phone" className={labelClass}>
                  Phone
                </label>
                <input
                  id="cli-phone"
                  type="text"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cli-tax" className={labelClass}>
                  Tax ID / VAT
                </label>
                <input
                  id="cli-tax"
                  type="text"
                  value={editing.taxId}
                  onChange={(e) => setEditing({ ...editing, taxId: e.target.value })}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cli-address" className={labelClass}>
                  Billing address
                </label>
                <textarea
                  id="cli-address"
                  rows={2}
                  value={editing.address}
                  onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cli-notes" className={labelClass}>
                  Internal notes
                </label>
                <textarea
                  id="cli-notes"
                  rows={2}
                  value={editing.notes}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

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
                Save Client
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        title="Delete client"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.name} from your client directory? Existing invoices keep their billing snapshot.`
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
              if (deleteTarget) onDeleteClient(deleteTarget.id);
              setDeleteTarget(null);
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Delete Client
          </button>
        </div>
      </Modal>
    </div>
  );
}
