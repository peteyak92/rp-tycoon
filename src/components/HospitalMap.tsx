import { useState, useCallback } from 'react';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  useDraggable, useDroppable,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';
import { StatBar } from './ui/StatBar';
import { ActionButton } from './ui/ActionButton';
import { getSizeColor, getSizeLabel, getRequiredRads } from '../game/data/hospitals';
import type { Hospital } from '../game/types';

function RadiologistPool({ count }: { count: number }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: 'rad-pool',
    data: { type: 'rads', count: 50 },
  });

  const style = transform ? {
    transform: `translate(${transform.x}px, ${transform.y}px)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        ...style,
        background: theme.bg.card,
        border: `2px dashed ${theme.accent.blue}`,
        borderRadius: 8, padding: '12px 16px',
        cursor: 'grab', userSelect: 'none',
        display: 'flex', alignItems: 'center', gap: 10,
        touchAction: 'none',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        background: theme.accent.blue + '22',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18,
      }}>
        👨‍⚕️
      </div>
      <div>
        <div style={{ fontWeight: 600, fontSize: 14, color: theme.text.primary }}>
          {count} Unassigned
        </div>
        <div style={{ fontSize: 10, color: theme.text.muted, fontFamily: theme.font.mono }}>
          Drag to assign +50 rads
        </div>
      </div>
    </div>
  );
}

function HospitalDropZone({ hospital, isPlayer, providerName, onBid, canAct, cash }: {
  hospital: Hospital;
  isPlayer: boolean;
  providerName: string;
  onBid: () => void;
  canAct: boolean;
  cash: number;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: hospital.id,
    data: { type: 'hospital' },
    disabled: !isPlayer,
  });

  const sizeColor = getSizeColor(hospital.size);
  const needed = getRequiredRads(hospital);
  const staffRatio = isPlayer ? hospital.assignedRads / needed : 0;
  const staffColor = staffRatio >= 0.95 ? theme.accent.green
    : staffRatio >= 0.8 ? theme.accent.amber
    : theme.accent.red;

  return (
    <div
      ref={setNodeRef}
      style={{
        background: isOver ? theme.bg.cardHover : theme.bg.card,
        border: `1px solid ${isPlayer ? (isOver ? theme.accent.green : theme.accent.blue) : theme.border.default}`,
        borderRadius: 10, padding: 14, marginBottom: 10,
        transition: 'all 0.2s',
        transform: isOver ? 'scale(1.01)' : 'none',
        boxShadow: isOver ? `0 0 20px ${theme.accent.green}22` : 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>{hospital.name}</span>
            <span style={{
              fontSize: 9, padding: '2px 6px', borderRadius: 4,
              background: sizeColor + '22', color: sizeColor,
              fontFamily: theme.font.mono, fontWeight: 600,
            }}>
              {getSizeLabel(hospital.size)}
            </span>
            {hospital.irDependency && (
              <span style={{
                fontSize: 9, padding: '2px 6px', borderRadius: 4,
                background: theme.accent.purple + '22', color: theme.accent.purple,
                fontFamily: theme.font.mono,
              }}>
                IR
              </span>
            )}
          </div>
          <div style={{
            fontSize: 11, color: theme.text.secondary,
            fontFamily: theme.font.mono, marginTop: 4,
          }}>
            {(hospital.annualVolume / 1_000_000).toFixed(1)}M reads/yr
            {' · '}Provider: <span style={{ color: isPlayer ? theme.accent.blue : theme.text.muted }}>{providerName}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: theme.text.muted, fontFamily: theme.font.mono }}>
            {hospital.contractQuartersLeft}Q left
          </div>
          {!isPlayer && (
            <ActionButton
              onClick={onBid}
              disabled={!canAct || cash < 25}
              variant="primary"
              size="sm"
            >
              Bid ($25M)
            </ActionButton>
          )}
        </div>
      </div>

      {isPlayer && (
        <div style={{ marginTop: 10 }}>
          <StatBar
            label="Satisfaction"
            value={hospital.satisfaction}
            max={100}
            color={hospital.satisfaction > 65 ? theme.accent.green : hospital.satisfaction > 45 ? theme.accent.amber : theme.accent.red}
          />
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            fontSize: 11, fontFamily: theme.font.mono, marginTop: 4,
          }}>
            <span style={{ color: theme.text.muted }}>
              Staffing: <span style={{ color: staffColor }}>{hospital.assignedRads}/{needed}</span> rads
            </span>
            <span style={{ color: theme.text.muted }}>
              Weights: P{Math.round(hospital.priceWeight * 100)} Q{Math.round(hospital.qualityWeight * 100)} T{Math.round(hospital.techWeight * 100)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function HospitalMap() {
  const state = useGameStore();
  const [filter, setFilter] = useState<'all' | 'player' | 'competitor'>('all');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const canAct = state.quarterActions < state.maxActionsPerQ && !state.gameOver;
  const unassignedRads = state.radiologists - state.hospitals
    .filter(h => h.currentProvider === 'player')
    .reduce((s, h) => s + h.assignedRads, 0);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { over } = event;
    if (!over) return;

    const hospitalId = over.id as string;
    const hospital = state.hospitals.find(h => h.id === hospitalId);
    if (!hospital || hospital.currentProvider !== 'player') return;

    const newCount = Math.min(
      hospital.assignedRads + 50,
      state.radiologists
    );
    state.assignRads(hospitalId, newCount);
  }, [state]);

  const filtered = state.hospitals.filter(h => {
    if (filter === 'player') return h.currentProvider === 'player';
    if (filter === 'competitor') return h.currentProvider !== 'player';
    return true;
  });

  // Sort: player hospitals first, then by size
  const sizeOrder = { mega: 0, large: 1, medium: 2, small: 3 };
  const sorted = [...filtered].sort((a, b) => {
    const aPlayer = a.currentProvider === 'player' ? 0 : 1;
    const bPlayer = b.currentProvider === 'player' ? 0 : 1;
    if (aPlayer !== bPlayer) return aPlayer - bPlayer;
    return sizeOrder[a.size] - sizeOrder[b.size];
  });

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div>
        {/* Header with filters and rad pool */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 14, flexWrap: 'wrap', gap: 10,
        }}>
          <div style={{
            fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
            color: theme.text.muted, fontFamily: theme.font.mono,
          }}>
            Hospital Relationships
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['all', 'player', 'competitor'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  background: filter === f ? theme.accent.blue + '22' : 'transparent',
                  border: `1px solid ${filter === f ? theme.accent.blue : theme.border.default}`,
                  borderRadius: 4, padding: '4px 10px',
                  color: filter === f ? theme.accent.blue : theme.text.muted,
                  fontSize: 10, cursor: 'pointer', fontFamily: theme.font.mono,
                  textTransform: 'uppercase',
                }}
              >
                {f === 'all' ? 'All' : f === 'player' ? 'Yours' : 'Competitors'}
              </button>
            ))}
          </div>
        </div>

        {/* Draggable radiologist pool */}
        {unassignedRads > 0 && (
          <div style={{ marginBottom: 14 }}>
            <RadiologistPool count={unassignedRads} />
          </div>
        )}

        {/* Hospital cards */}
        {sorted.map(h => {
          const isPlayer = h.currentProvider === 'player';
          const providerName = isPlayer
            ? 'RP (You)'
            : (state.competitors.find(c => c.id === h.currentProvider)?.name || 'Independent');

          return (
            <HospitalDropZone
              key={h.id}
              hospital={h}
              isPlayer={isPlayer}
              providerName={providerName}
              onBid={() => state.bidHospital(h.id)}
              canAct={canAct}
              cash={state.cash}
            />
          );
        })}
      </div>
    </DndContext>
  );
}
