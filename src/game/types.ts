export interface Hospital {
  id: string;
  name: string;
  size: 'mega' | 'large' | 'medium' | 'small';
  annualVolume: number;
  currentProvider: string | null;
  satisfaction: number;
  loyaltyInertia: number;
  priceWeight: number;
  qualityWeight: number;
  techWeight: number;
  contractQuartersLeft: number;
  irDependency: boolean;
  assignedRads: number;
}

export interface Competitor {
  id: string;
  name: string;
  focus: string;
  revenue: number;
  marketShare: number;
  aiCapability: number;
  viewerQuality: number;
  relationships: number;
  growthRate: number;
  color: string;
}

export interface RDProject {
  id: string;
  name: string;
  category: 'Platform' | 'AI' | 'Clinical' | 'Expansion' | 'Commercialization';
  costPerQ: number;
  timeToComplete: number;
  impact: { viewerQuality: number; aiCapability: number };
  specialImpact?: 'ir' | 'international' | 'data' | 'mosaic_saas';
  description: string;
  prerequisites?: string[];
  risk: 'Low' | 'Medium' | 'High' | 'Very High';
  tier: 1 | 2 | 3 | 4;
}

export interface ActiveRD extends RDProject {
  quartersLeft: number;
  priority: number;
}

export interface GameEvent {
  id: string;
  text: string;
  type: 'opportunity' | 'threat' | 'decision';
  choices?: EventChoice[];
  condition?: (state: GameState) => boolean;
}

export interface EventChoice {
  label: string;
  description: string;
  effect: (state: GameState) => Partial<GameState>;
  effectDescription: string;
}

export interface PendingEvent extends GameEvent {
  quarter: number;
}

export interface LogEntry {
  q: number;
  text: string;
  type?: 'info' | 'success' | 'warning' | 'danger';
}

export interface Financials {
  revenue: number;
  ebitda: number;
  margin: number;
  rdCost: number;
  staffCost: number;
  opex: number;
  debtService: number;
  readsM: string;
  revenuePerRead: number;
  irRevenue: number;
  intlRevenue: number;
}

export interface GameState {
  quarter: number;
  year: number;
  cash: number;
  debt: number;
  revenue: number;
  ebitda: number;
  ebitdaMargin: number;
  totalRevenue: number;
  radiologists: number;
  radiologistMorale: number;
  aiCapability: number;
  viewerQuality: number;
  brandReputation: number;
  irRevenue: number;
  intlRevenue: number;
  dataRevenue: number;
  mosaicSaasRevenue: number;
  hospitals: Hospital[];
  competitors: Competitor[];
  activeRD: ActiveRD[];
  completedRD: RDProject[];
  rdPriority: string[];
  log: LogEntry[];
  decisions: string[];
  gameOver: boolean;
  gameOverReason?: string;
  pendingEvent: PendingEvent | null;
  quarterActions: number;
  maxActionsPerQ: number;
  consecutiveLowEbitda: number;
  mosaicCommercialized: boolean;
  mosaicCommercializationType?: 'full' | 'components' | 'international' | 'channel';
}
