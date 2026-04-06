import type { GameState, Financials, LogEntry } from './types';
import { HOSPITAL_TEMPLATES, getRequiredRads } from './data/hospitals';
import { COMPETITORS } from './data/competitors';
import { getRandomEvent } from './data/events';

export function createInitialState(): GameState {
  const hospitals = HOSPITAL_TEMPLATES.map(h => {
    const providers = ['player', ...COMPETITORS.map(c => c.id)];
    const provider = providers[Math.floor(Math.random() * providers.length)];
    return {
      ...h,
      currentProvider: provider,
      satisfaction: h.satisfaction + (Math.random() * 20 - 10),
      contractQuartersLeft: Math.floor(Math.random() * 8) + 4,
      assignedRads: 0,
    };
  });

  // Ensure player starts with at least 3 hospitals
  let playerCount = hospitals.filter(h => h.currentProvider === 'player').length;
  let i = 0;
  while (playerCount < 3 && i < hospitals.length) {
    if (hospitals[i].currentProvider !== 'player') {
      hospitals[i].currentProvider = 'player';
      hospitals[i].satisfaction = 70 + Math.random() * 8;
      playerCount++;
    }
    i++;
  }

  // Auto-assign rads to player hospitals
  const playerHospitals = hospitals.filter(h => h.currentProvider === 'player');
  let radsPool = 2800;
  for (const h of playerHospitals) {
    const needed = getRequiredRads(h);
    h.assignedRads = Math.min(needed, radsPool);
    radsPool -= h.assignedRads;
  }

  return {
    quarter: 1,
    year: 2026,
    cash: 180,
    debt: 2400,
    revenue: 0,
    ebitda: 0,
    ebitdaMargin: 0,
    totalRevenue: 2600,
    radiologists: 2800,
    radiologistMorale: 65,
    aiCapability: 35,
    viewerQuality: 40,
    brandReputation: 60,
    irRevenue: 0,
    intlRevenue: 0,
    dataRevenue: 0,
    mosaicSaasRevenue: 0,
    hospitals,
    competitors: COMPETITORS.map(c => ({ ...c })),
    activeRD: [],
    completedRD: [],
    rdPriority: [],
    log: [{
      q: 0,
      text: 'Welcome to Radiology Partners. You\'re the largest physician-led radiology practice in the US. The board expects growth. Competitors are investing in AI. Hospitals want more for less. Good luck.',
      type: 'info',
    }],
    decisions: [],
    gameOver: false,
    pendingEvent: null,
    quarterActions: 0,
    maxActionsPerQ: 3,
    consecutiveLowEbitda: 0,
    mosaicCommercialized: false,
  };
}

export function calcFinancials(state: GameState): Financials {
  const playerHospitals = state.hospitals.filter(h => h.currentProvider === 'player');
  const revenuePerRead = 28 + (state.aiCapability * 0.05) + (state.viewerQuality * 0.03);
  const totalReads = playerHospitals.reduce((s, h) => s + h.annualVolume / 4, 0);
  const revenue = Math.round(totalReads * revenuePerRead / 1_000_000);
  const rdCost = state.activeRD.reduce((s, r) => s + r.costPerQ, 0);
  const staffCost = Math.round(state.radiologists * 0.12);
  const opex = Math.round(revenue * 0.25);
  const debtService = Math.round(state.debt * 0.018); // ~7% annual / 4
  const irRevenue = state.irRevenue;
  const intlRevenue = state.intlRevenue;
  const totalRev = revenue + Math.round(irRevenue / 4) + Math.round(intlRevenue / 4) + Math.round(state.dataRevenue / 4) + Math.round(state.mosaicSaasRevenue / 4);
  const ebitda = totalRev - staffCost - opex - rdCost;
  const margin = totalRev > 0 ? Math.round((ebitda / totalRev) * 100) : 0;

  return {
    revenue: totalRev,
    ebitda,
    margin,
    rdCost,
    staffCost,
    opex,
    debtService,
    readsM: (totalReads / 1_000_000).toFixed(1),
    revenuePerRead: Math.round(revenuePerRead * 100) / 100,
    irRevenue,
    intlRevenue,
  };
}

