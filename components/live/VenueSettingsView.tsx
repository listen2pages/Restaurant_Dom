'use client';

import { useState } from 'react';
import { Check, Plus, Save, Upload, X } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { LiveVenue } from '@/utils/live/types';
import { getLiveCopy } from './i18n';

export default function VenueSettingsView({
  locale,
  mode,
  siteUrl,
  venue,
  onSaveVenue,
}: {
  locale: Locale;
  mode: 'live' | 'demo';
  siteUrl: string;
  venue: LiveVenue;
  onSaveVenue: (patch: Partial<LiveVenue>) => Promise<void>;
}) {
  const c = getLiveCopy(locale);
  const s = c.settings;

  const [form, setForm] = useState({
    name: venue.name,
    tagline: venue.tagline,
    slug: venue.slug,
    currency: venue.currency,
    wifi_ssid: venue.wifi_ssid,
    wifi_password: venue.wifi_password,
    review_url: venue.review_url,
    instagram_url: venue.instagram_url,
    facebook_url: venue.facebook_url,
    tiktok_url: venue.tiktok_url,
    floors: [...venue.floors],
    is_active: venue.is_active,
    logo_path: venue.logo_path,
    cover_path: venue.cover_path,
  });
  const [newFloor, setNewFloor] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logo_path' | 'cover_path' | null>(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  async function uploadImage(field: 'logo_path' | 'cover_path', file: File) {
    if (mode !== 'live') return;
    setUploadingField(field);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/workspace-images', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setForm(p => ({ ...p, [field]: data.path }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      await onSaveVenue(form);
      setSavedMsg(s.saved);
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save venue settings.');
    } finally {
      setSaving(false);
    }
  }

  function addFloor() {
    const clean = newFloor.trim();
    if (!clean || form.floors.includes(clean)) return;
    setForm(p => ({ ...p, floors: [...p.floors, clean] }));
    setNewFloor('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        maxWidth: 820,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{s.title}</h2>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#647084' }}>{s.subtitle}</p>
      </div>

      {savedMsg && (
        <div style={{ padding: '10px 14px', borderRadius: 10, background: '#dcfce7', color: '#166534', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Check size={15} /> {savedMsg}
        </div>
      )}
      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 10, background: '#fef2f2', color: '#991b1b', fontSize: 13, fontWeight: 700 }}>
          {error}
        </div>
      )}

      {/* Brand & Identity */}
      <div style={{ background: '#ffffff', border: '1px solid var(--live-line)', borderRadius: 14, padding: 18, display: 'grid', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="live-label">{s.venueName}</label>
            <input
              required
              className="live-input"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="live-label">{s.tagline}</label>
            <input
              className="live-input"
              value={form.tagline}
              onChange={e => setForm(p => ({ ...p, tagline: e.target.value }))}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 12 }}>
          <div>
            <label className="live-label">{s.slug}</label>
            <input
              required
              className="live-input"
              value={form.slug}
              onChange={e => setForm(p => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))}
            />
            <span style={{ display: 'block', marginTop: 4, fontSize: 11, color: '#647084' }}>
              {s.slugHint}
              <code>{siteUrl}/t/{form.slug || 'venue'}/t1-…</code>
            </span>
          </div>
          <div>
            <label className="live-label">{s.currency}</label>
            <select
              className="live-select"
              value={form.currency}
              onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}
            >
              {['EUR', 'USD', 'GBP', 'PLN', 'CHF', 'CAD', 'AUD', 'AED', 'SAR', 'CZK', 'SEK', 'NOK'].map(cur => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mode === 'live' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, paddingTop: 4 }}>
            <div>
              <label className="live-label">{s.logo}</label>
              <label className="live-btn live-btn-sm">
                <Upload size={13} /> {uploadingField === 'logo_path' ? s.uploading : s.logo}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) void uploadImage('logo_path', file);
                  }}
                />
              </label>
            </div>
            <div>
              <label className="live-label">{s.cover}</label>
              <label className="live-btn live-btn-sm">
                <Upload size={13} /> {uploadingField === 'cover_path' ? s.uploading : s.cover}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) void uploadImage('cover_path', file);
                  }}
                />
              </label>
            </div>
          </div>
        )}

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, marginTop: 4 }}>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))}
          />
          {s.activeToggle}
        </label>
      </div>

      {/* Wi-Fi */}
      <div style={{ background: '#ffffff', border: '1px solid var(--live-line)', borderRadius: 14, padding: 18, display: 'grid', gap: 12 }}>
        <strong style={{ fontSize: 14 }}>{s.wifiSection}</strong>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="live-label">{s.wifiSsid}</label>
            <input
              className="live-input"
              placeholder={s.wifiSsidPlaceholder}
              value={form.wifi_ssid}
              onChange={e => setForm(p => ({ ...p, wifi_ssid: e.target.value }))}
            />
          </div>
          <div>
            <label className="live-label">{s.wifiPassword}</label>
            <input
              className="live-input"
              placeholder="woodfired1972"
              value={form.wifi_password}
              onChange={e => setForm(p => ({ ...p, wifi_password: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Reviews & Social */}
      <div style={{ background: '#ffffff', border: '1px solid var(--live-line)', borderRadius: 14, padding: 18, display: 'grid', gap: 12 }}>
        <strong style={{ fontSize: 14 }}>{s.linksSection}</strong>
        <div>
          <label className="live-label">{s.reviewUrl}</label>
          <input
            className="live-input"
            placeholder="https://g.page/r/your-restaurant/review"
            value={form.review_url}
            onChange={e => setForm(p => ({ ...p, review_url: e.target.value }))}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          <div>
            <label className="live-label">{s.instagram}</label>
            <input
              className="live-input"
              placeholder="https://instagram.com/…"
              value={form.instagram_url}
              onChange={e => setForm(p => ({ ...p, instagram_url: e.target.value }))}
            />
          </div>
          <div>
            <label className="live-label">{s.facebook}</label>
            <input
              className="live-input"
              placeholder="https://facebook.com/…"
              value={form.facebook_url}
              onChange={e => setForm(p => ({ ...p, facebook_url: e.target.value }))}
            />
          </div>
          <div>
            <label className="live-label">{s.tiktok}</label>
            <input
              className="live-input"
              placeholder="https://tiktok.com/@…"
              value={form.tiktok_url}
              onChange={e => setForm(p => ({ ...p, tiktok_url: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Floors / Rooms */}
      <div style={{ background: '#ffffff', border: '1px solid var(--live-line)', borderRadius: 14, padding: 18, display: 'grid', gap: 12 }}>
        <strong style={{ fontSize: 14 }}>{s.floorsSection}</strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {form.floors.map(floor => (
            <span
              key={floor}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 11px',
                borderRadius: 999,
                background: '#eef1f6',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {floor}
              {form.floors.length > 1 && (
                <button
                  type="button"
                  onClick={() => setForm(p => ({ ...p, floors: p.floors.filter(f => f !== floor) }))}
                  style={{ background: 'none', border: 0, cursor: 'pointer', padding: 0, display: 'grid' }}
                >
                  <X size={13} />
                </button>
              )}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="live-input"
            placeholder={s.newFloorPlaceholder}
            value={newFloor}
            onChange={e => setNewFloor(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addFloor();
              }
            }}
          />
          <button type="button" className="live-btn" onClick={addFloor}>
            <Plus size={14} /> {s.addFloor}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" disabled={saving} className="live-btn live-btn-primary">
          <Save size={15} /> {c.floor.saveChanges}
        </button>
      </div>
    </form>
  );
}
