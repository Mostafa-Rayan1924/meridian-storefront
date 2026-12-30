import { useEffect, useState } from 'react';
import { addresses as addressesApi } from '@/lib/api';
import type { Address } from '@/types';
import { useToast } from '@/context/ToastContext';
import { Modal } from '@/components/ui/Modal';
import { IconPlus, IconTrash } from '@/components/ui/Icons';

const blank = { alias: '', details: '', city: '', postalCode: '', phone: '' };

export function AccountAddresses() {
  const { push } = useToast();
  const [list, setList] = useState<Address[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);

  const load = () => void addressesApi.list().then(setList);
  useEffect(load, []);

  const save = async () => {
    setBusy(true);
    try {
      await addressesApi.add(form);
      push('Address saved');
      setOpen(false);
      setForm(blank);
      load();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not save the address', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    await addressesApi.remove(id);
    push('Address removed', 'info');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-[18px] font-medium">Delivery addresses</h2>
        <button type="button" onClick={() => setOpen(true)} className="btn-ghost gap-1.5 px-4 py-2 text-[12.5px]">
          <IconPlus width={14} height={14} /> Add address
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {list.map((a) => (
          <div key={a._id} className="card relative p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-mute">{a.alias}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
              {a.details}
              <br />
              {a.city} {a.postalCode}
              <br />
              {a.phone}
            </p>
            <button
              type="button"
              onClick={() => void remove(a._id)}
              className="absolute right-3 top-3 rounded-full p-1.5 text-ink-mute transition hover:bg-ink/5 hover:text-sale"
              aria-label={`Delete ${a.alias} address`}
            >
              <IconTrash width={15} height={15} />
            </button>
          </div>
        ))}
        {list.length === 0 && (
          <p className="rounded-card border border-dashed border-line px-5 py-10 text-center text-[13px] text-ink-mute sm:col-span-2">
            No addresses yet. Add one so orders know where to go.
          </p>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add an address"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-4 py-2 text-[13px]">Cancel</button>
            <button type="button" disabled={busy} onClick={() => void save()} className="btn-primary px-5 py-2 text-[13px]">
              {busy ? 'Saving…' : 'Save address'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="label" htmlFor="alias">Label</label>
            <input id="alias" value={form.alias} onChange={(e) => setForm({ ...form, alias: e.target.value })} placeholder="Home, Work…" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="details">Address</label>
            <input id="details" value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="Street, building, apartment" className="field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="city">City</label>
              <input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="postal">Postal code</label>
              <input id="postal" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="field" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
