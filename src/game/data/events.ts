import type { GameEvent, GameState } from '../types';

export const GAME_EVENTS: GameEvent[] = [
  // Market events
  {
    id: 'cms_cuts',
    text: 'CMS announced new reimbursement cuts for diagnostic imaging.',
    type: 'threat',
    choices: [
      {
        label: 'Absorb the hit',
        description: 'Take the margin compression and move on.',
        effectDescription: 'Revenue per read drops. EBITDA takes a hit this quarter.',
        effect: (s) => ({ cash: s.cash - 30, brandReputation: Math.min(100, s.brandReputation + 3) }),
      },
      {
        label: 'Pass costs to hospitals',
        description: 'Renegotiate rates with hospital partners.',
        effectDescription: 'Cash preserved but hospital satisfaction drops.',
        effect: (s) => ({
          hospitals: s.hospitals.map(h =>
            h.currentProvider === 'player' ? { ...h, satisfaction: h.satisfaction - 8 } : h
          ),
        }),
      },
    ],
  },
  {
    id: 'ai_startup_offer',
    text: 'A disruptive AI company offers an exclusive licensing deal.',
    type: 'decision',
    choices: [
      {
        label: 'Sign the deal',
        description: 'Exclusive AI access — lock out competitors for 2 years.',
        effectDescription: '+12 AI Capability, -$40M cash.',
        effect: (s) => ({ aiCapability: Math.min(100, s.aiCapability + 12), cash: s.cash - 40 }),
      },
      {
        label: 'Pass — avoid lock-in',
        description: 'Stay independent. Build your own.',
        effectDescription: 'No cost, no gain. Competitors may sign instead.',
        effect: () => ({}),
      },
      {
        label: 'Counter-offer: acquire them',
        description: 'Buy the whole company for $120M.',
        effectDescription: '+18 AI, -$120M cash. High integration risk.',
        effect: (s) => ({
          aiCapability: Math.min(100, s.aiCapability + 18),
          cash: s.cash - 120,
          radiologistMorale: s.radiologistMorale - 3,
        }),
      },
    ],
  },
  {
    id: 'competitor_acquires_ai',
    text: 'RadNet just acquired an AI startup. Market pressure intensifies.',
    type: 'threat',
    choices: [
      {
        label: 'Accelerate your own AI R&D',
        description: 'Double down on in-house AI development.',
        effectDescription: '-$25M cash, +5 AI Capability.',
        effect: (s) => ({ cash: s.cash - 25, aiCapability: Math.min(100, s.aiCapability + 5) }),
      },
      {
        label: 'Stay the course',
        description: 'Trust your platform roadmap.',
        effectDescription: 'No cost. RadNet pulls further ahead on AI.',
        effect: () => ({}),
      },
    ],
  },
  {
    id: 'burnout_crisis',
    text: 'Radiologist burnout hits all-time highs. Retention costs spike.',
    type: 'threat',
    choices: [
      {
        label: 'Emergency retention package',
        description: 'Immediate comp bumps and workload relief.',
        effectDescription: '-$30M cash, +15 Morale.',
        effect: (s) => ({ cash: s.cash - 30, radiologistMorale: Math.min(100, s.radiologistMorale + 15) }),
      },
      {
        label: 'Wellness program',
        description: 'Slower, cheaper — therapy, scheduling flexibility.',
        effectDescription: '-$10M cash, +6 Morale.',
        effect: (s) => ({ cash: s.cash - 10, radiologistMorale: Math.min(100, s.radiologistMorale + 6) }),
      },
      {
        label: 'Tough it out',
        description: 'Hope it blows over. Risky.',
        effectDescription: 'Morale drops further. Turnover risk.',
        effect: (s) => ({
          radiologistMorale: Math.max(20, s.radiologistMorale - 10),
          radiologists: s.radiologists - 80,
        }),
      },
    ],
  },
  {
    id: 'hospital_coinvest',
    text: 'A hospital partner wants to co-invest in your tech platform.',
    type: 'opportunity',
    choices: [
      {
        label: 'Accept the investment',
        description: '$50M cash infusion + deepens relationship.',
        effectDescription: '+$50M cash, +10 satisfaction at that hospital. Shared IP.',
        effect: (s) => ({
          cash: s.cash + 50,
          hospitals: s.hospitals.map((h, i) =>
            i === 0 && h.currentProvider === 'player' ? { ...h, satisfaction: Math.min(100, h.satisfaction + 10) } : h
          ),
        }),
      },
      {
        label: 'Decline — maintain control',
        description: 'Keep full IP ownership. Hospital disappointed.',
        effectDescription: 'No cash. -3 satisfaction with that hospital.',
        effect: (s) => ({
          hospitals: s.hospitals.map((h, i) =>
            i === 0 && h.currentProvider === 'player' ? { ...h, satisfaction: h.satisfaction - 3 } : h
          ),
        }),
      },
    ],
  },
  {
    id: 'pe_pressure',
    text: 'Board demands faster path to EBITDA growth. Cut R&D or push back?',
    type: 'decision',
    choices: [
      {
        label: 'Comply — cut R&D budget',
        description: 'Cancel one active R&D project to hit targets.',
        effectDescription: 'Board happy. Lose progress on oldest R&D project.',
        effect: (s) => ({
          activeRD: s.activeRD.length > 0 ? s.activeRD.slice(1) : s.activeRD,
          brandReputation: Math.min(100, s.brandReputation + 5),
        }),
      },
      {
        label: 'Push back — defend the roadmap',
        description: 'Make the case for long-term platform investment.',
        effectDescription: 'Board confidence drops. R&D stays intact.',
        effect: (s) => ({ brandReputation: Math.max(0, s.brandReputation - 8) }),
      },
    ],
  },
  {
    id: 'data_breach_competitor',
    text: 'Data breach at a competitor. Hospitals re-evaluating vendor security.',
    type: 'opportunity',
    choices: [
      {
        label: 'Launch security marketing blitz',
        description: 'Highlight your security posture to prospects.',
        effectDescription: '-$10M, +8 Brand Reputation, +5 satisfaction across hospitals.',
        effect: (s) => ({
          cash: s.cash - 10,
          brandReputation: Math.min(100, s.brandReputation + 8),
          hospitals: s.hospitals.map(h =>
            h.currentProvider === 'player' ? { ...h, satisfaction: Math.min(100, h.satisfaction + 5) } : h
          ),
        }),
      },
      {
        label: 'Stay quiet — don\'t pile on',
        description: 'Take the high road.',
        effectDescription: 'No direct benefit, but no PR risk either.',
        effect: () => ({}),
      },
    ],
  },
  {
    id: 'teleradiology_regulation',
    text: 'New state legislation restricts teleradiology staffing models.',
    type: 'decision',
    choices: [
      {
        label: 'Lobby against it',
        description: 'Spend money fighting the regulation.',
        effectDescription: '-$15M. 60% chance the regulation fails.',
        effect: (s) => ({
          cash: s.cash - 15,
          brandReputation: s.brandReputation + (Math.random() > 0.4 ? 5 : -5),
        }),
      },
      {
        label: 'Comply and adapt',
        description: 'Restructure affected operations.',
        effectDescription: '-$8M, but NightScope gets hit harder.',
        effect: (s) => ({ cash: s.cash - 8 }),
      },
    ],
  },
  {
    id: 'intl_fast_track',
    text: 'International market opens regulatory fast-track for US radiology tech.',
    type: 'opportunity',
    condition: (s) => !s.completedRD.find(r => r.id === 'intl_expansion'),
    choices: [
      {
        label: 'Fast-track international expansion',
        description: 'Jump on the window — reduced timeline for intl R&D.',
        effectDescription: '-$20M. If intl R&D is active, shave 2 quarters off.',
        effect: (s) => ({
          cash: s.cash - 20,
          activeRD: s.activeRD.map(r =>
            r.id === 'intl_expansion' ? { ...r, quartersLeft: Math.max(1, r.quartersLeft - 2) } : r
          ),
        }),
      },
      {
        label: 'Note it for later',
        description: 'Not ready to go international yet.',
        effectDescription: 'No action.',
        effect: () => ({}),
      },
    ],
  },
  {
    id: 'mednax_poach',
    text: 'MedNax is aggressively recruiting your top neuroradiologists.',
    type: 'threat',
    choices: [
      {
        label: 'Retention counter-offers',
        description: 'Match or exceed competing offers.',
        effectDescription: '-$20M cash. Retain your neuro team.',
        effect: (s) => ({ cash: s.cash - 20 }),
      },
      {
        label: 'Let them go',
        description: 'Painful but saves money.',
        effectDescription: 'Lose 40 specialists. Morale drops.',
        effect: (s) => ({
          radiologists: s.radiologists - 40,
          radiologistMorale: Math.max(20, s.radiologistMorale - 8),
        }),
      },
    ],
  },
  {
    id: 'nightscope_undercut',
    text: 'NightScope is undercutting your pricing at two medium hospitals.',
    type: 'threat',
    choices: [
      {
        label: 'Match pricing',
        description: 'Drop your rates to compete.',
        effectDescription: '-$15M revenue impact. Satisfaction preserved.',
        effect: (s) => ({ cash: s.cash - 15 }),
      },
      {
        label: 'Compete on quality instead',
        description: 'Invest in service differentiation.',
        effectDescription: '-$10M. +5 Viewer Quality.',
        effect: (s) => ({ cash: s.cash - 10, viewerQuality: Math.min(100, s.viewerQuality + 5) }),
      },
      {
        label: 'Do nothing',
        description: 'Hope the hospitals value your relationship.',
        effectDescription: 'Satisfaction drops at medium hospitals.',
        effect: (s) => ({
          hospitals: s.hospitals.map(h =>
            h.currentProvider === 'player' && (h.size === 'medium' || h.size === 'small')
              ? { ...h, satisfaction: h.satisfaction - 6 }
              : h
          ),
        }),
      },
    ],
  },
  {
    id: 'vendor_blowup',
    text: 'A key vendor is withholding critical IP during a payment dispute. Production at risk.',
    type: 'threat',
    choices: [
      {
        label: 'Pay what they want',
        description: 'Settle the dispute. Expensive but fast.',
        effectDescription: '-$35M cash. Crisis averted.',
        effect: (s) => ({ cash: s.cash - 35 }),
      },
      {
        label: 'Build a replacement in-house',
        description: 'Start emergency internal development.',
        effectDescription: '-$20M, -5 Viewer Quality for 2 quarters while rebuilding.',
        effect: (s) => ({ cash: s.cash - 20, viewerQuality: Math.max(0, s.viewerQuality - 5) }),
      },
      {
        label: 'Acquire the vendor',
        description: 'Buy them out entirely.',
        effectDescription: '-$80M. Full control, but brutal integration.',
        effect: (s) => ({
          cash: s.cash - 80,
          viewerQuality: Math.min(100, s.viewerQuality + 8),
          radiologistMorale: s.radiologistMorale - 5,
        }),
      },
    ],
  },
  {
    id: 'clinical_incident',
    text: 'A missed critical finding at one of your hospitals. Patient harmed.',
    type: 'threat',
    choices: [
      {
        label: 'Full transparency + QI investment',
        description: 'Disclose, invest in quality improvement.',
        effectDescription: '-$15M. Brand drops short-term but recovers. Hospital respects honesty.',
        effect: (s) => ({
          cash: s.cash - 15,
          brandReputation: Math.max(0, s.brandReputation - 5),
        }),
      },
      {
        label: 'Minimize and settle quietly',
        description: 'Handle it behind closed doors.',
        effectDescription: '-$25M settlement. If it leaks, brand takes a bigger hit.',
        effect: (s) => ({
          cash: s.cash - 25,
          brandReputation: Math.random() > 0.5 ? s.brandReputation : Math.max(0, s.brandReputation - 15),
        }),
      },
    ],
  },
  {
    id: 'hospital_ma_wave',
    text: 'Hospital M&A wave: two of your contracted systems are merging.',
    type: 'decision',
    choices: [
      {
        label: 'Negotiate consolidated contract',
        description: 'Offer a volume discount for the combined system.',
        effectDescription: 'Secure both with higher loyalty. -$10M concession.',
        effect: (s) => ({
          cash: s.cash - 10,
          hospitals: s.hospitals.map(h =>
            h.currentProvider === 'player' ? { ...h, satisfaction: Math.min(100, h.satisfaction + 5), loyaltyInertia: h.loyaltyInertia + 10 } : h
          ),
        }),
      },
      {
        label: 'Let it play out',
        description: 'Wait and see what the merged system wants.',
        effectDescription: 'Risk losing one contract in the consolidation.',
        effect: () => ({}),
      },
    ],
  },
];

export function getRandomEvent(state: GameState): GameEvent | null {
  const eligible = GAME_EVENTS.filter(e => !e.condition || e.condition(state));
  if (eligible.length === 0) return null;
  return eligible[Math.floor(Math.random() * eligible.length)];
}
