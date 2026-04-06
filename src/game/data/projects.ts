import type { RDProject } from '../types';

export const RD_PROJECTS: RDProject[] = [
  // Tier 1: Core Platform
  {
    id: 'mosaic_reporting',
    name: 'Mosaic Reporting',
    category: 'Platform',
    costPerQ: 6,
    timeToComplete: 4,
    impact: { viewerQuality: 5, aiCapability: 10 },
    description: 'Structured reporting engine — foundation for AI drafting',
    risk: 'Low',
    tier: 1,
  },
  {
    id: 'mosaic_viewer',
    name: 'Mosaic Viewer',
    category: 'Platform',
    costPerQ: 8,
    timeToComplete: 6,
    impact: { viewerQuality: 25, aiCapability: 5 },
    description: 'Unified diagnostic viewer replacing legacy systems',
    prerequisites: ['mosaic_archive'],
    risk: 'High',
    tier: 1,
  },
  {
    id: 'mosaic_worklist',
    name: 'Mosaic Worklist',
    category: 'Platform',
    costPerQ: 7,
    timeToComplete: 5,
    impact: { viewerQuality: 10, aiCapability: 10 },
    description: 'Intelligent worklist — where radiologists revolt or rejoice',
    risk: 'High',
    tier: 1,
  },
  {
    id: 'mosaic_archive',
    name: 'Mosaic Archive (VNA)',
    category: 'Platform',
    costPerQ: 5,
    timeToComplete: 4,
    impact: { viewerQuality: 5, aiCapability: 0 },
    description: 'Vendor-neutral archive — infrastructure backbone',
    risk: 'Low',
    tier: 1,
  },
  // Tier 2: AI & Differentiation
  {
    id: 'ai_draft',
    name: 'AI Drafting Engine',
    category: 'AI',
    costPerQ: 12,
    timeToComplete: 8,
    impact: { aiCapability: 20, viewerQuality: 5 },
    description: 'Auto-draft radiology reports — accuracy must clear regulatory bar',
    prerequisites: ['mosaic_reporting'],
    risk: 'Medium',
    tier: 2,
  },
  {
    id: 'worklist_ai',
    name: 'Smart Worklist (AI Routing)',
    category: 'AI',
    costPerQ: 5,
    timeToComplete: 4,
    impact: { aiCapability: 10, viewerQuality: 10 },
    description: 'AI-prioritized case routing and subspecialty matching',
    risk: 'Low',
    tier: 2,
  },
  {
    id: 'clinical_ai',
    name: 'Clinical AI (Cognita)',
    category: 'AI',
    costPerQ: 10,
    timeToComplete: 6,
    impact: { aiCapability: 15, viewerQuality: 0 },
    description: 'Diagnostic AI assistance — integrated into viewer workflow',
    prerequisites: ['mosaic_viewer'],
    risk: 'Medium',
    tier: 2,
  },
  {
    id: 'followup_tracking',
    name: 'Follow-Up Tracking',
    category: 'AI',
    costPerQ: 4,
    timeToComplete: 3,
    impact: { aiCapability: 5, viewerQuality: 0 },
    description: 'Automated follow-up recommendations — brand reputation boost',
    risk: 'Low',
    tier: 2,
  },
  // Tier 3: Growth / New Revenue
  {
    id: 'ir_expansion',
    name: 'IR Service Line',
    category: 'Clinical',
    costPerQ: 15,
    timeToComplete: 5,
    impact: { viewerQuality: 0, aiCapability: 0 },
    specialImpact: 'ir',
    description: 'Interventional radiology clinics — the moat that survives AI',
    risk: 'High',
    tier: 3,
  },
  {
    id: 'intl_expansion',
    name: 'International (ANZ/UK)',
    category: 'Expansion',
    costPerQ: 10,
    timeToComplete: 6,
    impact: { viewerQuality: 0, aiCapability: 0 },
    specialImpact: 'international',
    description: 'Mosaic licensure in Australia, NZ, UK markets',
    risk: 'Medium',
    tier: 3,
  },
  {
    id: 'data_platform',
    name: 'Data Partnerships',
    category: 'Platform',
    costPerQ: 6,
    timeToComplete: 4,
    impact: { aiCapability: 15, viewerQuality: 0 },
    specialImpact: 'data',
    description: 'Structured data products from reading volume — HIPAA/BAA risk',
    risk: 'Low',
    tier: 3,
  },
  // Tier 4: The Big Bet
  {
    id: 'mosaic_saas',
    name: 'Mosaic External SaaS',
    category: 'Commercialization',
    costPerQ: 20,
    timeToComplete: 10,
    impact: { viewerQuality: 0, aiCapability: 0 },
    specialImpact: 'mosaic_saas',
    description: 'Sell Mosaic to other practices — massive TAM but erodes your moat',
    prerequisites: ['mosaic_viewer', 'mosaic_worklist', 'mosaic_reporting'],
    risk: 'Very High',
    tier: 4,
  },
];

export function getProjectById(id: string): RDProject | undefined {
  return RD_PROJECTS.find(p => p.id === id);
}

export function getCategoryColor(category: RDProject['category']): string {
  switch (category) {
    case 'AI': return '#58A6FF';
    case 'Platform': return '#BC8CFF';
    case 'Clinical': return '#3FB950';
    case 'Expansion': return '#D29922';
    case 'Commercialization': return '#F85149';
  }
}

export function getCategoryBg(category: RDProject['category']): string {
  switch (category) {
    case 'AI': return '#1a3a5c';
    case 'Platform': return '#2d1a4e';
    case 'Clinical': return '#1a3d2e';
    case 'Expansion': return '#3d2e1a';
    case 'Commercialization': return '#3d1a1a';
  }
}

export function getRiskColor(risk: RDProject['risk']): string {
  switch (risk) {
    case 'Low': return '#3FB950';
    case 'Medium': return '#D29922';
    case 'High': return '#F85149';
    case 'Very High': return '#FF4040';
  }
}
