'use client';

import { useMemo, useRef, useState } from 'react';
import {
  BellRing,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Minus,
  Pencil,
  Plus,
  Receipt,
  RotateCw,
  Save,
  Smartphone,
  Trash2,
  UserCheck,
  UtensilsCrossed,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type {
  FloorElement,
  FloorElementKind,
  LiveMenuItem,
  LiveOrder,
  LiveSession,
  LiveTable,
  LiveVenue,
  PaymentMethod,
  TableShape,
  TableStatus,
} from '@/utils/live/types';
import {
  buildTableUrl,
  computeOccupancy,
  computeSessionTotal,
  elapsedMinutes,
  formatLiveMoney,
} from '@/utils/live/validate';
import { getLiveCopy } from './i18n';

function chairPositions(seats: number, shape: TableShape): Array<{ left: string; top: string }> {
  const count = Math.min(Math.max(seats, 1), 10);
  if (shape === 'round') {
    return Array.from({ length: count }, (_, i) => {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      return {
        left: `${50 + Math.cos(angle) * 58}%`,
        top: `${50 + Math.sin(angle) * 58}%`,
      };
    });
  }
  const positions: Array<{ left: string; top: string }> = [];
  const topCount = Math.ceil(count / 2);
  const bottomCount = count - topCount;
  for (let i = 0; i < topCount; i++) {
    positions.push({ left: `${((i + 1) / (topCount + 1)) * 100}%`, top: '-9px' });
  }
  for (let i = 0; i < bottomCount; i++) {
    positions.push({ left: `${((i + 1) / (bottomCount + 1)) * 100}%`, top: 'calc(100% + 9px)' });
  }
  return positions;
}

type FloorPlanProps = {
  locale: Locale;
  mode: 'live' | 'demo';
  siteUrl: string;
  venue: LiveVenue;
  tables: LiveTable[];
  sessions: LiveSession[];
  orders: LiveOrder[];
  menu: LiveMenuItem[];
  selectedTableId: string | null;
  onSelectTable: (id: string | null) => void;
  onSaveLayout: (
    tablePositions: Array<{ id: string; pos_x: number; pos_y: number; width: number; height: number }>,
    elements: FloorElement[],
  ) => Promise<void>;
  onCreateTable: (table: {
    table_number: string;
    label: string;
    seats: number;
    shape: TableShape;
    floor_name: string;
    pos_x: number;
    pos_y: number;
    width: number;
    height: number;
  }) => Promise<void>;
  onUpdateTable: (id: string, table: Partial<LiveTable>) => Promise<void>;
  onDeleteTable: (id: string) => Promise<void>;
  onOpenSession: (tableId: string, guestCount: number) => Promise<void>;
  onAckWaiter: (sessionId: string) => Promise<void>;
  onDismissWaiter: (sessionId: string) => Promise<void>;
  onMarkPaid: (sessionId: string, method: PaymentMethod) => Promise<void>;
  onCloseTable: (tableId: string, sessionId?: string) => Promise<void>;
  onAddManualOrder: (
    tableId: string,
    items: Array<{ dish_id: string; quantity: number; notes: string }>,
    guestName: string,
  ) => Promise<void>;
  onSimulateTable?: (tableId: string) => void;
};

export default function FloorPlanCanvas({
  locale,
  mode,
  siteUrl,
  venue,
  tables,
  sessions,
  orders,
  menu,
  selectedTableId,
  onSelectTable,
  onSaveLayout,
  onCreateTable,
  onUpdateTable,
  onDeleteTable,
  onOpenSession,
  onAckWaiter,
  onDismissWaiter,
  onMarkPaid,
  onCloseTable,
  onAddManualOrder,
  onSimulateTable,
}: FloorPlanProps) {
  const c = getLiveCopy(locale);
  const f = c.floor;

  const [activeFloor, setActiveFloor] = useState<string>(venue.floors[0] || 'Main Floor');
  const [zoom, setZoom] = useState(1);
  const [editMode, setEditMode] = useState(false);
  const [draftPositions, setDraftPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draftElements, setDraftElements] = useState<FloorElement[] | null>(null);
  const [savingLayout, setSavingLayout] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals
  const [showAddTable, setShowAddTable] = useState(false);
  const [showAddElement, setShowAddElement] = useState(false);
  const [showManualOrder, setShowManualOrder] = useState(false);
  const [newTable, setNewTable] = useState<{
    table_number: string;
    label: string;
    seats: number;
    shape: TableShape;
  }>({
    table_number: String(tables.length + 1),
    label: '',
    seats: 4,
    shape: 'round',
  });
  const [newElement, setNewElement] = useState<{ kind: FloorElementKind; label: string; vertical: boolean }>({
    kind: 'window',
    label: f.elements.window,
    vertical: false,
  });
  const [reserveName, setReserveName] = useState('');
  const [reserveTime, setReserveTime] = useState('');
  const [manualCart, setManualCart] = useState<Record<string, number>>({});
  const [manualGuest, setManualGuest] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    type: 'table' | 'element';
    id: string;
    moved: boolean;
  } | null>(null);

  const currentFloor = venue.floors.includes(activeFloor) ? activeFloor : venue.floors[0] || 'Main Floor';
  const elements = draftElements ?? venue.floor_elements;
  const floorTables = useMemo(
    () => tables.filter(t => t.floor_name === currentFloor),
    [tables, currentFloor],
  );
  const floorElements = useMemo(
    () => elements.filter(el => el.floor_name === currentFloor),
    [elements, currentFloor],
  );

  const sessionByTable = useMemo(() => {
    const map = new Map<string, LiveSession>();
    for (const s of sessions) {
      if (s.status !== 'closed') map.set(s.table_id, s);
    }
    return map;
  }, [sessions]);

  const ordersBySession = useMemo(() => {
    const map = new Map<string, LiveOrder[]>();
    for (const o of orders) {
      const list = map.get(o.session_id) || [];
      list.push(o);
      map.set(o.session_id, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.round_number - b.round_number || Date.parse(a.created_at) - Date.parse(b.created_at));
    }
    return map;
  }, [orders]);

  const occupancy = useMemo(() => computeOccupancy(floorTables), [floorTables]);

  const selectedTable = useMemo(
    () => tables.find(t => t.id === selectedTableId) || null,
    [tables, selectedTableId],
  );
  const selectedSession = selectedTable ? sessionByTable.get(selectedTable.id) || null : null;
  const selectedOrders = selectedSession ? ordersBySession.get(selectedSession.id) || [] : [];
  const selectedBalance = computeSessionTotal(selectedOrders);

  function enterEditMode() {
    const pos: Record<string, { x: number; y: number }> = {};
    for (const t of tables) pos[t.id] = { x: t.pos_x, y: t.pos_y };
    setDraftPositions(pos);
    setDraftElements([...venue.floor_elements]);
    setEditMode(true);
  }

  async function finishEditMode() {
    setSavingLayout(true);
    try {
      const payload = tables.map(t => ({
        id: t.id,
        pos_x: draftPositions[t.id]?.x ?? t.pos_x,
        pos_y: draftPositions[t.id]?.y ?? t.pos_y,
        width: t.width,
        height: t.height,
      }));
      await onSaveLayout(payload, draftElements ?? venue.floor_elements);
      setEditMode(false);
      setDraftElements(null);
    } finally {
      setSavingLayout(false);
    }
  }

  function handlePointerDown(type: 'table' | 'element', id: string, e: React.PointerEvent) {
    if (!editMode) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { type, id, moved: false };
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!editMode || !dragRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.min(95, Math.max(5, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(93, Math.max(6, ((e.clientY - rect.top) / rect.height) * 100));
    const snappedX = Math.round(xPct / 2) * 2;
    const snappedY = Math.round(yPct / 2) * 2;
    dragRef.current.moved = true;

    if (dragRef.current.type === 'table') {
      const id = dragRef.current.id;
      setDraftPositions(prev => ({ ...prev, [id]: { x: snappedX, y: snappedY } }));
    } else {
      const id = dragRef.current.id;
      setDraftElements(prev =>
        (prev ?? venue.floor_elements).map(el => (el.id === id ? { ...el, x: snappedX, y: snappedY } : el)),
      );
    }
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  async function handleAddTableSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTable.table_number.trim()) return;
    setBusyAction(true);
    try {
      await onCreateTable({
        table_number: newTable.table_number.trim(),
        label: newTable.label.trim() || `${f.table} ${newTable.table_number.trim()}`,
        seats: newTable.seats,
        shape: newTable.shape,
        floor_name: currentFloor,
        pos_x: 50,
        pos_y: 50,
        width: newTable.shape === 'rect' ? 16 : 12,
        height: 15,
      });
      setShowAddTable(false);
      setNewTable({ table_number: String(tables.length + 2), label: '', seats: 4, shape: 'round' });
    } finally {
      setBusyAction(false);
    }
  }

  function handleAddElementSubmit(e: React.FormEvent) {
    e.preventDefault();
    const created: FloorElement = {
      id: `el-${Date.now().toString(36)}`,
      kind: newElement.kind,
      label: newElement.label.trim() || f.elements[newElement.kind],
      floor_name: currentFloor,
      x: 50,
      y: 12,
      w: newElement.vertical ? 6 : 20,
      h: newElement.vertical ? 30 : 6,
      vertical: newElement.vertical,
    };
    setDraftElements(prev => [...(prev ?? venue.floor_elements), created]);
    setShowAddElement(false);
  }

  async function copyLink(table: LiveTable) {
    const url = buildTableUrl(siteUrl, venue.slug, table.token);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(table.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* ignore */
    }
  }

  async function submitManualOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTable) return;
    const items = Object.entries(manualCart)
      .filter(([, qty]) => qty > 0)
      .map(([dish_id, quantity]) => ({ dish_id, quantity, notes: '' }));
    if (items.length === 0) return;
    setBusyAction(true);
    try {
      await onAddManualOrder(selectedTable.id, items, manualGuest.trim() || f.walkInDefault);
      setManualCart({});
      setManualGuest('');
      setShowManualOrder(false);
    } finally {
      setBusyAction(false);
    }
  }

  return (
    <div className="live-floor-workspace">
      {/* Left: Interactive 2D Room Floor Map */}
      <div className="live-canvas-card">
        <div className="live-canvas-toolbar">
          <div className="live-floor-pills">
            {venue.floors.map(floor => (
              <button
                key={floor}
                type="button"
                className={`live-floor-pill ${currentFloor === floor ? 'active' : ''}`}
                onClick={() => setActiveFloor(floor)}
              >
                {floor}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {editMode ? (
              <>
                <button
                  type="button"
                  className="live-btn live-btn-sm"
                  onClick={() => {
                    setNewTable(prev => ({ ...prev, table_number: String(tables.length + 1) }));
                    setShowAddTable(true);
                  }}
                >
                  <Plus size={14} /> {f.addTable}
                </button>
                <button type="button" className="live-btn live-btn-sm" onClick={() => setShowAddElement(true)}>
                  <Plus size={14} /> {f.addLandmark}
                </button>
                <button
                  type="button"
                  className="live-btn live-btn-sm live-btn-primary"
                  disabled={savingLayout}
                  onClick={finishEditMode}
                >
                  <Save size={14} /> {f.doneEditing}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="live-btn live-btn-sm"
                  onClick={() => {
                    setNewTable(prev => ({ ...prev, table_number: String(tables.length + 1) }));
                    setShowAddTable(true);
                  }}
                >
                  <Plus size={14} /> {f.addTable}
                </button>
                <button type="button" className="live-btn live-btn-sm" onClick={enterEditMode}>
                  <Edit3 size={14} /> {f.editLayout}
                </button>
              </>
            )}
          </div>
        </div>

        {editMode && (
          <div
            style={{
              padding: '8px 16px',
              background: '#ecfdf5',
              borderBottom: '1px solid #a7f3d0',
              color: '#065f46',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {f.dragHint}
          </div>
        )}

        <div className="live-canvas-stage-wrap">
          <div
            ref={stageRef}
            className={`live-canvas-stage ${editMode ? 'editing' : ''}`}
            style={{ transform: `scale(${zoom})`, width: `${100 / zoom}%` }}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onClick={e => {
              if (e.target === e.currentTarget && !editMode) onSelectTable(null);
            }}
          >
            {/* Architectural landmarks (Window, Wall, Counter, Bar, Entrance) */}
            {floorElements.map(el => (
              <div
                key={el.id}
                className={`live-floor-el kind-${el.kind} ${el.vertical ? 'vertical' : ''} ${
                  editMode ? 'editing' : ''
                }`}
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  width: `${el.w}%`,
                  height: `${el.h}%`,
                }}
                onPointerDown={e => handlePointerDown('element', el.id, e)}
              >
                <span>{el.label}</span>
                {editMode && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -12,
                      right: -12,
                      display: 'flex',
                      gap: 3,
                    }}
                  >
                    <button
                      type="button"
                      title={f.rotate}
                      onClick={ev => {
                        ev.stopPropagation();
                        setDraftElements(prev =>
                          (prev ?? venue.floor_elements).map(item =>
                            item.id === el.id
                              ? { ...item, vertical: !item.vertical, w: item.h, h: item.w }
                              : item,
                          ),
                        );
                      }}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 999,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <RotateCw size={10} />
                    </button>
                    <button
                      type="button"
                      title={f.remove}
                      onClick={ev => {
                        ev.stopPropagation();
                        setDraftElements(prev =>
                          (prev ?? venue.floor_elements).filter(item => item.id !== el.id),
                        );
                      }}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 999,
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={10} />
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Interactive Table Nodes */}
            {floorTables.map(table => {
              const sess = sessionByTable.get(table.id);
              const sessOrders = sess ? ordersBySession.get(sess.id) || [] : [];
              const total = computeSessionTotal(sessOrders);
              const hasPendingOrder = sessOrders.some(o => o.status === 'pending');
              const waiterCalled = Boolean(sess?.waiter_called_at && !sess?.waiter_ack_at);
              const billRequested = sess?.status === 'bill_requested';
              const isPaid = sess?.status === 'paid';
              const hasAlert = waiterCalled || billRequested || hasPendingOrder;
              const x = editMode && draftPositions[table.id] ? draftPositions[table.id].x : table.pos_x;
              const y = editMode && draftPositions[table.id] ? draftPositions[table.id].y : table.pos_y;
              const chairs = chairPositions(table.seats, table.shape);

              return (
                <div
                  key={table.id}
                  className={`live-table-node ${selectedTableId === table.id ? 'selected' : ''}`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${table.width}%`,
                    height: `${table.height}%`,
                    cursor: editMode ? 'grab' : 'pointer',
                  }}
                  onPointerDown={e => handlePointerDown('table', table.id, e)}
                  onClick={e => {
                    e.stopPropagation();
                    onSelectTable(table.id);
                    setReserveName(table.reserved_name || '');
                    setReserveTime(table.reserved_time || '');
                  }}
                >
                  {/* Chairs */}
                  {chairs.map((ch, idx) => (
                    <span
                      key={idx}
                      className="live-table-chair"
                      style={{ left: ch.left, top: ch.top, transform: 'translate(-50%, -50%)' }}
                    />
                  ))}

                  <div
                    className={`live-table-surface shape-${table.shape} status-${table.status} ${
                      isPaid ? 'is-paid' : ''
                    } ${hasAlert ? 'has-alert' : ''}`}
                  >
                    <span className="live-table-num">{table.table_number}</span>
                    <span className="live-table-sub">
                      {table.seats}
                      {c.seatsShort}
                    </span>

                    {sess && (
                      <span className="live-table-guests-badge" title={`${sess.guest_count} ${f.seats}`}>
                        {sess.guest_count}
                      </span>
                    )}

                    {hasPendingOrder ? (
                      <span className="live-table-alert-badge is-new-order">{c.newBadge}</span>
                    ) : waiterCalled ? (
                      <span className="live-table-alert-badge" title={f.waiterCalledBanner}>
                        <BellRing size={10} />
                      </span>
                    ) : billRequested ? (
                      <span className="live-table-alert-badge" title={f.billBanner}>
                        <Receipt size={10} />
                      </span>
                    ) : null}
                  </div>

                  {/* Metadata underneath table (matching the video!) */}
                  <div className="live-table-meta-below">
                    {isPaid ? (
                      <span className="live-table-meta-paid">✓ {f.paid}</span>
                    ) : sess ? (
                      <>
                        <span className="live-table-meta-time">
                          {elapsedMinutes(sess.opened_at)}
                          {c.minShort}
                        </span>
                        {total > 0 && (
                          <span className="live-table-meta-price">
                            {formatLiveMoney(total, venue.currency, locale)}
                          </span>
                        )}
                      </>
                    ) : table.status === 'reserved' && (table.reserved_name || table.reserved_time) ? (
                      <span className="live-table-meta-reserved">
                        {table.reserved_name} {table.reserved_time ? `· ${table.reserved_time}` : ''}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Legend Bar (matching the video!) */}
        <div className="live-canvas-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
              {occupancy.percent}% ({occupancy.occupied})
            </strong>
            <div className="live-legend-items">
              <span className="live-legend-item">
                <span className="live-legend-dot" style={{ background: '#16a34a' }} />
                {c.status.available} {occupancy.available}
              </span>
              <span className="live-legend-item">
                <span className="live-legend-dot" style={{ background: '#6366f1' }} />
                {c.status.reserved} {occupancy.reserved}
              </span>
              <span className="live-legend-item">
                <span className="live-legend-dot" style={{ background: '#dc2626' }} />
                {c.status.occupied} {occupancy.occupied}
              </span>
              <span className="live-legend-item">
                <span className="live-legend-dot" style={{ background: '#94a3b8' }} />
                {c.status.blocked} {occupancy.blocked}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="live-btn live-btn-sm"
              onClick={() => setZoom(z => Math.max(0.75, Math.round((z - 0.1) * 100) / 100))}
              aria-label="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span style={{ fontSize: 11, fontWeight: 700, minWidth: 38, textAlign: 'center' }}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              className="live-btn live-btn-sm"
              onClick={() => setZoom(z => Math.min(1.3, Math.round((z + 0.1) * 100) / 100))}
              aria-label="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Table Inspector Drawer (matching the video!) */}
      <aside className="live-inspector">
        {!selectedTable ? (
          <div style={{ padding: '36px 12px', textAlign: 'center', color: '#647084', fontSize: 13 }}>
            <UtensilsCrossed size={28} style={{ margin: '0 auto 10px', opacity: 0.45 }} />
            <p style={{ margin: 0 }}>{f.selectTablePrompt}</p>
          </div>
        ) : (
          <>
            <div className="live-inspector-head">
              <div>
                <h2>
                  {f.table} {selectedTable.table_number}
                </h2>
                <span style={{ fontSize: 12, color: '#647084' }}>
                  {selectedTable.seats} {f.seats}
                  {selectedTable.label ? ` · ${selectedTable.label}` : ''}
                </span>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background:
                    selectedTable.status === 'occupied'
                      ? '#fee2e2'
                      : selectedTable.status === 'reserved'
                        ? '#eef2ff'
                        : selectedTable.status === 'blocked'
                          ? '#f1f5f9'
                          : '#dcfce7',
                  color:
                    selectedTable.status === 'occupied'
                      ? '#b91c1c'
                      : selectedTable.status === 'reserved'
                        ? '#4338ca'
                        : selectedTable.status === 'blocked'
                          ? '#475569'
                          : '#15803d',
                }}
              >
                {c.status[selectedTable.status]}
              </span>
            </div>

            {/* Waiter Call Alert Banner (just like the video!) */}
            {selectedSession?.waiter_called_at && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: '#fffbeb',
                  border: '1.5px solid #fcd34d',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#92400e', fontWeight: 800, fontSize: 13 }}>
                  <BellRing size={16} />
                  <span>{f.waiterCalledBanner}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {selectedSession.waiter_ack_at ? (
                    <span
                      style={{
                        flex: 1,
                        padding: '7px 10px',
                        borderRadius: 8,
                        background: '#dcfce7',
                        color: '#166534',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      ✓ {f.waiterAcked}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="live-btn live-btn-sm live-btn-amber"
                      style={{ flex: 1 }}
                      onClick={() => onAckWaiter(selectedSession.id)}
                    >
                      {f.waiterAckBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    className="live-btn live-btn-sm"
                    onClick={() => onDismissWaiter(selectedSession.id)}
                  >
                    {f.dismiss}
                  </button>
                </div>
              </div>
            )}

            {/* Bill Requested Banner */}
            {selectedSession?.status === 'bill_requested' && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: '#fff7ed',
                  border: '1.5px solid #fdba74',
                  color: '#9a3412',
                  fontSize: 12.5,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Receipt size={16} />
                <span>{f.billBanner}</span>
              </div>
            )}

            {/* Check Balance Box */}
            <div className="live-inspector-balance">
              <small>{f.checkBalance}</small>
              <strong>{formatLiveMoney(selectedBalance, venue.currency, locale)}</strong>
              <span style={{ fontSize: 12, fontWeight: 700, color: selectedSession?.status === 'paid' ? '#15803d' : '#647084' }}>
                {!selectedSession
                  ? f.noActiveTab
                  : selectedSession.status === 'paid'
                    ? `✓ ${f.paid} (${c.paymentMethods[selectedSession.payment_method]})`
                    : selectedSession.status === 'bill_requested'
                      ? f.billRequested
                      : `${f.pending} · ${elapsedMinutes(selectedSession.opened_at)}${c.minShort}`}
              </span>
            </div>

            {/* Ordered Items Breakdown */}
            {selectedOrders.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#647084', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {f.orderedItems} · {selectedOrders.reduce((n, o) => n + (o.status === 'declined' ? 0 : o.items.reduce((k, i) => k + i.quantity, 0)), 0)}
                </div>
                {selectedOrders.map(ord => (
                  <div
                    key={ord.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 10,
                      border: '1px solid #e2e8f0',
                      background: ord.status === 'declined' ? '#fef2f2' : '#fbfcfe',
                      fontSize: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 800, color: '#64748b', marginBottom: 4 }}>
                      <span>
                        #{ord.order_number} · {f.round} {ord.round_number}
                        {ord.guest_name ? ` · ${ord.guest_name}` : ''}
                      </span>
                      <span>{c.orderStatus[ord.status]}</span>
                    </div>
                    {ord.items.map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1.5px 0' }}>
                        <span>
                          <strong>{item.quantity}×</strong> {item.dish_name}
                        </span>
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatLiveMoney(item.line_total, venue.currency, locale)}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Session Settlement Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {!selectedSession ? (
                <button
                  type="button"
                  className="live-btn live-btn-primary"
                  onClick={() => onOpenSession(selectedTable.id, selectedTable.seats)}
                >
                  <UserCheck size={15} /> {f.openTab}
                </button>
              ) : (
                <>
                  {selectedSession.status !== 'paid' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <button
                        type="button"
                        className="live-btn live-btn-sm live-btn-green"
                        onClick={() => onMarkPaid(selectedSession.id, 'cash')}
                      >
                        <Check size={14} /> {f.markPaidCash}
                      </button>
                      <button
                        type="button"
                        className="live-btn live-btn-sm live-btn-green"
                        onClick={() => onMarkPaid(selectedSession.id, 'card')}
                      >
                        <Check size={14} /> {f.markPaidCard}
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    className="live-btn live-btn-sm"
                    onClick={() => onCloseTable(selectedTable.id, selectedSession.id)}
                  >
                    {f.closeResetTable}
                  </button>
                </>
              )}

              <button
                type="button"
                className="live-btn live-btn-sm"
                onClick={() => {
                  setManualCart({});
                  setShowManualOrder(true);
                }}
              >
                <Plus size={14} /> {f.addWalkInOrder}
              </button>
            </div>

            {/* Table Status & Reservation Controls */}
            <div style={{ borderTop: '1px solid var(--live-line)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label className="live-label" style={{ margin: 0 }}>{f.tableStatusLabel}</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                {(['available', 'reserved', 'occupied', 'blocked'] as TableStatus[]).map(st => (
                  <button
                    key={st}
                    type="button"
                    className={`live-btn live-btn-sm ${selectedTable.status === st ? 'live-btn-primary' : ''}`}
                    style={{ padding: '6px 4px', fontSize: 10.5 }}
                    onClick={() => onUpdateTable(selectedTable.id, { status: st })}
                  >
                    {c.status[st]}
                  </button>
                ))}
              </div>

              {selectedTable.status === 'reserved' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px auto', gap: 6, marginTop: 4 }}>
                  <input
                    className="live-input"
                    style={{ padding: '6px 8px', fontSize: 12 }}
                    placeholder={f.reservationName}
                    value={reserveName}
                    onChange={e => setReserveName(e.target.value)}
                  />
                  <input
                    className="live-input"
                    style={{ padding: '6px 8px', fontSize: 12 }}
                    placeholder="19:30"
                    value={reserveTime}
                    onChange={e => setReserveTime(e.target.value)}
                  />
                  <button
                    type="button"
                    className="live-btn live-btn-sm live-btn-primary"
                    onClick={() =>
                      onUpdateTable(selectedTable.id, {
                        reserved_name: reserveName,
                        reserved_time: reserveTime,
                      })
                    }
                  >
                    <Check size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* Quick NFC / Preview / Delete Links */}
            <div style={{ borderTop: '1px solid var(--live-line)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                <button type="button" className="live-btn live-btn-sm" onClick={() => copyLink(selectedTable)}>
                  {copiedId === selectedTable.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedId === selectedTable.id ? f.copied : f.copyNfcLink}
                </button>
                {mode === 'demo' && onSimulateTable ? (
                  <button
                    type="button"
                    className="live-btn live-btn-sm live-btn-coral"
                    onClick={() => onSimulateTable(selectedTable.id)}
                  >
                    <Smartphone size={13} /> {f.simulateGuest}
                  </button>
                ) : (
                  <a
                    href={buildTableUrl(siteUrl, venue.slug, selectedTable.token)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="live-btn live-btn-sm"
                  >
                    <ExternalLink size={13} /> {f.previewGuest}
                  </a>
                )}
              </div>

              {editMode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Pencil size={12} color="#647084" />
                    <select
                      className="live-select"
                      style={{ width: 'auto', padding: '4px 8px', fontSize: 11 }}
                      value={selectedTable.shape}
                      onChange={e => onUpdateTable(selectedTable.id, { shape: e.target.value as TableShape })}
                    >
                      <option value="round">{f.roundShape}</option>
                      <option value="square">{f.squareShape}</option>
                      <option value="rect">{f.rectShape}</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      className="live-input"
                      style={{ width: 58, padding: '4px 6px', fontSize: 11 }}
                      value={selectedTable.seats}
                      onChange={e => onUpdateTable(selectedTable.id, { seats: Math.max(1, Number(e.target.value) || 2) })}
                    />
                  </div>
                  <button
                    type="button"
                    className="live-btn live-btn-sm live-btn-danger"
                    onClick={() => {
                      if (window.confirm(f.confirmDeleteTable)) {
                        void onDeleteTable(selectedTable.id);
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </aside>

      {/* Modal: Add Table */}
      {showAddTable && (
        <div className="live-modal-backdrop" onClick={e => e.target === e.currentTarget && setShowAddTable(false)}>
          <form className="live-modal" onSubmit={handleAddTableSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{f.createTableTitle}</h3>
              <button type="button" className="live-btn live-btn-sm" onClick={() => setShowAddTable(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="live-label">{f.tableNumber}</label>
                  <input
                    required
                    className="live-input"
                    value={newTable.table_number}
                    onChange={e => setNewTable(p => ({ ...p, table_number: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="live-label">{f.seats}</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    className="live-input"
                    value={newTable.seats}
                    onChange={e => setNewTable(p => ({ ...p, seats: Number(e.target.value) || 2 }))}
                  />
                </div>
              </div>
              <div>
                <label className="live-label">{f.tableLabel}</label>
                <input
                  className="live-input"
                  placeholder={f.tableLabelPlaceholder}
                  value={newTable.label}
                  onChange={e => setNewTable(p => ({ ...p, label: e.target.value }))}
                />
              </div>
              <div>
                <label className="live-label">{f.shape}</label>
                <select
                  className="live-select"
                  value={newTable.shape}
                  onChange={e => setNewTable(p => ({ ...p, shape: e.target.value as TableShape }))}
                >
                  <option value="round">{f.roundShape}</option>
                  <option value="square">{f.squareShape}</option>
                  <option value="rect">{f.rectShape}</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button type="button" className="live-btn" onClick={() => setShowAddTable(false)}>
                  {f.cancel}
                </button>
                <button type="submit" disabled={busyAction} className="live-btn live-btn-primary">
                  {f.create}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add Architectural Element */}
      {showAddElement && (
        <div className="live-modal-backdrop" onClick={e => e.target === e.currentTarget && setShowAddElement(false)}>
          <form className="live-modal" onSubmit={handleAddElementSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{f.addLandmark}</h3>
              <button type="button" className="live-btn live-btn-sm" onClick={() => setShowAddElement(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              <div>
                <label className="live-label">{f.elementKind}</label>
                <select
                  className="live-select"
                  value={newElement.kind}
                  onChange={e => {
                    const kind = e.target.value as FloorElementKind;
                    setNewElement(p => ({ ...p, kind, label: f.elements[kind] }));
                  }}
                >
                  {(['window', 'wall', 'counter', 'bar', 'entrance'] as FloorElementKind[]).map(k => (
                    <option key={k} value={k}>
                      {f.elements[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="live-label">{f.elementLabel}</label>
                <input
                  className="live-input"
                  value={newElement.label}
                  onChange={e => setNewElement(p => ({ ...p, label: e.target.value }))}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={newElement.vertical}
                  onChange={e => setNewElement(p => ({ ...p, vertical: e.target.checked }))}
                />
                {f.verticalLabel}
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button type="button" className="live-btn" onClick={() => setShowAddElement(false)}>
                  {f.cancel}
                </button>
                <button type="submit" className="live-btn live-btn-primary">
                  {f.addLandmark}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Staff Manual Walk-in Order */}
      {showManualOrder && selectedTable && (
        <div className="live-modal-backdrop" onClick={e => e.target === e.currentTarget && setShowManualOrder(false)}>
          <form className="live-modal" onSubmit={submitManualOrder}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                {f.addWalkInOrder} · {f.table} {selectedTable.table_number}
              </h3>
              <button type="button" className="live-btn live-btn-sm" onClick={() => setShowManualOrder(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label className="live-label">{f.reservationName}</label>
              <input
                className="live-input"
                placeholder={f.walkInPlaceholder}
                value={manualGuest}
                onChange={e => setManualGuest(e.target.value)}
              />
            </div>
            <div style={{ display: 'grid', gap: 8, maxHeight: 320, overflowY: 'auto', marginBottom: 14 }}>
              {menu
                .filter(m => !m.is_sold_out && m.is_visible)
                .map(dish => {
                  const qty = manualCart[dish.id] || 0;
                  return (
                    <div
                      key={dish.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 10px',
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 13 }}>{dish.name}</strong>
                        <span style={{ display: 'block', fontSize: 11, color: '#647084' }}>
                          {formatLiveMoney(dish.sale_price, venue.currency, locale)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          className="live-btn live-btn-sm"
                          onClick={() =>
                            setManualCart(prev => ({ ...prev, [dish.id]: Math.max(0, (prev[dish.id] || 0) - 1) }))
                          }
                        >
                          <Minus size={12} />
                        </button>
                        <strong style={{ minWidth: 20, textAlign: 'center', fontSize: 13 }}>{qty}</strong>
                        <button
                          type="button"
                          className="live-btn live-btn-sm"
                          onClick={() => setManualCart(prev => ({ ...prev, [dish.id]: (prev[dish.id] || 0) + 1 }))}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="live-btn" onClick={() => setShowManualOrder(false)}>
                {f.cancel}
              </button>
              <button type="submit" disabled={busyAction} className="live-btn live-btn-primary">
                {f.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
