import { useCallback } from 'react';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';
import { RD_PROJECTS, getCategoryColor, getCategoryBg, getRiskColor } from '../game/data/projects';
import { ActionButton } from './ui/ActionButton';
import type { ActiveRD, RDProject } from '../game/types';
import type { GameState } from '../game/types';

function SortableRDItem({ project }: { project: ActiveRD }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: project.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const pct = Math.round(((project.timeToComplete - project.quartersLeft) / project.timeToComplete) * 100);
  const catColor = getCategoryColor(project.category);

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: theme.bg.card,
        border: `1px solid ${theme.accent.amber}`,
        borderRadius: 8, padding: 12, marginBottom: 8,
        cursor: 'grab',
        touchAction: 'none',
      }}
      {...attributes}
      {...listeners}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 20, height: 20, borderRadius: 4,
            background: theme.bg.barTrack,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, color: theme.text.muted, fontFamily: theme.font.mono,
          }}>
            ⋮⋮
          </div>
          <div>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{project.name}</span>
            <span style={{
              fontSize: 9, padding: '2px 6px', borderRadius: 4, marginLeft: 8,
              background: getCategoryBg(project.category), color: catColor,
              fontFamily: theme.font.mono, textTransform: 'uppercase',
            }}>
              {project.category}
            </span>
          </div>
        </div>
        <div style={{
          fontSize: 11, fontFamily: theme.font.mono, color: theme.accent.amber,
        }}>
          {project.quartersLeft}Q left · ${project.costPerQ}M/Q
        </div>
      </div>
      {/* Progress bar */}
      <div style={{
        height: 4, background: theme.bg.barTrack, borderRadius: 2,
        marginTop: 8, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: `linear-gradient(90deg, ${catColor}, ${theme.accent.amber})`,
          borderRadius: 2, transition: 'width 0.5s',
        }} />
      </div>
    </div>
  );
}

function ProjectCard({ project, state }: { project: RDProject; state: GameState & { startRD: (p: RDProject) => boolean } }) {
  const isActive = state.activeRD.find(r => r.id === project.id);
  const isComplete = state.completedRD.find(r => r.id === project.id);
  const canAct = state.quarterActions < state.maxActionsPerQ && !state.gameOver;

  // Check prerequisites
  const prereqsMet = !project.prerequisites || project.prerequisites.every(
    pid => state.completedRD.find(r => r.id === pid) || state.activeRD.find(r => r.id === pid)
  );

  const catColor = getCategoryColor(project.category);
  const riskColor = getRiskColor(project.risk);

  if (isActive) return null; // shown in sortable list

  return (
    <div style={{
      background: theme.bg.card,
      border: `1px solid ${isComplete ? theme.accent.green : theme.border.default}`,
      borderRadius: 8, padding: 12, marginBottom: 8,
      opacity: isComplete ? 0.5 : 1,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{project.name}</span>
            <span style={{
              fontSize: 9, padding: '2px 6px', borderRadius: 4,
              background: getCategoryBg(project.category), color: catColor,
              fontFamily: theme.font.mono, textTransform: 'uppercase',
            }}>{project.category}</span>
            <span style={{
              fontSize: 9, padding: '2px 6px', borderRadius: 4,
              background: riskColor + '15', color: riskColor,
              fontFamily: theme.font.mono,
            }}>
              {project.risk} RISK
            </span>
          </div>
          <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 4 }}>
            {project.description}
          </div>
          <div style={{
            fontSize: 10, color: theme.text.muted,
            fontFamily: theme.font.mono, marginTop: 4,
            display: 'flex', gap: 12, flexWrap: 'wrap',
          }}>
            <span>${project.costPerQ}M/Q · {project.timeToComplete}Q</span>
            {project.impact.aiCapability > 0 && <span style={{ color: theme.accent.blue }}>+{project.impact.aiCapability} AI</span>}
            {project.impact.viewerQuality > 0 && <span style={{ color: theme.accent.purple }}>+{project.impact.viewerQuality} Viewer</span>}
            {project.specialImpact === 'ir' && <span style={{ color: theme.accent.green }}>New IR Revenue</span>}
            {project.specialImpact === 'international' && <span style={{ color: theme.accent.amber }}>International Market</span>}
            {project.specialImpact === 'data' && <span style={{ color: theme.accent.blue }}>Data Revenue</span>}
            {project.specialImpact === 'mosaic_saas' && <span style={{ color: theme.accent.red }}>MASSIVE TAM</span>}
          </div>
          {project.prerequisites && !prereqsMet && (
            <div style={{
              fontSize: 10, color: theme.accent.red, marginTop: 4,
              fontFamily: theme.font.mono,
            }}>
              Requires: {project.prerequisites.join(', ')}
            </div>
          )}
        </div>
        <div style={{ marginLeft: 12 }}>
          {isComplete ? (
            <span style={{ fontSize: 11, color: theme.accent.green, fontWeight: 600 }}>COMPLETE</span>
          ) : (
            <ActionButton
              onClick={() => state.startRD(project)}
              disabled={!canAct || state.cash < project.costPerQ * 2 || !prereqsMet}
              variant="primary"
              size="sm"
            >
              Start R&D
            </ActionButton>
          )}
        </div>
      </div>
    </div>
  );
}

export function RDLab() {
  const state = useGameStore();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = state.activeRD.findIndex(r => r.id === active.id);
    const newIndex = state.activeRD.findIndex(r => r.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      state.reorderRD(oldIndex, newIndex);
    }
  }, [state]);

  const tiers = [1, 2, 3, 4] as const;
  const tierLabels = {
    1: 'Core Platform (Must-Do)',
    2: 'AI & Differentiation',
    3: 'Growth / New Revenue',
    4: 'Platform Commercialization (The Big Bet)',
  };

  return (
    <div>
      {/* Active R&D - Sortable */}
      {state.activeRD.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{
            fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
            color: theme.accent.amber, fontFamily: theme.font.mono, marginBottom: 10,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span>Active Projects</span>
            <span style={{ color: theme.text.muted, fontSize: 10 }}>
              (drag to reorder priority)
            </span>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={state.activeRD.map(r => r.id)} strategy={verticalListSortingStrategy}>
              {state.activeRD.map(r => (
                <SortableRDItem key={r.id} project={r} />
              ))}
            </SortableContext>
          </DndContext>

          <div style={{
            fontSize: 10, color: theme.text.muted, fontFamily: theme.font.mono,
            marginTop: 4,
          }}>
            Total R&D burn: ${state.activeRD.reduce((s, r) => s + r.costPerQ, 0)}M/Q
          </div>
        </div>
      )}

      {/* Project Catalog by Tier */}
      {tiers.map(tier => {
        const projects = RD_PROJECTS.filter(p => p.tier === tier);
        const allDone = projects.every(
          p => state.completedRD.find(r => r.id === p.id) || state.activeRD.find(r => r.id === p.id)
        );
        if (allDone) return null;

        return (
          <div key={tier} style={{ marginBottom: 20 }}>
            <div style={{
              fontSize: 12, fontWeight: 600,
              color: tier === 4 ? theme.accent.red : theme.text.secondary,
              marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{
                fontSize: 10, fontFamily: theme.font.mono,
                background: theme.bg.barTrack, padding: '2px 6px',
                borderRadius: 4, color: theme.text.muted,
              }}>
                TIER {tier}
              </span>
              {tierLabels[tier]}
            </div>
            {projects.map(p => (
              <ProjectCard key={p.id} project={p} state={state} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
