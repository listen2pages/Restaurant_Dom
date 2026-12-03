'use client';

import { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Search, Upload, X } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { LiveMenuItem } from '@/utils/live/types';
import { formatLiveMoney } from '@/utils/live/validate';
import { getLiveCopy } from './i18n';

export type SaveDishPayload = {
  id?: string;
  name: string;
  category: string;
  sale_price: number;
  description: string;
  diet: string;
  allergens: string[];
  prep_minutes: number | null;
  image_path?: string | null;
};

export default function LiveMenuManager({
  locale,
  mode,
  currency,
  menu,
  onToggleItem,
  onSaveDish,
}: {
  locale: Locale;
  mode: 'live' | 'demo';
  currency: string;
  menu: LiveMenuItem[];
  onToggleItem: (dishId: string, patch: { is_sold_out?: boolean; is_visible?: boolean }) => Promise<void>;
  onSaveDish: (dish: SaveDishPayload) => Promise<void>;
}) {
  const c = getLiveCopy(locale);
  const m = c.menu;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('__all__');
  const [editing, setEditing] = useState<SaveDishPayload | null>(null);
  const [allergenText, setAllergenText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const categories = useMemo(() => [...new Set(menu.map(d => d.category || m.otherCategory))], [menu, m.otherCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menu.filter(item => {
      if (category !== '__all__' && (item.category || m.otherCategory) !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [menu, category, query, m.otherCategory]);

  function openNew() {
    setError('');
    setAllergenText('');
    setEditing({
      name: '',
      category: categories[0] || m.defaultCategory,
      sale_price: 10,
      description: '',
      diet: '',
      allergens: [],
      prep_minutes: 10,
      image_path: null,
    });
  }

  function openEdit(item: LiveMenuItem) {
    setError('');
    setAllergenText(item.allergens.join(', '));
    setEditing({
      id: item.id,
      name: item.name,
      category: item.category,
      sale_price: item.sale_price,
      description: item.description,
      diet: item.diet,
      allergens: item.allergens,
      prep_minutes: item.prep_minutes,
      image_path: item.image_path,
    });
  }

  async function handlePhotoUpload(file: File) {
    if (mode !== 'live') return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/workspace-images', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setEditing(prev => (prev ? { ...prev, image_path: data.path } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const allergens = allergenText
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      await onSaveDish({ ...editing, allergens });
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save dish.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{m.title}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#647084' }}>{m.subtitle}</p>
        </div>
        <button type="button" className="live-btn live-btn-primary" onClick={openNew}>
          <Plus size={15} /> {m.addDish}
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="live-floor-pills">
          <button
            type="button"
            className={`live-floor-pill ${category === '__all__' ? 'active' : ''}`}
            onClick={() => setCategory('__all__')}
          >
            {m.allCategories} ({menu.length})
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              className={`live-floor-pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 230 }}>
          <Search
            size={14}
            color="#647084"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            className="live-input"
            style={{ paddingLeft: 32 }}
            placeholder={m.searchPlaceholder}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Menu Grid */}
      {filtered.length === 0 ? (
        <div
          style={{
            padding: 36,
            textAlign: 'center',
            background: '#ffffff',
            border: '1px dashed #cbd5e1',
            borderRadius: 14,
            color: '#647084',
            fontSize: 13,
          }}
        >
          {m.empty}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 12 }}>
          {filtered.map(item => (
            <div
              key={item.id}
              style={{
                background: '#ffffff',
                border: '1px solid var(--live-line)',
                borderRadius: 14,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                opacity: item.is_visible ? 1 : 0.65,
              }}
            >
              <div style={{ display: 'flex', gap: 12 }}>
                <div className="guest-dish-thumb" style={{ width: 60, height: 60, fontSize: 20 }}>
                  {item.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    item.name.slice(0, 1).toUpperCase()
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <strong style={{ fontSize: 14.5 }}>{item.name}</strong>
                    <strong style={{ fontSize: 14, color: '#19613e', whiteSpace: 'nowrap' }}>
                      {formatLiveMoney(item.sale_price, currency, locale)}
                    </strong>
                  </div>
                  <span style={{ fontSize: 11, color: '#647084', fontWeight: 600 }}>{item.category}</span>
                  {item.description && (
                    <p
                      style={{
                        margin: '4px 0 0',
                        fontSize: 11.5,
                        color: '#64748b',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  paddingTop: 10,
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <button
                  type="button"
                  className={`live-btn live-btn-sm ${item.is_sold_out ? 'live-btn-danger' : 'live-btn-green'}`}
                  style={{ flex: 1 }}
                  onClick={() => onToggleItem(item.id, { is_sold_out: !item.is_sold_out })}
                >
                  {item.is_sold_out ? m.soldOut : m.available}
                </button>
                <button
                  type="button"
                  className="live-btn live-btn-sm"
                  title={item.is_visible ? m.visible : m.hidden}
                  onClick={() => onToggleItem(item.id, { is_visible: !item.is_visible })}
                >
                  {item.is_visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  {item.is_visible ? m.visible : m.hidden}
                </button>
                <button type="button" className="live-btn live-btn-sm" onClick={() => openEdit(item)}>
                  <Pencil size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add / Edit Dish */}
      {editing && (
        <div className="live-modal-backdrop" onClick={e => e.target === e.currentTarget && setEditing(null)}>
          <form className="live-modal" onSubmit={handleSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                {editing.id ? m.editDish : m.addDish}
              </h3>
              <button type="button" className="live-btn live-btn-sm" onClick={() => setEditing(null)}>
                <X size={15} />
              </button>
            </div>

            {error && (
              <div style={{ padding: 9, borderRadius: 8, background: '#fef2f2', color: '#991b1b', fontSize: 12, marginBottom: 12 }}>
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gap: 11 }}>
              <div>
                <label className="live-label">{m.dishName}</label>
                <input
                  required
                  className="live-input"
                  value={editing.name}
                  onChange={e => setEditing(p => (p ? { ...p, name: e.target.value } : p))}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 100px', gap: 10 }}>
                <div>
                  <label className="live-label">{m.category}</label>
                  <input
                    className="live-input"
                    value={editing.category}
                    onChange={e => setEditing(p => (p ? { ...p, category: e.target.value } : p))}
                  />
                </div>
                <div>
                  <label className="live-label">{m.price} ({currency})</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    className="live-input"
                    value={editing.sale_price}
                    onChange={e => setEditing(p => (p ? { ...p, sale_price: Number(e.target.value) } : p))}
                  />
                </div>
                <div>
                  <label className="live-label">{m.prepMins}</label>
                  <input
                    type="number"
                    min="0"
                    className="live-input"
                    value={editing.prep_minutes ?? ''}
                    onChange={e =>
                      setEditing(p =>
                        p ? { ...p, prep_minutes: e.target.value === '' ? null : Number(e.target.value) } : p,
                      )
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="live-label">{m.diet}</label>
                  <input
                    className="live-input"
                    value={editing.diet}
                    onChange={e => setEditing(p => (p ? { ...p, diet: e.target.value } : p))}
                  />
                </div>
                <div>
                  <label className="live-label">{m.allergens}</label>
                  <input
                    className="live-input"
                    placeholder={m.allergenPlaceholder}
                    value={allergenText}
                    onChange={e => setAllergenText(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="live-label">{m.description}</label>
                <textarea
                  rows={3}
                  className="live-textarea"
                  value={editing.description}
                  onChange={e => setEditing(p => (p ? { ...p, description: e.target.value } : p))}
                />
              </div>

              {mode === 'live' && (
                <div>
                  <label className="live-label">{m.photo}</label>
                  <label className="live-btn live-btn-sm" style={{ display: 'inline-flex', width: 'auto' }}>
                    <Upload size={13} />
                    <span>{uploading ? m.uploading : m.uploadPhoto}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) void handlePhotoUpload(file);
                      }}
                    />
                  </label>
                  {editing.image_path && (
                    <span style={{ marginLeft: 10, fontSize: 11, color: '#15803d', fontWeight: 700 }}>{m.photoReady}</span>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="live-btn" onClick={() => setEditing(null)}>
                  {c.floor.cancel}
                </button>
                <button type="submit" disabled={saving || uploading} className="live-btn live-btn-primary">
                  {m.saveDish}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
