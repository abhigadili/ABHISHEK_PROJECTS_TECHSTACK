import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { STATUS_TONE, type CollectionUi, type RecordView } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { fmtDate, fmtMoney } from '@hrp/utils';
import { useLocale } from '../host';

/** Status board: drag a card to another column to run that workflow transition (allowed moves only). */
export function Kanban({
  ui,
  statuses,
  rows,
  onMove,
  onOpen,
}: {
  ui: CollectionUi;
  statuses: string[];
  rows: RecordView[];
  onMove: (r: RecordView, to: string) => void;
  onOpen: (r: RecordView) => void;
}) {
  const locale = useLocale();
  const by = (s: string) => rows.filter((r) => r.status === s);
  const onDragEnd = (res: DropResult) => {
    if (!res.destination || res.destination.droppableId === res.source.droppableId) return;
    const r = rows.find((x) => x.id === res.draggableId);
    if (r) onMove(r, res.destination.droppableId);
  };
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8, alignItems: 'flex-start' }}>
        {statuses.map((s) => {
          const tone = STATUS_TONE[s] ?? 'neutral';
          return (
            <Droppable droppableId={s} key={s}>
              {(p, snap) => (
                <div
                  ref={p.innerRef}
                  {...p.droppableProps}
                  style={{
                    minWidth: 264,
                    width: 264,
                    background: snap.isDraggingOver ? 'var(--hrp-primary-soft)' : 'var(--hrp-surface-2)',
                    borderRadius: 12,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    minHeight: 120,
                    transition: 'background .15s',
                  }}
                >
                  <div className="hrp-row" style={{ padding: '2px 4px' }}>
                    <span className={`hrp-chip ${tone === 'neutral' ? '' : tone}`}>{statusLabel(locale, s)}</span>
                    <span className="hrp-spacer" />
                    <span className="hrp-muted">{by(s).length}</span>
                  </div>
                  {by(s).map((r, i) => (
                    <Draggable draggableId={r.id} index={i} key={r.id}>
                      {(dp, ds) => (
                        <div
                          ref={dp.innerRef}
                          {...dp.draggableProps}
                          {...dp.dragHandleProps}
                          onClick={() => onOpen(r)}
                          style={{
                            ...dp.draggableProps.style,
                            background: 'var(--hrp-surface)',
                            border: '1px solid var(--hrp-border)',
                            borderRadius: 10,
                            padding: 12,
                            boxShadow: ds.isDragging ? 'var(--hrp-shadow-lg)' : 'var(--hrp-shadow-sm)',
                            cursor: 'grab',
                          }}
                        >
                          <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.title}</div>
                          <div
                            className="hrp-muted"
                            style={{ fontSize: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}
                          >
                            <span>{r.refCode}</span>
                            {r.category && <span>· {r.category.replace(/_/g, ' ')}</span>}
                            {r.priority && (
                              <span
                                className={`hrp-chip ${
                                  r.priority === 'URGENT' || r.priority === 'HIGH' ? 'danger' : ''
                                }`}
                              >
                                {r.priority}
                              </span>
                            )}
                            {r.amount ? <span>· {fmtMoney(r.amount)}</span> : null}
                            {r.dueDate && <span>· {fmtDate(r.dueDate)}</span>}
                          </div>
                          {r.ownerName && <div style={{ fontSize: 12, marginTop: 6 }}>{r.ownerName}</div>}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {p.placeholder}
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
}
