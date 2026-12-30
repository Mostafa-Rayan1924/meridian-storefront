import { useEffect, useMemo, useState } from 'react';
import { admin, brands as brandsApi, categories as categoriesApi, subcategories as subcategoriesApi } from '@/lib/api';
import type { Brand, Category, Product, Subcategory } from '@/types';
import { getDB } from '@/lib/db';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, Row, TableHead, SmallBtn, Field, EmptyRow } from '@/components/admin/kit';
import { Modal } from '@/components/ui/Modal';
import { money } from '@/lib/format';

const blank = {
  title: '', description: '', price: '', priceAfterDiscount: '', quantity: '10',
  category: '', subcategory: '', brand: '', colors: '', imageCover: '',
};

export function AdminProducts() {
  const { push } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [subs, setSubs] = useState<Subcategory[]>([]);
  const [brandList, setBrandList] = useState<Brand[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<Product | null>(null);

  const reload = () => {
    setProducts(getDB().products.slice());
    setCats(getDB().categories.slice());
    setSubs(getDB().subcategories.slice());
    setBrandList(getDB().brands.slice());
  };

  useEffect(() => {
    reload();
    void Promise.all([categoriesApi.list(), subcategoriesApi.list(), brandsApi.list()]).then(() => reload());
  }, []);

  const images = useMemo(() => Array.from(new Set(getDB().products.map((p) => p.imageCover))), [products]);

  const startNew = () => {
    setEditing(null);
    setForm({ ...blank, category: cats[0]?._id ?? '', brand: brandList[0]?._id ?? '', imageCover: images[0] ?? '' });
    setOpen(true);
  };

  const startEdit = (p: Product) => {
    setEditing(p);
    setForm({
      title: p.title,
      description: p.description,
      price: String(p.price),
      priceAfterDiscount: p.priceAfterDiscount ? String(p.priceAfterDiscount) : '',
      quantity: String(p.quantity),
      category: p.category,
      subcategory: p.subcategory,
      brand: p.brand,
      colors: p.colors.join(', '),
      imageCover: p.imageCover,
    });
    setOpen(true);
  };

  const subsForCat = subs.filter((s) => s.category === form.category);

  const save = async () => {
    setBusy(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        priceAfterDiscount: form.priceAfterDiscount ? Number(form.priceAfterDiscount) : undefined,
        quantity: Number(form.quantity),
        category: form.category,
        subcategory: form.subcategory || subsForCat[0]?._id,
        brand: form.brand,
        colors: form.colors.split(',').map((c) => c.trim()).filter(Boolean),
        imageCover: form.imageCover,
      };
      if (editing) await admin.updateProduct(editing._id, payload);
      else await admin.createProduct(payload as Parameters<typeof admin.createProduct>[0]);
      push(editing ? 'Product updated' : 'Product added');
      setOpen(false);
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not save the product', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm) return;
    try {
      await admin.deleteProduct(confirm._id);
      push('Product deleted', 'info');
      setConfirm(null);
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete the product', 'error');
    }
  };

  return (
    <div>
      <PageHead title="Products" subtitle={`${products.length} products in the catalogue.`} action={<SmallBtn tone="ink" onClick={startNew}>New product</SmallBtn>} />

      <Panel flush>
        <TableHead cols="sm:grid-cols-[1fr_120px_80px_130px]" labels={['Product', 'Price', 'Stock', 'Actions']} />
        {products.map((p) => (
          <Row key={p._id} cols="sm:grid-cols-[1fr_120px_80px_130px]">
            <div className="flex min-w-0 items-center gap-3">
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F1ECE3]">
                <img src={p.imageCover} alt="" className="shot h-full w-full object-contain p-1" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-medium text-ink">{p.title}</span>
                <span className="block truncate text-[11px] text-ink-mute">
                  {cats.find((c) => c._id === p.category)?.name} · {brandList.find((b) => b._id === p.brand)?.name}
                </span>
              </span>
            </div>
            <span className="text-[12.5px]">
              {money(p.priceAfterDiscount ?? p.price)}
              {p.priceAfterDiscount && <span className="ml-1.5 text-[11px] text-ink-mute line-through">{money(p.price)}</span>}
            </span>
            <span className={`text-[12.5px] ${p.quantity <= 8 ? 'text-sale' : 'text-ink-soft'}`}>
              <span className="mr-1 text-ink-mute sm:hidden">Stock</span>
              {p.quantity}
            </span>
            <span className="flex gap-1.5">
              <SmallBtn onClick={() => startEdit(p)}>Edit</SmallBtn>
              <SmallBtn tone="danger" onClick={() => setConfirm(p)}>Delete</SmallBtn>
            </span>
          </Row>
        ))}
        {products.length === 0 && <EmptyRow>No products yet.</EmptyRow>}
      </Panel>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit product' : 'New product'}
        footer={
          <>
            <SmallBtn onClick={() => setOpen(false)}>Cancel</SmallBtn>
            <SmallBtn tone="ink" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save product'}</SmallBtn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Title"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="field" /></Field>
          <Field label="Description"><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="field resize-none" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price"><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="field" /></Field>
            <Field label="Sale price" hint="Leave empty for none"><input type="number" value={form.priceAfterDiscount} onChange={(e) => setForm({ ...form, priceAfterDiscount: e.target.value })} className="field" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock"><input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="field" /></Field>
            <Field label="Colours" hint="Comma separated"><input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="field" placeholder="Silver, Blue" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: '' })} className="field">
                {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Subcategory">
              <select value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="field">
                {subsForCat.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand">
              <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="field">
                {brandList.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </Field>
            <Field label="Photo">
              <select value={form.imageCover} onChange={(e) => setForm({ ...form, imageCover: e.target.value })} className="field">
                {images.map((src) => <option key={src} value={src}>{src.split('/')[3]}</option>)}
              </select>
            </Field>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Delete this product?"
        footer={
          <>
            <SmallBtn onClick={() => setConfirm(null)}>Keep it</SmallBtn>
            <SmallBtn tone="danger" onClick={() => void remove()}>Delete</SmallBtn>
          </>
        }
      >
        {confirm?.title} will be removed from the catalogue, along with its reviews and any cart entries.
      </Modal>
    </div>
  );
}
