import { useEffect, useState } from 'react';
import { admin } from '@/lib/api';
import type { Brand, Product } from '@/types';
import { getDB } from '@/lib/db';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, Row, TableHead, SmallBtn, Field, EmptyRow } from '@/components/admin/kit';
import { Modal } from '@/components/ui/Modal';

export function AdminBrands() {
  const { push } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<{ open: boolean; editing: Brand | null; name: string }>({ open: false, editing: null, name: '' });
  const [busy, setBusy] = useState(false);

  const reload = () => {
    setBrands(getDB().brands.slice());
    setProducts(getDB().products.slice());
  };
  useEffect(reload, []);

  const save = async () => {
    setBusy(true);
    try {
      if (form.editing) await admin.updateBrand(form.editing._id, { name: form.name });
      else await admin.createBrand({ name: form.name });
      push(form.editing ? 'Brand updated' : 'Brand added');
      setForm({ open: false, editing: null, name: '' });
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not save the brand', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await admin.deleteBrand(id);
      push('Brand deleted', 'info');
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete', 'error');
    }
  };

  return (
    <div>
      <PageHead title="Brands" subtitle={`${brands.length} labels in the catalogue.`} action={<SmallBtn tone="ink" onClick={() => setForm({ open: true, editing: null, name: '' })}>New brand</SmallBtn>} />

      <Panel flush>
        <TableHead cols="sm:grid-cols-[1fr_90px_140px]" labels={['Brand', 'Products', 'Actions']} />
        {brands.map((b) => (
          <Row key={b._id} cols="sm:grid-cols-[1fr_90px_140px]">
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-medium text-ink">{b.name}</span>
              <span className="block text-[11px] text-ink-mute">/{b.slug}</span>
            </span>
            <span className="text-[12.5px] text-ink-soft">{products.filter((p) => p.brand === b._id).length}</span>
            <span className="flex gap-1.5">
              <SmallBtn onClick={() => setForm({ open: true, editing: b, name: b.name })}>Rename</SmallBtn>
              <SmallBtn tone="danger" onClick={() => void remove(b._id)}>Delete</SmallBtn>
            </span>
          </Row>
        ))}
        {brands.length === 0 && <EmptyRow>No brands.</EmptyRow>}
      </Panel>

      <Modal
        open={form.open}
        onClose={() => setForm({ open: false, editing: null, name: '' })}
        title={form.editing ? 'Rename brand' : 'New brand'}
        footer={
          <>
            <SmallBtn onClick={() => setForm({ open: false, editing: null, name: '' })}>Cancel</SmallBtn>
            <SmallBtn tone="ink" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save'}</SmallBtn>
          </>
        }
      >
        <Field label="Name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" /></Field>
      </Modal>
    </div>
  );
}
