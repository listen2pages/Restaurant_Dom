'use client';

import { useMemo } from 'react';
import { Bell, Check, ChefHat, Clock, Flame, Play, Utensils, X } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { LiveOrder, OrderStatus } from '@/utils/live/types';
import { elapsedMinutes, formatLiveMoney } from '@/utils/live/validate';
import { getLiveCopy } from './i18n';

export default function OrdersKdsView({
  locale,
  currency,
  orders,
  onUpdateOrderStatus,
}: {
  locale: Locale;
  currency: string;
  orders: LiveOrder[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}) {
  const c = getLiveCopy(locale);
  const f = c.floor;

  const grouped = useMemo(() => {
    const pending: LiveOrder[] = [];
    const accepted: LiveOrder[] = [];
    const preparing: LiveOrder[] = [];
    const ready: LiveOrder[] = [];
    const recent: LiveOrder[] = [];
    for (const o of orders) {
      if (o.status === 'pending') pending.push(o);
      else if (o.status === 'accepted') accepted.push(o);
      else if (o.status === 'preparing') preparing.push(o);
      else if (o.status === 'ready') ready.push(o);
      else recent.push(o);
    }
    return { pending, accepted, preparing, ready, recent: recent.slice(0, 15) };
  }, [orders]);

  function timeBadge(iso: string) {
    const m = elapsedMinutes(iso);
    return m <= 0 ? f.justNow : `${m}${f.minAgo}`;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Urgent Red-Header Incoming Orders Section (matching the video!) */}
      {grouped.pending.length > 0 && (
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Bell size={18} color="#dc2626" />
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#991b1b' }}>
              {f.waitingOrdersAlert} ({grouped.pending.length})
            </h2>
          </div>

          <div className="live-kds-urgent-grid">
            {grouped.pending.map(order => (
              <div key={order.id} className="live-kds-new-card">
                <div className="live-kds-new-head">
                  <div>
                    <strong>{f.waitingOrdersAlert}</strong>
                    <div style={{ fontSize: 11, opacity: 0.9 }}>
                      {f.table} {order.table_number || '—'} · {f.round} {order.round_number}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      background: 'rgba(255,255,255,0.2)',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    #{order.order_number}
                  </span>
                </div>

                <div className="live-kds-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: '#dcfce7',
                          color: '#15803d',
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        <Clock size={11} style={{ display: 'inline', marginRight: 4 }} />
                        {timeBadge(order.created_at)}
                      </span>
                      {order.guest_name && (
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: '#334155' }}>{order.guest_name}</span>
                      )}
                    </div>
                    <strong style={{ fontSize: 19, fontWeight: 800, color: '#15803d', fontVariantNumeric: 'tabular-nums' }}>
                      {formatLiveMoney(order.subtotal, currency, locale)}
                    </strong>
                  </div>

                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 8, display: 'grid', gap: 5 }}>
                    {order.items.map(item => (
                      <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
                        <span
                          style={{
                            padding: '2px 7px',
                            borderRadius: 6,
                            background: '#dcfce7',
                            color: '#15803d',
                            fontWeight: 800,
                            fontSize: 12,
                          }}
                        >
                          {item.quantity}×
                        </span>
                        <strong style={{ flex: 1 }}>{item.dish_name}</strong>
                        <span style={{ fontSize: 12, color: '#64748b' }}>
                          {formatLiveMoney(item.line_total, currency, locale)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.customer_notes && (
                    <div className="live-kds-note">
                      <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
                        {f.customerNotes}
                      </div>
                      {order.customer_notes}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, marginTop: 4 }}>
                    <button
                      type="button"
                      className="live-btn live-btn-green"
                      onClick={() => onUpdateOrderStatus(order.id, 'accepted')}
                    >
                      <Check size={16} /> {f.acceptOrder}
                    </button>
                    <button
                      type="button"
                      className="live-btn live-btn-danger"
                      onClick={() => onUpdateOrderStatus(order.id, 'declined')}
                    >
                      <X size={15} /> {f.declineOrder}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3-Column Active KDS Pipeline */}
      <section className="live-kds-columns">
        {/* Column 1: Accepted — Start Preparing */}
        <div className="live-kds-col">
          <div className="live-kds-col-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <ChefHat size={16} color="#16a34a" />
              {c.orderStatus.accepted}
            </span>
            <span className="live-nav-badge" style={{ background: '#16a34a' }}>
              {grouped.accepted.length}
            </span>
          </div>
          {grouped.accepted.length === 0 ? (
            <p style={{ margin: '18px 0', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
              {f.noActiveOrders}
            </p>
          ) : (
            grouped.accepted.map(order => (
              <div key={order.id} className="live-kds-ticket" style={{ borderColor: '#86efac' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>
                    #{order.order_number} · {f.table} {order.table_number}
                  </strong>
                  <span style={{ fontSize: 11, color: '#64748b' }}>{timeBadge(order.created_at)}</span>
                </div>
                {order.items.map(item => (
                  <div key={item.id} style={{ fontSize: 13 }}>
                    <strong>{item.quantity}×</strong> {item.dish_name}
                  </div>
                ))}
                {order.customer_notes && <div className="live-kds-note">{order.customer_notes}</div>}
                <button
                  type="button"
                  className="live-btn live-btn-amber"
                  style={{ width: '100%', marginTop: 4 }}
                  onClick={() => onUpdateOrderStatus(order.id, 'preparing')}
                >
                  <Play size={14} /> {f.startPreparing}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Column 2: Preparing — Mark Ready */}
        <div className="live-kds-col">
          <div className="live-kds-col-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Flame size={16} color="#d97706" />
              {c.orderStatus.preparing}
            </span>
            <span className="live-nav-badge" style={{ background: '#d97706' }}>
              {grouped.preparing.length}
            </span>
          </div>
          {grouped.preparing.length === 0 ? (
            <p style={{ margin: '18px 0', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
              {f.noActiveOrders}
            </p>
          ) : (
            grouped.preparing.map(order => (
              <div key={order.id} className="live-kds-ticket" style={{ borderColor: '#fcd34d', background: '#fffdf7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>
                    #{order.order_number} · {f.table} {order.table_number}
                  </strong>
                  <span style={{ fontSize: 11, color: '#92400e', fontWeight: 700 }}>{timeBadge(order.created_at)}</span>
                </div>
                {order.items.map(item => (
                  <div key={item.id} style={{ fontSize: 13 }}>
                    <strong>{item.quantity}×</strong> {item.dish_name}
                  </div>
                ))}
                {order.customer_notes && <div className="live-kds-note">{order.customer_notes}</div>}
                <button
                  type="button"
                  className="live-btn live-btn-green"
                  style={{ width: '100%', marginTop: 4 }}
                  onClick={() => onUpdateOrderStatus(order.id, 'ready')}
                >
                  <Check size={14} /> {f.markReady}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Column 3: Ready to Serve — Mark Served */}
        <div className="live-kds-col">
          <div className="live-kds-col-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Utensils size={16} color="#19613e" />
              {c.orderStatus.ready}
            </span>
            <span className="live-nav-badge" style={{ background: '#19613e' }}>
              {grouped.ready.length}
            </span>
          </div>
          {grouped.ready.length === 0 ? (
            <p style={{ margin: '18px 0', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
              {f.noActiveOrders}
            </p>
          ) : (
            grouped.ready.map(order => (
              <div key={order.id} className="live-kds-ticket" style={{ borderColor: '#4ade80', background: '#f0fdf4' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>
                    #{order.order_number} · {f.table} {order.table_number}
                  </strong>
                  <span style={{ fontSize: 11, color: '#15803d', fontWeight: 700 }}>{timeBadge(order.created_at)}</span>
                </div>
                {order.items.map(item => (
                  <div key={item.id} style={{ fontSize: 13 }}>
                    <strong>{item.quantity}×</strong> {item.dish_name}
                  </div>
                ))}
                <button
                  type="button"
                  className="live-btn live-btn-primary"
                  style={{ width: '100%', marginTop: 4 }}
                  onClick={() => onUpdateOrderStatus(order.id, 'served')}
                >
                  <Check size={14} /> {f.markServed}
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Recent Served / Declined Log */}
      {grouped.recent.length > 0 && (
        <section
          style={{
            background: '#ffffff',
            border: '1px solid var(--live-line)',
            borderRadius: 14,
            padding: 16,
          }}
        >
          <h3 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: '#475569' }}>
            {f.recentOrders}
          </h3>
          <div style={{ display: 'grid', gap: 6 }}>
            {grouped.recent.map(order => (
              <div
                key={order.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 9,
                  background: '#f8fafc',
                  fontSize: 12,
                }}
              >
                <span>
                  <strong>#{order.order_number}</strong> · {f.table} {order.table_number} ·{' '}
                  {order.items.map(i => `${i.quantity}× ${i.dish_name}`).join(', ')}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 700 }}>{formatLiveMoney(order.subtotal, currency, locale)}</span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: order.status === 'declined' ? '#fee2e2' : '#dcfce7',
                      color: order.status === 'declined' ? '#b91c1c' : '#15803d',
                    }}
                  >
                    {c.orderStatus[order.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
