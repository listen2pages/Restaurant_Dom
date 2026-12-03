'use client';

import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Nfc,
  Package,
  Printer,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { LiveKitRequest, LiveTable, LiveVenue } from '@/utils/live/types';
import { buildTableUrl } from '@/utils/live/validate';
import QrCodeSvg, { generateQrDataUrl } from './QrCodeSvg';
import { getLiveCopy } from './i18n';

type KitFormPayload = {
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  shipping_address: string;
  city: string;
  postal_code: string;
  country: string;
  table_count: number;
  notes: string;
};

export default function QrNfcSetupView({
  locale,
  mode,
  siteUrl,
  venue,
  tables,
  kitRequests,
  onSubmitKitRequest,
  onSimulateTable,
}: {
  locale: Locale;
  mode: 'live' | 'demo';
  siteUrl: string;
  venue: LiveVenue;
  tables: LiveTable[];
  kitRequests: LiveKitRequest[];
  onSubmitKitRequest: (kit: KitFormPayload) => Promise<void>;
  onSimulateTable?: (tableId: string) => void;
}) {
  const c = getLiveCopy(locale);
  const q = c.qr;

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showKitForm, setShowKitForm] = useState(false);
  const [kitSent, setKitSent] = useState(false);
  const [kitError, setKitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [kitForm, setKitForm] = useState<KitFormPayload>({
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    shipping_address: '',
    city: '',
    postal_code: '',
    country: '',
    table_count: Math.max(1, tables.length),
    notes: '',
  });

  async function copyUrl(table: LiveTable) {
    const url = buildTableUrl(siteUrl, venue.slug, table.token);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(table.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* ignore */
    }
  }

  async function downloadQrPng(table: LiveTable) {
    const url = buildTableUrl(siteUrl, venue.slug, table.token);
    const dataUrl = await generateQrDataUrl(url, 800);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${venue.slug}-table-${table.table_number}-qr.png`;
    a.click();
  }

  function downloadCsv() {
    const header = 'Table Number,Label,Floor,Seats,NFC & QR URL\n';
    const rows = tables
      .map(t => {
        const url = buildTableUrl(siteUrl, venue.slug, t.token);
        return `"${t.table_number.replace(/"/g, '""')}","${t.label.replace(/"/g, '""')}","${t.floor_name.replace(/"/g, '""')}",${t.seats},"${url}"`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${venue.slug}-table-nfc-links.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  async function handleKitSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setKitError('');
    setKitSent(false);
    try {
      await onSubmitKitRequest(kitForm);
      setKitSent(true);
      setShowKitForm(false);
    } catch (err) {
      setKitError(err instanceof Error ? err.message : 'Could not submit request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{q.title}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#647084', maxWidth: 680 }}>{q.subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="live-btn" onClick={downloadCsv}>
            <Download size={14} /> {q.downloadCsv}
          </button>
          <button type="button" className="live-btn live-btn-primary" onClick={() => window.print()}>
            <Printer size={14} /> {q.printAll}
          </button>
        </div>
      </div>

      {/* Zero-Difference Guarantee Banner */}
      <div className="live-nfc-parity-banner">
        <Sparkles size={18} />
        <span>{q.sameExperienceBadge}</span>
      </div>

      {/* The 2 NFC Chip Options Side-by-Side */}
      <div className="live-nfc-options-grid">
        {/* Option 1: DIY (Max $5 Local Market, Instant) */}
        <div className="live-nfc-option-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 999,
                background: '#eef2ff',
                color: '#4338ca',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              <Zap size={12} /> {q.diyTag}
            </span>
            <strong style={{ fontSize: 13, color: '#1b2230' }}>{q.diyPrice}</strong>
          </div>

          <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{q.diyTitle}</h3>
          <p style={{ margin: 0, fontSize: 13, color: '#475569', lineHeight: 1.55 }}>{q.diyDesc}</p>

          <div
            style={{
              marginTop: 4,
              padding: 14,
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1b2230', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Nfc size={15} color="#4338ca" />
              {q.diyStepsTitle}
            </div>
            <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 12.5, color: '#334155', lineHeight: 1.45 }}>
              {q.diySteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        {/* Option 2: Free Branded Starter Kit (~1 Month Delivery) */}
        <div className="live-nfc-option-card featured">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 999,
                background: '#dcfce7',
                color: '#15803d',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              <Gift size={12} /> {q.kitTag}
            </span>
            <strong style={{ fontSize: 13, color: '#15803d' }}>{q.kitPrice}</strong>
          </div>

          <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{q.kitTitle}</h3>
          <p style={{ margin: 0, fontSize: 13, color: '#475569', lineHeight: 1.55 }}>{q.kitDesc}</p>

          {kitSent && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: '#dcfce7',
                color: '#166534',
                fontSize: 12.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 size={16} />
              <span>{q.kitSubmitted}</span>
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: 6 }}>
            <button
              type="button"
              className="live-btn live-btn-primary"
              style={{ width: '100%' }}
              onClick={() => setShowKitForm(v => !v)}
            >
              <Package size={15} /> {showKitForm ? q.kitHideBtn : q.kitOrderBtn}
            </button>
          </div>

          {showKitForm && (
            <form
              onSubmit={handleKitSubmit}
              style={{
                marginTop: 8,
                paddingTop: 14,
                borderTop: '1px solid #d1e7da',
                display: 'grid',
                gap: 10,
              }}
            >
              {kitError && (
                <div style={{ padding: 8, borderRadius: 8, background: '#fef2f2', color: '#991b1b', fontSize: 12 }}>
                  {kitError}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="live-label">{q.kitContactName}</label>
                  <input
                    required
                    className="live-input"
                    value={kitForm.contact_name}
                    onChange={e => setKitForm(p => ({ ...p, contact_name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="live-label">{q.kitEmail}</label>
                  <input
                    required
                    type="email"
                    className="live-input"
                    value={kitForm.contact_email}
                    onChange={e => setKitForm(p => ({ ...p, contact_email: e.target.value }))}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 10 }}>
                <div>
                  <label className="live-label">{q.kitPhone}</label>
                  <input
                    className="live-input"
                    value={kitForm.contact_phone}
                    onChange={e => setKitForm(p => ({ ...p, contact_phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="live-label">{q.kitTableCount}</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={200}
                    className="live-input"
                    value={kitForm.table_count}
                    onChange={e => setKitForm(p => ({ ...p, table_count: Math.max(1, Number(e.target.value) || 1) }))}
                  />
                </div>
              </div>
              <div>
                <label className="live-label">{q.kitAddress}</label>
                <input
                  required
                  className="live-input"
                  value={kitForm.shipping_address}
                  onChange={e => setKitForm(p => ({ ...p, shipping_address: e.target.value }))}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 1fr', gap: 10 }}>
                <div>
                  <label className="live-label">{q.kitCity}</label>
                  <input
                    required
                    className="live-input"
                    value={kitForm.city}
                    onChange={e => setKitForm(p => ({ ...p, city: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="live-label">{q.kitPostal}</label>
                  <input
                    required
                    className="live-input"
                    value={kitForm.postal_code}
                    onChange={e => setKitForm(p => ({ ...p, postal_code: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="live-label">{q.kitCountry}</label>
                  <input
                    required
                    className="live-input"
                    value={kitForm.country}
                    onChange={e => setKitForm(p => ({ ...p, country: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="live-label">{q.kitNotes}</label>
                <input
                  className="live-input"
                  value={kitForm.notes}
                  onChange={e => setKitForm(p => ({ ...p, notes: e.target.value }))}
                />
              </div>
              <button type="submit" disabled={submitting} className="live-btn live-btn-green">
                {q.kitSubmit}
              </button>
            </form>
          )}

          {kitRequests.length > 0 && (
            <div style={{ borderTop: '1px solid #d1e7da', paddingTop: 10, display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#19613e', textTransform: 'uppercase' }}>
                {q.kitYourRequests}
              </div>
              {kitRequests.map(req => (
                <div
                  key={req.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 9,
                    background: '#ffffff',
                    border: '1px solid #d1e7da',
                    fontSize: 12,
                  }}
                >
                  <span>
                    <strong>
                      {req.table_count} {q.chipsUnit}
                    </strong>{' '}
                    · {req.city}, {req.country}
                  </span>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: '#dcfce7',
                      color: '#15803d',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {q.kitStatus[req.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Table QR & NFC Cards */}
      <div>
        <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>
          {q.tableLinksTitle} ({tables.length})
        </h3>
        <div className="live-qr-grid">
          {tables.map(table => {
            const url = buildTableUrl(siteUrl, venue.slug, table.token);
            return (
              <div key={table.id} className="live-qr-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                  <strong style={{ fontSize: 16 }}>
                    {c.floor.table} {table.table_number}
                  </strong>
                  <span style={{ fontSize: 11, color: '#647084', fontWeight: 600 }}>
                    {table.floor_name} · {table.seats}
                    {c.seatsShort}
                  </span>
                </div>

                <QrCodeSvg value={url} size={150} />

                <code
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    borderRadius: 8,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    fontSize: 10.5,
                    color: '#334155',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={url}
                >
                  {url}
                </code>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                  <button type="button" className="live-btn live-btn-sm live-btn-primary" onClick={() => copyUrl(table)}>
                    {copiedId === table.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === table.id ? c.floor.copied : c.floor.copyNfcLink}
                  </button>
                  <button type="button" className="live-btn live-btn-sm" onClick={() => downloadQrPng(table)}>
                    <Download size={13} /> {q.downloadQr}
                  </button>
                </div>

                {mode === 'demo' && onSimulateTable ? (
                  <button
                    type="button"
                    className="live-btn live-btn-sm"
                    style={{ width: '100%' }}
                    onClick={() => onSimulateTable(table.id)}
                  >
                    <Smartphone size={13} /> {c.floor.simulateGuest}
                  </button>
                ) : (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="live-btn live-btn-sm"
                    style={{ width: '100%' }}
                  >
                    <ExternalLink size={13} /> {c.floor.previewGuest}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Print-only Tabletop QR Sheet */}
      <div className="live-print-sheet" aria-hidden="true">
        {tables.map(table => {
          const url = buildTableUrl(siteUrl, venue.slug, table.token);
          return (
            <div key={table.id} className="live-print-card">
              <strong style={{ fontSize: 20, fontFamily: 'var(--font-serif), serif' }}>{venue.name}</strong>
              <span
                style={{
                  padding: '3px 12px',
                  borderRadius: 999,
                  background: '#1f1b16',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                {c.guest.tableBadge} {table.table_number}
              </span>
              <QrCodeSvg value={url} size={180} />
              <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{q.tapOrScan}</div>
              <div style={{ fontSize: 9, color: '#64748b' }}>Restaurant Dom Live</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
