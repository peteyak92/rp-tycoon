import { useState } from 'react';
import { theme } from './styles/theme';
import { useGameStore } from './hooks/useGameStore';
import { Dashboard } from './components/Dashboard';
import { HospitalMap } from './components/HospitalMap';
import { RDLab } from './components/RDLab';
import { CompeteView } from './components/CompeteView';
import { EventLog } from './components/EventLog';
import { EventModal } from './components/EventModal';
import { Scorecard } from './components/Scorecard';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'hospitals', label: 'Hospitals', icon: '🏥' },
  { id: 'rd', label: 'R&D', icon: '🔬' },
  { id: 'compete', label: 'Compete', icon: '⚔️' },
  { id: 'log', label: 'Log', icon: '📋' },
] as const;

type TabId = typeof tabs[number]['id'];

export default function App() {
  const [tab, setTab] = useState<TabId>('dashboard');
  const state = useGameStore();
  const endQuarter = useGameStore(s => s.endQuarter);

  const qNum = ((state.quarter - 1) % 4) + 1;
  const displayYear = 2026 + Math.floor((state.quarter - 1) / 4);
  const qLabel = `Q${qNum} ${displayYear}`;
  const actionsLeft = state.maxActionsPerQ - state.quarterActions;

  return (
    <div style={{
      background: theme.bg.main, color: theme.text.primary,
      minHeight: '100vh', fontFamily: theme.font.sans,
      fontSize: 13, margin: 0, padding: 0,
      WebkitFontSmoothing: 'antialiased',
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${theme.bg.main} 0%, ${theme.bg.card} 100%)`,
        borderBottom: `1px solid ${theme.border.default}`,
        padding: '12px 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.5 }}>
            <span style={{ color: theme.accent.blue }}>RP</span> Tycoon
          </div>
          <div style={{
            fontSize: 10, color: theme.text.muted,
            fontFamily: theme.font.mono, marginTop: 2,
          }}>
            Radiology Practice Simulator
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: theme.accent.amber }}>{qLabel}</div>
            <div style={{
              fontSize: 10, fontFamily: theme.font.mono,
              color: actionsLeft > 0 ? theme.text.muted : theme.accent.red,
            }}>
              {actionsLeft > 0 ? `${actionsLeft} actions left` : 'No actions left'}
            </div>
          </div>
          <button
            onClick={endQuarter}
            disabled={state.gameOver}
            style={{
              background: state.gameOver
                ? theme.bg.card
                : actionsLeft === 0
                  ? theme.accent.green
                  : theme.accent.blue,
              color: state.gameOver ? theme.text.muted : '#fff',
              border: 'none', borderRadius: 8,
              padding: '10px 18px', fontWeight: 600,
              cursor: state.gameOver ? 'default' : 'pointer',
              fontSize: 12, fontFamily: theme.font.sans,
              transition: 'all 0.2s',
              boxShadow: state.gameOver ? 'none' : '0 2px 8px rgba(0,0,0,0.3)',
            }}
          >
            {state.gameOver ? 'Game Over' : 'End Quarter →'}
          </button>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex', gap: 0,
        borderBottom: `1px solid ${theme.border.default}`,
        background: theme.bg.card,
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        position: 'sticky', top: 56, zIndex: 99,
      }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: 'none', border: 'none',
              borderBottom: `2px solid ${tab === t.id ? theme.accent.blue : 'transparent'}`,
              color: tab === t.id ? theme.text.primary : theme.text.secondary,
              padding: '10px 14px', fontSize: 12, fontWeight: 500,
              cursor: 'pointer', fontFamily: theme.font.sans,
              transition: 'all 0.2s', whiteSpace: 'nowrap',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <span style={{ fontSize: 14 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{
        padding: 16, maxWidth: 900, margin: '0 auto',
        paddingBottom: 100,
      }}>
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'hospitals' && <HospitalMap />}
        {tab === 'rd' && <RDLab />}
        {tab === 'compete' && <CompeteView />}
        {tab === 'log' && <EventLog />}
      </div>

      {/* Modals */}
      <EventModal />
      <Scorecard />
    </div>
  );
}
