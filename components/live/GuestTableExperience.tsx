'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Receipt,
  Sparkles,
  Star,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { GuestTablePayload, LiveMenuItem } from '@/utils/live/types';
import { formatLiveMoney, roundMoney } from '@/utils/live/validate';
import { getLiveCopy } from './i18n';

type CartEntry = {
  dish: LiveMenuItem;
  quantity: number;
};

type GuestTableExperienceProps = {
  payload: GuestTablePayload;
  locale: Locale;
  onLocaleChange?: (next: Locale) => void;
  inSimulator?: boolean;
  defaultGuestName?: string;
  onPlaceOrder: (input: {
    guest_name: string;
    customer_notes: string;
    items: Array<{ dish_id: string; quantity: number; notes: string }>;
  }) => Promise<void>;
  onCallWaiter: () => Promise<void>;
  onRequestBill: () => Promise<void>;
  onTrackEvent?: (eventType: 'hub_open' | 'menu_view' | 'wifi_copy' | 'review_click') => void;
};

export default function GuestTableExperience({
  payload,
  locale,
  onLocaleChange,
  inSimulator = false,
  defaultGuestName = '',
  onPlaceOrder,
  onCallWaiter,
  onRequestBill,
  onTrackEvent,
}: GuestTableExperienceProps) {
  const t = getLiveCopy(locale).guest;
  const orderLabels = getLiveCopy(locale).orderStatus;

  const [screen, setScreen] = useState<'hub' | 'menu'>('hub');
  const [wifiOpen, setWifiOpen] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);
  const [tabExpanded, setTabExpanded] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('__all__');
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [guestName, setGuestName] = useState(defaultGuestName);
  const [orderNotes, setOrderNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const { venue, table, session, menu } = payload;

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of menu) set.add(item.category || 'Other');
    return [...set];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    if (activeCategory === '__all__') return menu;
    return menu.filter(m => (m.category || 'Other') === activeCategory);
  }, [menu, activeCategory]);

  const cartEntries = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(() => cartEntries.reduce((sum, e) => sum + e.quantity, 0), [cartEntries]);
  const cartTotal = useMemo(
    () => roundMoney(cartEntries.reduce((sum, e) => sum + e.dish.sale_price * e.quantity, 0)),
    [cartEntries],
  );

  function addToCart(dish: LiveMenuItem) {
    if (dish.is_sold_out) return;
    setCart(prev => {
      const existing = prev[dish.id];
      return {
        ...prev,
        [dish.id]: { dish, quantity: (existing?.quantity || 0) + 1 },
      };
    });
  }

  function decrementCart(dishId: string) {
    setCart(prev => {
      const existing = prev[dishId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const next = { ...prev };
        delete next[dishId];
        return next;
      }
      return { ...prev, [dishId]: { ...existing, quantity: existing.quantity - 1 } };
    });
  }

  async function copyWifi() {
    if (!venue.wifi_password) return;
    try {
      await navigator.clipboard.writeText(venue.wifi_password);
      setWifiCopied(true);
      onTrackEvent?.('wifi_copy');
      setTimeout(() => setWifiCopied(false), 2500);
    } catch {
      setWifiCopied(false);
    }
  }

  async function submitOrder() {
    if (cartEntries.length === 0 || busy) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await onPlaceOrder({
        guest_name: guestName.trim() || defaultGuestName,
        customer_notes: orderNotes.trim(),
        items: cartEntries.map(entry => ({
          dish_id: entry.dish.id,
          quantity: entry.quantity,
          notes: '',
        })),
      });
      setCart({});
      setOrderNotes('');
      setReviewOpen(false);
      setTabExpanded(true);
      setFeedback(t.sentConfirmation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send order.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCallWaiter() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onCallWaiter();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not notify waiter.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestBill() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onRequestBill();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request bill.');
    } finally {
      setBusy(false);
    }
  }

  const waiterCalled = Boolean(session?.waiter_called_at);
  const waiterAcked = Boolean(session?.waiter_called_at && session?.waiter_ack_at);
  const billRequested = session?.status === 'bill_requested';
  const isPaid = session?.status === 'paid';
  const hasOpenTab = Boolean(session && (session.orders.length > 0 || session.status !== 'closed'));

  const initial = (venue.name || 'R').trim().charAt(0).toUpperCase();

  if (table.status === 'blocked') {
    return (
      <div className={`guest-hub-shell ${inSimulator ? 'in-simulator' : ''}`}>
        <div className="guest-hero">
          <div className="guest-hero-overlay">
            <div className="guest-hero-brand">
              <div className="guest-hero-logo">{initial}</div>
              <div>
                <h1>{venue.name}</h1>
                <p>{venue.tagline}</p>
              </div>
            </div>
            <div>
              <span className="guest-table-pill">
                {t.tableBadge} {table.table_number}
              </span>
            </div>
          </div>
        </div>
        <div style={{ padding: 28, textAlign: 'center', color: '#5c5047', fontSize: 14 }}>
          {t.tableUnavailable}
        </div>
      </div>
    );
  }

  return (
    <div className={`guest-hub-shell ${inSimulator ? 'in-simulator' : ''}`}>
      {screen === 'hub' ? (
        <>
          <div className="guest-hero">
            {venue.cover_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={venue.cover_url} alt="" className="guest-hero-cover" />
            )}
            <div className="guest-hero-overlay">
              <div className="guest-lang-bar">
                {onLocaleChange &&
                  (['en', 'pl', 'ru'] as const).map(code => (
                    <button
                      key={code}
                      type="button"
                      className={`guest-lang-btn ${locale === code ? 'active' : ''}`}
                      onClick={() => onLocaleChange(code)}
                    >
                      {code.toUpperCase()}
                    </button>
                  ))}
              </div>
              <div>
                <div className="guest-hero-brand">
                  <div className="guest-hero-logo">
                    {venue.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={venue.logo_url} alt={venue.name} />
                    ) : (
                      initial
                    )}
                  </div>
                  <div>
                    <h1>{venue.name}</h1>
                    {venue.tagline && <p>{venue.tagline}</p>}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="guest-table-pill">
                    {t.tableBadge} {table.table_number}
                  </span>
                  {hasOpenTab && session && (
                    <span
                      className="guest-table-pill"
                      style={{ background: isPaid ? '#16a34a' : '#c84228', borderColor: 'transparent' }}
                    >
                      {isPaid
                        ? `✓ ${getLiveCopy(locale).paidBadge}`
                        : `${t.tabOpen} · ${formatLiveMoney(session.tab_total, venue.currency, locale)}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="guest-hub-cards">
            <button
              type="button"
              className="guest-hub-card"
              onClick={() => {
                onTrackEvent?.('menu_view');
                setScreen('menu');
              }}
            >
              <span className="guest-hub-icon" style={{ background: '#f8ebe4', color: '#c84228' }}>
                <UtensilsCrossed size={20} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>{t.viewMenu}</strong>
                <span style={{ fontSize: 12, color: '#7c6f63' }}>{t.viewMenuSub}</span>
              </div>
              <ChevronRight size={18} color="#9c8f82" />
            </button>

            {venue.review_url && (
              <a
                href={venue.review_url}
                target="_blank"
                rel="noopener noreferrer"
                className="guest-hub-card"
                onClick={() => onTrackEvent?.('review_click')}
              >
                <span className="guest-hub-icon" style={{ background: '#fef6e0', color: '#d97706' }}>
                  <Star size={20} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>{t.leaveReview}</strong>
                  <span style={{ fontSize: 12, color: '#7c6f63' }}>{t.leaveReviewSub}</span>
                </div>
                <ChevronRight size={18} color="#9c8f82" />
              </a>
            )}

            {(venue.wifi_ssid || venue.wifi_password) && (
              <div>
                <button
                  type="button"
                  className="guest-hub-card"
                  style={wifiOpen ? { borderRadius: '14px 14px 0 0' } : undefined}
                  onClick={() => setWifiOpen(v => !v)}
                  aria-expanded={wifiOpen}
                >
                  <span className="guest-hub-icon" style={{ background: '#e7f5ee', color: '#19613e' }}>
                    <Wifi size={20} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>{t.connectWifi}</strong>
                    <span style={{ fontSize: 12, color: '#7c6f63' }}>{t.connectWifiSub}</span>
                  </div>
                  {wifiOpen ? <ChevronUp size={18} color="#9c8f82" /> : <ChevronDown size={18} color="#9c8f82" />}
                </button>
                {wifiOpen && (
                  <div className="guest-wifi-box">
                    {venue.wifi_ssid && (
                      <div className="guest-wifi-row">
                        <span>{t.network}</span>
                        <strong>{venue.wifi_ssid}</strong>
                      </div>
                    )}
                    {venue.wifi_password && (
                      <div className="guest-wifi-row">
                        <span>{t.password}</span>
                        <strong>{venue.wifi_password}</strong>
                      </div>
                    )}
                    {venue.wifi_password && (
                      <button
                        type="button"
                        className={`guest-copy-wifi-btn ${wifiCopied ? 'copied' : ''}`}
                        onClick={copyWifi}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {wifiCopied ? <Check size={14} /> : <Copy size={14} />}
                          {wifiCopied ? t.copiedPassword : t.copyPassword}
                        </span>
                      </button>
                    )}
                    {venue.wifi_ssid && (
                      <p style={{ margin: 0, fontSize: 11, color: '#7c6f63', lineHeight: 1.45 }}>
                        {t.wifiHelp} <strong>{venue.wifi_ssid}</strong>.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div
              style={{
                marginTop: 'auto',
                paddingTop: 22,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              {(venue.instagram_url || venue.facebook_url || venue.tiktok_url) && (
                <div style={{ display: 'flex', gap: 14, fontSize: 12, fontWeight: 700, color: '#6b5e53' }}>
                  {venue.instagram_url && (
                    <a href={venue.instagram_url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                      Instagram
                    </a>
                  )}
                  {venue.facebook_url && (
                    <a href={venue.facebook_url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                      Facebook
                    </a>
                  )}
                  {venue.tiktok_url && (
                    <a href={venue.tiktok_url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                      TikTok
                    </a>
                  )}
                </div>
              )}
              <div
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: '#9c8f82',
                  textTransform: 'uppercase',
                }}
              >
                {venue.name} · {t.poweredBy}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Sticky Header */}
          <div className="guest-menu-header">
            <button
              type="button"
              onClick={() => setScreen('hub')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'none',
                border: 0,
                fontSize: 12,
                fontWeight: 700,
                color: '#5c5047',
                cursor: 'pointer',
                padding: '4px 0',
              }}
            >
              <ArrowLeft size={16} />
              <span>{t.back}</span>
            </button>
            <strong style={{ fontFamily: 'var(--font-serif), serif', fontSize: 18 }}>{venue.name}</strong>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: '4px 8px',
                borderRadius: 999,
                background: '#241b15',
                color: '#fffdf8',
              }}
            >
              {t.tableBadge} {table.table_number}
            </span>
          </div>

          {/* Shared Table Tab Card */}
          <div className="guest-tab-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-serif), serif', fontSize: 22 }}>
                  {t.tableBadge} {table.table_number}
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 11.5, color: '#7c6f63' }}>{t.chooseFromMenu}</p>
              </div>
              {hasOpenTab && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '4px 8px',
                    borderRadius: 6,
                    background: isPaid ? '#dcfce7' : '#fef3c7',
                    color: isPaid ? '#166534' : '#92400e',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  {isPaid ? `✓ ${getLiveCopy(locale).paidBadge}` : t.tabOpen}
                </span>
              )}
            </div>

            {session && session.orders.length > 0 && (
              <div style={{ marginTop: 12, borderTop: '1px solid #efe7da', paddingTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setTabExpanded(v => !v)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'none',
                    border: 0,
                    padding: '4px 0',
                    cursor: 'pointer',
                    color: '#241b15',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{t.yourTab}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 800 }}>
                    {formatLiveMoney(session.tab_total, venue.currency, locale)}
                    {tabExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </span>
                </button>

                {tabExpanded && (
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {session.orders.map(order => (
                      <div
                        key={order.id}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 10,
                          background: order.status === 'declined' ? '#fef2f2' : '#faf6ee',
                          border: '1px solid #eee6d8',
                          fontSize: 12,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 4,
                            fontSize: 10,
                            fontWeight: 800,
                            letterSpacing: '0.07em',
                            color: '#7c6f63',
                            textTransform: 'uppercase',
                          }}
                        >
                          <span>
                            {t.roundLabel} {order.round_number}
                            {order.guest_name ? ` · ${order.guest_name}` : ''}
                          </span>
                          <span
                            style={{
                              color:
                                order.status === 'declined'
                                  ? '#dc2626'
                                  : order.status === 'served' || order.status === 'ready'
                                    ? '#15803d'
                                    : '#b45309',
                            }}
                          >
                            {orderLabels[order.status]}
                          </span>
                        </div>
                        {order.items.map(item => (
                          <div
                            key={item.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: 8,
                              padding: '2px 0',
                              textDecoration: order.status === 'declined' ? 'line-through' : 'none',
                              opacity: order.status === 'declined' ? 0.6 : 1,
                            }}
                          >
                            <span>
                              <strong>{item.quantity}×</strong> {item.dish_name}
                            </span>
                            <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                              {formatLiveMoney(item.line_total, venue.currency, locale)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ))}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 14,
                        fontWeight: 800,
                        paddingTop: 6,
                        borderTop: '1px dashed #dfd5c5',
                      }}
                    >
                      <span>{t.total}</span>
                      <span>{formatLiveMoney(session.tab_total, venue.currency, locale)}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 11, color: '#7c6f63' }}>{t.payNote}</p>
                  </div>
                )}
              </div>
            )}

            {/* Status Feedback Banners */}
            {waiterAcked && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#dcfce7',
                  color: '#166534',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ✓ {t.waiterOnWay}
                {session?.waiter_ack_note ? ` (${session.waiter_ack_note})` : ''}
              </div>
            )}
            {billRequested && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#fff7ed',
                  border: '1px solid #fed7aa',
                  color: '#9a3412',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {t.billRequestedBanner}
              </div>
            )}
            {isPaid && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#dcfce7',
                  color: '#166534',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ✓ {t.paidBanner}
              </div>
            )}
            {feedback && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#ecfdf5',
                  color: '#065f46',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ✓ {feedback}
              </div>
            )}
            {error && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#fef2f2',
                  color: '#991b1b',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            {/* Call Waiter / Ask for Bill buttons */}
            <div className="guest-tab-actions">
              <button
                type="button"
                disabled={busy}
                className={`guest-outline-btn ${
                  waiterAcked ? 'is-confirmed' : waiterCalled ? 'is-active' : ''
                }`}
                onClick={handleCallWaiter}
              >
                <BellRing size={13} />
                <span>{waiterAcked ? t.waiterOnWay : waiterCalled ? t.waiterCalled : t.callWaiter}</span>
              </button>
              <button
                type="button"
                disabled={busy || isPaid}
                className={`guest-outline-btn ${billRequested ? 'is-active' : isPaid ? 'is-confirmed' : ''}`}
                onClick={handleRequestBill}
              >
                <Receipt size={13} />
                <span>{isPaid ? `✓ ${getLiveCopy(locale).paidBadge}` : billRequested ? t.billRequested : t.askForBill}</span>
              </button>
            </div>

            <p
              style={{
                margin: '10px 0 0',
                fontSize: 10.5,
                color: '#8a7e72',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Sparkles size={12} color="#c84228" />
              <span>{t.sharedTabTip}</span>
            </p>
          </div>

          {/* Category Filter Pills */}
          {categories.length > 1 && (
            <div className="guest-category-strip">
              <button
                type="button"
                onClick={() => setActiveCategory('__all__')}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid #dfd5c5',
                  background: activeCategory === '__all__' ? '#241b15' : '#ffffff',
                  color: activeCategory === '__all__' ? '#ffffff' : '#5c5047',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {getLiveCopy(locale).menu.allCategories}
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid #dfd5c5',
                    background: activeCategory === cat ? '#241b15' : '#ffffff',
                    color: activeCategory === cat ? '#ffffff' : '#5c5047',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Menu Items */}
          <div style={{ padding: '10px 14px 20px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            {filteredMenu.length === 0 ? (
              <div
                style={{
                  padding: 24,
                  textAlign: 'center',
                  color: '#7c6f63',
                  fontSize: 13,
                  border: '1px dashed #dfd5c5',
                  borderRadius: 14,
                }}
              >
                {t.emptyMenu}
              </div>
            ) : (
              filteredMenu.map(dish => {
                const inCart = cart[dish.id]?.quantity || 0;
                return (
                  <div
                    key={dish.id}
                    className="guest-dish-card"
                    style={dish.is_sold_out ? { opacity: 0.6 } : undefined}
                  >
                    <div className="guest-dish-thumb">
                      {dish.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={dish.image_url} alt={dish.name} />
                      ) : (
                        dish.name.slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                        <strong style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.25 }}>{dish.name}</strong>
                        <span style={{ fontSize: 13.5, fontWeight: 800, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                          {formatLiveMoney(dish.sale_price, venue.currency, locale)}
                        </span>
                      </div>
                      {dish.description && (
                        <p style={{ margin: 0, fontSize: 11.5, color: '#6b5e53', lineHeight: 1.4 }}>
                          {dish.description}
                        </p>
                      )}
                      {(dish.diet || dish.allergens.length > 0) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
                          {dish.diet && (
                            <span
                              style={{
                                fontSize: 9.5,
                                fontWeight: 700,
                                padding: '2px 6px',
                                borderRadius: 999,
                                background: '#ecfdf5',
                                color: '#15803d',
                              }}
                            >
                              {dish.diet}
                            </span>
                          )}
                          {dish.allergens.slice(0, 3).map(a => (
                            <span
                              key={a}
                              style={{
                                fontSize: 9.5,
                                fontWeight: 600,
                                padding: '2px 6px',
                                borderRadius: 999,
                                background: '#f5efe6',
                                color: '#7c6f63',
                              }}
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                      <div style={{ marginTop: 6 }}>
                        {dish.is_sold_out ? (
                          <span
                            style={{
                              display: 'inline-block',
                              fontSize: 10.5,
                              fontWeight: 800,
                              padding: '4px 9px',
                              borderRadius: 6,
                              background: '#f1f5f9',
                              color: '#64748b',
                              textTransform: 'uppercase',
                            }}
                          >
                            {t.soldOut}
                          </span>
                        ) : inCart > 0 ? (
                          <div className="guest-stepper">
                            <button type="button" onClick={() => decrementCart(dish.id)} aria-label="Decrease">
                              −
                            </button>
                            <span>{inCart}</span>
                            <button type="button" onClick={() => addToCart(dish)} aria-label="Increase">
                              +
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="guest-add-btn" onClick={() => addToCart(dish)}>
                            {t.add}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Sticky Bottom Send-to-Kitchen Bar */}
          {cartCount > 0 && (
            <div className="guest-sticky-cart">
              <button type="button" className="guest-send-btn" onClick={() => setReviewOpen(true)}>
                <span>
                  {t.sendToKitchen} ({cartCount})
                </span>
                <span>{formatLiveMoney(cartTotal, venue.currency, locale)}</span>
              </button>
            </div>
          )}

          {/* Order Confirmation Sheet */}
          {reviewOpen && (
            <div
              style={{
                position: inSimulator ? 'absolute' : 'fixed',
                inset: 0,
                zIndex: 50,
                background: 'rgba(20, 14, 10, 0.55)',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}
              onClick={e => {
                if (e.target === e.currentTarget) setReviewOpen(false);
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 460,
                  background: '#fbf8f2',
                  borderRadius: '20px 20px 0 0',
                  padding: '18px 16px 22px',
                  boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontFamily: 'var(--font-serif), serif', fontSize: 21 }}>{t.reviewOrder}</strong>
                  <button
                    type="button"
                    onClick={() => setReviewOpen(false)}
                    style={{ background: 'none', border: 0, cursor: 'pointer', padding: 4 }}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                  {cartEntries.map(({ dish, quantity }) => (
                    <div
                      key={dish.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '7px 10px',
                        borderRadius: 10,
                        background: '#ffffff',
                        border: '1px solid #ebe3d5',
                        fontSize: 13,
                      }}
                    >
                      <span>
                        <strong>{quantity}×</strong> {dish.name}
                      </span>
                      <span style={{ fontWeight: 700 }}>
                        {formatLiveMoney(dish.sale_price * quantity, venue.currency, locale)}
                      </span>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="live-label">{t.yourName}</label>
                  <input
                    className="live-input"
                    value={guestName}
                    onChange={e => setGuestName(e.target.value)}
                    placeholder={t.yourNamePlaceholder}
                  />
                </div>
                <div>
                  <label className="live-label">{t.orderNotes}</label>
                  <input
                    className="live-input"
                    value={orderNotes}
                    onChange={e => setOrderNotes(e.target.value)}
                    placeholder={t.orderNotesPlaceholder}
                  />
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={submitOrder}
                  className="guest-send-btn"
                  style={{ background: '#c84228' }}
                >
                  <span>{busy ? t.sending : t.confirmSend}</span>
                  <span>{formatLiveMoney(cartTotal, venue.currency, locale)}</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
