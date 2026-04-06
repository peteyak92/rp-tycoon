import { create } from 'zustand';
import type { GameState, RDProject, ActiveRD } from '../game/types';
import { createInitialState, advanceQuarter as advanceQ, calcFinancials } from '../game/engine';
import { getRequiredRads } from '../game/data/hospitals';

interface GameStore extends GameState {
  // Derived
  financials: ReturnType<typeof calcFinancials>;

  // Actions
  newGame: () => void;
  endQuarter: () => void;
  startRD: (project: RDProject) => boolean;
  investMorale: () => boolean;
  hireRads: () => boolean;
  bidHospital: (hospitalId: string) => boolean;
  payDebt: () => boolean;
  assignRads: (hospitalId: string, count: number) => void;
  reorderRD: (fromIndex: number, toIndex: number) => void;
  resolveEvent: (choiceIndex: number) => void;
  dismissEvent: () => void;
}

function canAct(state: GameState): boolean {
  return state.quarterActions < state.maxActionsPerQ && !state.gameOver;
}

export const useGameStore = create<GameStore>((set, get) => {
  const initial = createInitialState();
  return {
    ...initial,
    financials: calcFinancials(initial),

    newGame: () => {
      const s = createInitialState();
      set({ ...s, financials: calcFinancials(s) });
    },

    endQuarter: () => {
      const state = get();
      if (state.gameOver) return;
      const next = advanceQ(state);
      set({ ...next, financials: calcFinancials(next) });
    },

    startRD: (project: RDProject) => {
      const state = get();
      if (!canAct(state)) return false;
      if (state.activeRD.find(r => r.id === project.id)) return false;
      if (state.completedRD.find(r => r.id === project.id)) return false;
      if (state.cash < project.costPerQ * 2) return false;

      // Check prerequisites
      if (project.prerequisites) {
        const met = project.prerequisites.every(
          pid => state.completedRD.find(r => r.id === pid) || state.activeRD.find(r => r.id === pid)
        );
        if (!met) return false;
      }

      const activeRD: ActiveRD[] = [
        ...state.activeRD,
        { ...project, quartersLeft: project.timeToComplete, priority: state.activeRD.length },
      ];
      const log = [...state.log, {
        q: state.quarter,
        text: `Started R&D: ${project.name} ($${project.costPerQ}M/Q for ${project.timeToComplete}Q)`,
        type: 'info' as const,
      }];

      set({ activeRD, quarterActions: state.quarterActions + 1, log });
      set({ financials: calcFinancials(get()) });
      return true;
    },

    investMorale: () => {
      const state = get();
      if (!canAct(state) || state.cash < 15) return false;
      const log = [...state.log, {
        q: state.quarter,
        text: 'Invested $15M in radiologist retention & comp.',
        type: 'info' as const,
      }];
      set({
        cash: state.cash - 15,
        radiologistMorale: Math.min(100, state.radiologistMorale + 12),
        quarterActions: state.quarterActions + 1,
        log,
      });
      set({ financials: calcFinancials(get()) });
      return true;
    },

    hireRads: () => {
      const state = get();
      if (!canAct(state) || state.cash < 20) return false;
      const log = [...state.log, {
        q: state.quarter,
        text: 'Recruited 100 radiologists ($20M signing/onboarding).',
        type: 'info' as const,
      }];
      set({
        cash: state.cash - 20,
        radiologists: state.radiologists + 100,
        quarterActions: state.quarterActions + 1,
        log,
      });
      set({ financials: calcFinancials(get()) });
      return true;
    },

    bidHospital: (hospitalId: string) => {
      const state = get();
      if (!canAct(state) || state.cash < 25) return false;
      const h = state.hospitals.find(x => x.id === hospitalId);
      if (!h || h.currentProvider === 'player') return false;

      const playerScore =
        state.aiCapability * h.techWeight +
        state.viewerQuality * h.qualityWeight +
        60 * h.priceWeight +
        state.brandReputation * 0.1;
      const incumbentScore = 50 + h.loyaltyInertia * 0.3 + Math.random() * 20;
      const won = playerScore > incumbentScore;

      if (won) {
        const needed = getRequiredRads(h);
        set({
          cash: state.cash - 25,
          quarterActions: state.quarterActions + 1,
          hospitals: state.hospitals.map(x =>
            x.id === hospitalId
              ? { ...x, currentProvider: 'player', satisfaction: 70, contractQuartersLeft: 8, assignedRads: Math.min(needed, Math.max(0, state.radiologists - state.hospitals.filter(hh => hh.currentProvider === 'player').reduce((s, hh) => s + hh.assignedRads, 0))) }
              : x
          ),
          log: [...state.log, {
            q: state.quarter,
            text: `Won contract with ${h.name}! (${(h.annualVolume / 1_000_000).toFixed(1)}M annual reads)`,
            type: 'success' as const,
          }],
        });
      } else {
        set({
          cash: state.cash - 10,
          quarterActions: state.quarterActions + 1,
          log: [...state.log, {
            q: state.quarter,
            text: `Lost bid for ${h.name}. Spent $10M on pursuit costs.`,
            type: 'warning' as const,
          }],
        });
      }
      set({ financials: calcFinancials(get()) });
      return won;
    },

    payDebt: () => {
      const state = get();
      if (!canAct(state)) return false;
      const payment = Math.min(100, Math.max(0, state.cash - 20));
      if (payment <= 0) return false;
      set({
        cash: state.cash - payment,
        debt: state.debt - payment,
        quarterActions: state.quarterActions + 1,
        log: [...state.log, {
          q: state.quarter,
          text: `Paid down $${payment}M in debt.`,
          type: 'info' as const,
        }],
      });
      set({ financials: calcFinancials(get()) });
      return true;
    },

    assignRads: (hospitalId: string, count: number) => {
      const state = get();
      const totalAssigned = state.hospitals
        .filter(h => h.currentProvider === 'player' && h.id !== hospitalId)
        .reduce((s, h) => s + h.assignedRads, 0);
      const available = state.radiologists - totalAssigned;
      const clamped = Math.max(0, Math.min(count, available));

      set({
        hospitals: state.hospitals.map(h =>
          h.id === hospitalId ? { ...h, assignedRads: clamped } : h
        ),
      });
    },

    reorderRD: (fromIndex: number, toIndex: number) => {
      const state = get();
      const items = [...state.activeRD];
      const [moved] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, moved);
      set({ activeRD: items.map((r, i) => ({ ...r, priority: i })) });
    },

    resolveEvent: (choiceIndex: number) => {
      const state = get();
      if (!state.pendingEvent?.choices) return;
      const choice = state.pendingEvent.choices[choiceIndex];
      if (!choice) return;

      const effects = choice.effect(state);
      const log = [...state.log, {
        q: state.quarter,
        text: `Decision: ${choice.label} — ${choice.effectDescription}`,
        type: 'info' as const,
      }];

      set({
        ...effects,
        pendingEvent: null,
        decisions: [...state.decisions, `${state.pendingEvent.id}:${choiceIndex}`],
        log,
      } as Partial<GameStore>);
      set({ financials: calcFinancials(get()) });
    },

    dismissEvent: () => {
      set({ pendingEvent: null });
    },
  };
});