export function advanceQuarter(prev: GameState): GameState {
  const s: GameState = {
    ...prev,
    quarter: prev.quarter + 1,
    quarterActions: 0,
    pendingEvent: null,
  };
  s.year = 2026 + Math.floor((s.quarter - 1) / 4);

  // Financials
  const f = calcFinancials(s);
  s.totalRevenue = f.revenue;
  s.revenue = f.revenue;
  s.ebitda = f.ebitda;
  s.ebitdaMargin = f.margin;
  s.cash = Math.round(s.cash + f.ebitda - f.debtService);

  // Track consecutive low EBITDA
  if (f.margin < 5) {
    s.consecutiveLowEbitda = s.consecutiveLowEbitda + 1;
  } else {
    s.consecutiveLowEbitda = 0;
  }

  // R&D progress
  const newLog: LogEntry[] = [];
  s.activeRD = s.activeRD.map(r => ({ ...r, quartersLeft: r.quartersLeft - 1 }));
  const completed = s.activeRD.filter(r => r.quartersLeft <= 0);
  s.activeRD = s.activeRD.filter(r => r.quartersLeft > 0);

  for (const r of completed) {
    // Adoption success modified by morale
    const adoptionMod = s.radiologistMorale > 60 ? 1 : s.radiologistMorale > 40 ? 0.7 : 0.5;
    const aiGain = Math.round((r.impact?.aiCapability || 0) * adoptionMod);
    const viewerGain = Math.round((r.impact?.viewerQuality || 0) * adoptionMod);

    s.aiCapability = Math.min(100, s.aiCapability + aiGain);
    s.viewerQuality = Math.min(100, s.viewerQuality + viewerGain);

    if (r.specialImpact === 'ir') s.irRevenue += 45;
    if (r.specialImpact === 'international') s.intlRevenue += 30;
    if (r.specialImpact === 'data') s.dataRevenue += 15;
    if (r.specialImpact === 'mosaic_saas') {
      s.mosaicSaasRevenue += 80;
      s.mosaicCommercialized = true;
    }

    s.completedRD = [...s.completedRD, r];
    const moraleMod = adoptionMod < 1 ? ' (reduced by low morale)' : '';
    newLog.push({
      q: s.quarter,
      text: `R&D Complete: ${r.name}! +${aiGain} AI, +${viewerGain} Viewer${moraleMod}`,
      type: 'success',
    });
  }

  // Hospital satisfaction drift + contract renewals
  s.hospitals = s.hospitals.map(h => {
    let sat = h.satisfaction;
    if (h.currentProvider === 'player') {
      // Base drift from capabilities
      sat += (s.viewerQuality - 50) * 0.1;
      sat += (s.aiCapability - 50) * 0.05;
      sat += (s.radiologistMorale - 50) * 0.05;

      // Staffing adequacy
      const needed = getRequiredRads(h);
      const staffRatio = h.assignedRads / needed;
      if (staffRatio < 0.8) sat -= 5;
      else if (staffRatio < 0.95) sat -= 2;
      else if (staffRatio > 1.05) sat += 1;

      // IR dependency bonus
      if (h.irDependency && s.irRevenue > 0) sat += 2;

      // Random noise
      sat += Math.random() * 6 - 3;
    } else {
      sat += Math.random() * 8 - 4;
    }

    let cql = h.contractQuartersLeft - 1;
    if (cql <= 0) {
      if (h.currentProvider === 'player') {
        if (sat < 45) {
          const newProvider = COMPETITORS[Math.floor(Math.random() * COMPETITORS.length)].id;
          newLog.push({
            q: s.quarter,
            text: `Lost contract with ${h.name}! Satisfaction was ${Math.round(sat)}/100.`,
            type: 'danger',
          });
          return {
            ...h,
            currentProvider: newProvider,
            satisfaction: 65,
            contractQuartersLeft: Math.floor(Math.random() * 6) + 6,
            assignedRads: 0,
          };
        } else if (sat < 70) {
          // Competitive bid — uncertain
          const keep = Math.random() * 100 < sat;
          if (!keep) {
            const newProvider = COMPETITORS[Math.floor(Math.random() * COMPETITORS.length)].id;
            newLog.push({
              q: s.quarter,
              text: `Lost competitive bid for ${h.name} renewal. Satisfaction: ${Math.round(sat)}/100.`,
              type: 'danger',
            });
            return {
              ...h,
              currentProvider: newProvider,
              satisfaction: 65,
              contractQuartersLeft: Math.floor(Math.random() * 6) + 6,
              assignedRads: 0,
            };
          }
        }
        newLog.push({ q: s.quarter, text: `Contract renewed with ${h.name}.`, type: 'success' });
      }
      cql = Math.floor(Math.random() * 6) + 6;
    }

    return { ...h, satisfaction: Math.max(10, Math.min(100, sat)), contractQuartersLeft: cql };
  });

  // Competitor evolution
  s.competitors = s.competitors.map(c => ({
    ...c,
    revenue: Math.round(c.revenue * (1 + c.growthRate / 4)),
    aiCapability: Math.min(100, c.aiCapability + Math.random() * 3),
    viewerQuality: Math.min(100, c.viewerQuality + Math.random() * 2),
    relationships: Math.min(100, c.relationships + Math.random() * 2 - 0.5),
  }));

  // Morale drift
  const moraleChange =
    (Math.random() * 6 - 3) +
    (s.viewerQuality > 60 ? 1 : -1) +
    (s.aiCapability > 50 ? 0.5 : 0) +
    (s.radiologists > 0 ? 0 : -5);
  s.radiologistMorale = Math.max(20, Math.min(100, s.radiologistMorale + moraleChange));

  // Natural turnover
  const turnoverRate = s.radiologistMorale > 70 ? 0.015 : s.radiologistMorale > 50 ? 0.02 : 0.035;
  const lost = Math.round(s.radiologists * turnoverRate);
  if (lost > 0) {
    s.radiologists -= lost;
  }

  // Random event (60% chance)
  if (Math.random() > 0.4) {
    const evt = getRandomEvent(s);
    if (evt) {
      s.pendingEvent = { ...evt, quarter: s.quarter };
      newLog.push({ q: s.quarter, text: evt.text, type: evt.type === 'opportunity' ? 'info' : 'warning' });
    }
  }

  // Game over checks
  if (s.cash < -200) {
    s.gameOver = true;
    s.gameOverReason = 'bankruptcy';
    newLog.push({ q: s.quarter, text: 'BANKRUPTCY. Cash dropped below -$200M. The board has replaced you.', type: 'danger' });
  }
  if (s.consecutiveLowEbitda >= 4) {
    s.gameOver = true;
    s.gameOverReason = 'board_removal';
    newLog.push({ q: s.quarter, text: 'BOARD REMOVAL. EBITDA margin below 5% for 4 consecutive quarters.', type: 'danger' });
  }
  const playerHospitalCount = s.hospitals.filter(h => h.currentProvider === 'player').length;
  if (playerHospitalCount < 3) {
    s.gameOver = true;
    s.gameOverReason = 'hospital_attrition';
    newLog.push({ q: s.quarter, text: 'CATASTROPHIC ATTRITION. Fewer than 3 hospital contracts remain.', type: 'danger' });
  }
  if (s.quarter > 40) {
    s.gameOver = true;
    s.gameOverReason = 'completed';
    newLog.push({ q: s.quarter, text: '10-year mark reached. Time for the scorecard.', type: 'success' });
  }

  s.log = [...prev.log, ...newLog];
  return s;
}

