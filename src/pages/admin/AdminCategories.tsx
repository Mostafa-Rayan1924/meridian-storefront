import { useEffect, useState } from 'react';
import { admin } from '@/lib/api';
import type { Category, Product, Subcategory } from '@/types';
import { getDB } from '@/lib/db';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, Row, TableHead, SmallBtn, Field, EmptyRow } from '@/components/admin/kit';
import { Modal } from '@/components/ui/Modal';

const images = ['/img/categories/tech.webp', '/img/categories/home.webp', '/img/categories/fashion.webp', '/img/categories/beauty.webp', '/img/categories/sports.webp'];

export function AdminCategories() {
  const { push } = useToast();
  const [cats, setCats] = useState<Category[]>([]);
  const [subs, setSubs] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catForm, setCatForm] = useState<{ open: boolean; editing: Category | null; name: string; image: string; order: string }>({ open: false, editing: null, name: '', image: images[0], order: '1' });
  const [subForm, setSubForm] = useState({ open: false, name: '', category: '' });
  const [busy, setBusy] = useState(false);

  const reload = () => {
    setCats(getDB().categories.slice().sort((a, b) => a.order - b.order));
    setSubs(getDB().subcategories.slice());
    setProducts(getDB().products.slice());
  };
  useEffect(reload, []);

  const count = (id: string) => products.filter((p) => p.category === id).length;
  const subCount = (id: string) => products.filter((p) => p.subcategory === id).length;

  const saveCategory = async () => {
    setBusy(true);
    try {
      if (catForm.editing) await admin.updateCategory(catForm.editing._id, { name: catForm.name, image: catForm.image, order: Number(catForm.order) });
      else await admin.createCategory({ name: catForm.name, image: catForm.image, order: Number(catForm.order) });
      push(catForm.editing ? 'Category updated' : 'Category added');
      setCatForm({ ...catForm, open: false });
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not save the category', 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveSub = async () => {
    setBusy(true);
    try {
      await admin.createSubcategory({ name: subForm.name, category: subForm.category });
      push('Subcategory added');
      setSubForm({ open: false, name: '', category: '' });
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not add the subcategory', 'error');
    } finally {
      setBusy(false);
    }
  };

  const removeCategory = async (id: string) => {
    try {
      await admin.deleteCategory(id);
      push('Category deleted', 'info');
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete', 'error');
    }
  };

  const removeSub = async (id: string) => {
    try {
      await admin.deleteSubcategory(id);
      push('Subcategory deleted', 'info');
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHead
        title="Categories"
        subtitle="Departments and the subcategories filed under them."
        action={
          <div className="flex gap-2">
            <SmallBtn onClick={() => setSubForm({ open: true, name: '', category: cats[0]?._id ?? '' })}>New subcategory</SmallBtn>
            <SmallBtn tone="ink" onClick={() => setCatForm({ open: true, editing: null, name: '', image: images[0], order: String(cats.length + 1) })}>New category</SmallBtn>
          </div>
        }
      />

      <Panel title="Departments" flush>
        <TableHead cols="sm:grid-cols-[1fr_90px_80px_130px]" labels={['Category', 'Products', 'Order', 'Actions']} />
        {cats.map((c) => (
          <Row key={c._id} cols="sm:grid-cols-[1fr_90px_80px_130px]">
            <div className="flex min-w-0 items-center gap-3">
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F1ECE3]">
                <img src={c.image} alt="" className="shot h-full w-full object-contain p-1" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-medium text-ink">{c.name}</span>
                <span className="block text-[11px] text-ink-mute">/{c.slug}</span>
              </span>
            </div>
            <span className="text-[12.5px] text-ink-soft">{count(c._id)}</span>
            <span className="text-[12.5px] text-ink-soft">{c.order}</span>
            <span className="flex gap-1.5">
              <SmallBtn onClick={() => setCatForm({ open: true, editing: c, name: c.name, image: c.image, order: String(c.order) })}>Edit</SmallBtn>
              <SmallBtn tone="danger" onClick={() => void removeCategory(c._id)}>Delete</SmallBtn>
            </span>
          </Row>
        ))}
        {cats.length === 0 && <EmptyRow>No categories.</EmptyRow>}
      </Panel>

      <Panel title="Subcategories" flush>
        <TableHead cols="sm:grid-cols-[1fr_140px_90px_110px]" labels={['Subcategory', 'Category', 'Products', 'Actions']} />
        {subs.map((s) => (
          <Row key={s._id} cols="sm:grid-cols-[1fr_140px_90px_110px]">
            <span className="text-[12.5px] font-medium text-ink">{s.name}</span>
            <span className="text-[12px] text-ink-soft">{cats.find((c) => c._id === s.category)?.name ?? '—'}</span>
            <span className="text-[12.5px] text-ink-soft">{subCount(s._id)}</span>
            <span><SmallBtn tone="danger" onClick={() => void removeSub(s._id)}>Delete</SmallBtn></span>
          </Row>
        ))}
        {subs.length === 0 && <EmptyRow>No subcategories.</EmptyRow>}
      </Panel>

      <Modal
        open={catForm.open}
        onClose={() => setCatForm({ ...catForm, open: false })}
        title={catForm.editing ? 'Edit category' : 'New category'}
        footer={
          <>
            <SmallBtn onClick={() => setCatForm({ ...catForm, open: false })}>Cancel</SmallBtn>
            <SmallBtn tone="ink" disabled={busy} onClick={() => void saveCategory()}>{busy ? 'Saving…' : 'Save'}</SmallBtn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Name"><input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="field" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Order"><input type="number" value={catForm.order} onChange={(e) => setCatForm({ ...catForm, order: e.target.value })} className="field" /></Field>
            <Field label="Image">
              <select value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })} className="field">
                {images.map((src) => <option key={src} value={src}>{src.split('/').pop()}</option>)}
              </select>
            </Field>
          </div>
        </div>
      </Modal>

      <Modal
        open={subForm.open}
        onClose={() => setSubForm({ ...subForm, open: false })}
        title="New subcategory"
        footer={
          <>
            <SmallBtn onClick={() => setSubForm({ ...subForm, open: false })}>Cancel</SmallBtn>
            <SmallBtn tone="ink" disabled={busy} onClick={() => void saveSub()}>{busy ? 'Saving…' : 'Add'}</SmallBtn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Name"><input value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} className="field" /></Field>
          <Field label="Parent category">
            <select value={subForm.category} onChange={(e) => setSubForm({ ...subForm, category: e.target.value })} className="field">
              {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
      </Modal>
    </div>
  );
}
