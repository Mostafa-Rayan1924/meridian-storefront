import { useState } from 'react';
import { Link } from 'react-router-dom';
import { reviews as reviewsApi } from '@/lib/api';
import type { Review } from '@/types';
import { useToast } from '@/context/ToastContext';
import { Rating } from '@/components/ui/Rating';
import { IconStar, IconTrash } from '@/components/ui/Icons';
import { initials, timeAgo } from '@/lib/format';

interface Props {
  productId: string;
  reviews: Review[];
  average: number;
  distribution: { star: number; count: number }[];
  currentUserId?: string;
  onChanged: () => void;
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          className={`transition ${n <= value ? 'text-star' : 'text-line hover:text-star/60'}`}
        >
          <IconStar width={22} height={22} />
        </button>
      ))}
    </div>
  );
}

export function ReviewSection({ productId, reviews, average, distribution, currentUserId, onChanged }: Props) {
  const { push } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [stars, setStars] = useState(5);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStars, setEditStars] = useState(5);

  const total = reviews.length;
  const mine = reviews.find((r) => r.user._id === currentUserId);

  const submit = async () => {
    setBusy(true);
    try {
      await reviewsApi.create(productId, { title, ratings: stars });
      push('Review published');
      setTitle('');
      setStars(5);
      setOpen(false);
      onChanged();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not save the review', 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (id: string) => {
    setBusy(true);
    try {
      await reviewsApi.update(id, { title: editTitle, ratings: editStars });
      push('Review updated');
      setEditing(null);
      onChanged();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not update the review', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await reviewsApi.remove(id);
      push('Review deleted', 'info');
      onChanged();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete the review', 'error');
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <div>
        <div className="flex items-end gap-3">
          <span className="font-display text-[46px] leading-none">{average.toFixed(1)}</span>
          <div className="pb-1.5">
            <Rating value={average} size={14} />
            <p className="mt-1 text-[12px] text-ink-mute">{total} review{total === 1 ? '' : 's'}</p>
          </div>
        </div>
        <div className="mt-5 space-y-1.5">
          {distribution.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-2.5 text-[11.5px] text-ink-mute">
              <span className="w-3 tabular-nums">{star}</span>
              <IconStar width={11} height={11} className="text-star" />
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-star" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
              </div>
              <span className="w-4 text-right tabular-nums">{count}</span>
            </div>
          ))}
        </div>

        {!currentUserId ? (
          <Link to="/login" className="btn-ghost mt-6 w-full text-[13px]">Sign in to write a review</Link>
        ) : mine ? (
          <p className="mt-6 rounded-xl bg-paper px-4 py-3 text-[12px] text-ink-soft">
            You reviewed this product. Use the pencil next to your review to change it.
          </p>
        ) : (
          <button type="button" onClick={() => setOpen((v) => !v)} className="btn-primary mt-6 w-full text-[13px]">
            {open ? 'Cancel' : 'Write a review'}
          </button>
        )}

        {open && currentUserId && !mine && (
          <div className="mt-4 rounded-card border border-line bg-surface p-4">
            <p className="label">Your rating</p>
            <StarPicker value={stars} onChange={setStars} />
            <p className="label mt-4">Title</p>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sum it up in a line" className="field" />
            <button type="button" disabled={busy || !title.trim()} onClick={() => void submit()} className="btn-accent mt-4 w-full text-[13px]">
              {busy ? 'Publishing…' : 'Publish review'}
            </button>
          </div>
        )}
      </div>

      <div>
        {reviews.length === 0 ? (
          <p className="rounded-card border border-line bg-surface px-6 py-10 text-center text-[13px] text-ink-mute">
            No reviews yet. Be the first to write one.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {reviews.map((r) => {
              const own = r.user._id === currentUserId;
              return (
                <li key={r._id} className="py-5 first:pt-0">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/[0.07] text-[11px] font-semibold text-ink-soft">
                      {initials(r.user.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13px] font-medium text-ink">{r.user.name}</p>
                        {own && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-dark">You</span>}
                        <span className="text-[11px] text-ink-mute">· {timeAgo(r.createdAt)}</span>
                      </div>
                      <div className="mt-1"><Rating value={r.ratings} size={12} /></div>

                      {editing === r._id ? (
                        <div className="mt-3 rounded-xl border border-line bg-surface p-3">
                          <StarPicker value={editStars} onChange={setEditStars} />
                          <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="field mt-3" />
                          <div className="mt-3 flex gap-2">
                            <button type="button" disabled={busy} onClick={() => void saveEdit(r._id)} className="btn-accent px-4 py-2 text-[12px]">Save</button>
                            <button type="button" onClick={() => setEditing(null)} className="btn-ghost px-4 py-2 text-[12px]">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-2 text-[14px] font-medium text-ink">{r.title}</p>
                          {own && (
                            <div className="mt-2 flex items-center gap-3 text-[11.5px]">
                              <button
                                type="button"
                                onClick={() => { setEditing(r._id); setEditTitle(r.title); setEditStars(r.ratings); }}
                                className="text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void remove(r._id)}
                                className="inline-flex items-center gap-1 text-ink-mute transition hover:text-sale"
                              >
                                <IconTrash width={13} height={13} /> Delete
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