export function calcEnterpriseValue(state: GameState): {
  value: number;
  multiple: number;
  multipliers: { label: string; value: number }[];
  rating: string;
  ratingDescription: string;
} {
  const f = calcFinancials(state);

  // Base multiple
  let multiple = 10;
  if (state.mosaicCommercialized) multiple += 4;
  if (state.intlRevenue > 100) multiple += 2.5;
  if (state.irRevenue > 100) multiple += 1.5;
  if (f.margin < 10) multiple -= 2.5;

  const multipliers: { label: string; value: number }[] = [];

  if (state.aiCapability > 80) multipliers.push({ label: 'AI Leader', value: 1.2 });
  const playerHospitals = state.hospitals.filter(h => h.currentProvider === 'player').length;
  if (playerHospitals > 8) multipliers.push({ label: 'Hospital Network', value: 1.15 });
  if (state.completedRD.length > 8) multipliers.push({ label: 'R&D Machine', value: 1.1 });
  if (state.radiologistMorale > 75) multipliers.push({ label: 'Happy Rads', value: 1.1 });
  if (state.debt < 500) multipliers.push({ label: 'Debt Free', value: 1.1 });
  if (state.dataRevenue > 0) multipliers.push({ label: 'Data Platform', value: 1.05 });

  const totalMultiplier = multipliers.reduce((acc, m) => acc * m.value, 1);
  const value = Math.round(f.revenue * multiple * totalMultiplier / 100) / 10;

  let rating = 'F';
  let ratingDescription = 'Bankruptcy or Board removal';
  if (state.gameOverReason === 'completed') {
    if (value > 15) { rating = 'S'; ratingDescription = 'You built the AWS of radiology'; }
    else if (value > 10) { rating = 'A'; ratingDescription = 'Dominant platform + services company'; }
    else if (value > 6) { rating = 'B'; ratingDescription = 'Strong but didn\'t crack the platform play'; }
    else if (value > 3) { rating = 'C'; ratingDescription = 'Survived but didn\'t transform'; }
    else { rating = 'D'; ratingDescription = 'PE took a haircut'; }
  }

  return { value, multiple, multipliers, rating, ratingDescription };
}
