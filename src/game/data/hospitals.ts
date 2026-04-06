import type { Hospital } from '../types';

export const HOSPITAL_TEMPLATES: Omit<Hospital, 'currentProvider' | 'contractQuartersLeft' | 'assignedRads'>[] = [
  { id: 'h1', name: 'Ascension Health', size: 'mega', annualVolume: 4200000, satisfaction: 70, loyaltyInertia: 60, priceWeight: 0.4, qualityWeight: 0.35, techWeight: 0.25, irDependency: true },
  { id: 'h2', name: 'HCA Healthcare', size: 'mega', annualVolume: 5500000, satisfaction: 65, loyaltyInertia: 55, priceWeight: 0.45, qualityWeight: 0.3, techWeight: 0.25, irDependency: false },
  { id: 'h3', name: 'CommonSpirit', size: 'large', annualVolume: 3100000, satisfaction: 72, loyaltyInertia: 50, priceWeight: 0.35, qualityWeight: 0.4, techWeight: 0.25, irDependency: true },
  { id: 'h4', name: 'Trinity Health', size: 'large', annualVolume: 2200000, satisfaction: 68, loyaltyInertia: 45, priceWeight: 0.3, qualityWeight: 0.35, techWeight: 0.35, irDependency: false },
  { id: 'h5', name: 'Kaiser Permanente', size: 'mega', annualVolume: 6000000, satisfaction: 75, loyaltyInertia: 70, priceWeight: 0.3, qualityWeight: 0.35, techWeight: 0.35, irDependency: true },
  { id: 'h6', name: 'Providence Health', size: 'large', annualVolume: 2800000, satisfaction: 70, loyaltyInertia: 48, priceWeight: 0.35, qualityWeight: 0.35, techWeight: 0.3, irDependency: false },
  { id: 'h7', name: 'Tenet Healthcare', size: 'medium', annualVolume: 1500000, satisfaction: 60, loyaltyInertia: 35, priceWeight: 0.5, qualityWeight: 0.3, techWeight: 0.2, irDependency: false },
  { id: 'h8', name: 'Prime Healthcare', size: 'medium', annualVolume: 1100000, satisfaction: 58, loyaltyInertia: 30, priceWeight: 0.55, qualityWeight: 0.25, techWeight: 0.2, irDependency: false },
  { id: 'h9', name: 'AdventHealth', size: 'large', annualVolume: 2600000, satisfaction: 66, loyaltyInertia: 52, priceWeight: 0.35, qualityWeight: 0.35, techWeight: 0.3, irDependency: true },
  { id: 'h10', name: 'Sutter Health', size: 'medium', annualVolume: 1800000, satisfaction: 71, loyaltyInertia: 40, priceWeight: 0.3, qualityWeight: 0.4, techWeight: 0.3, irDependency: false },
  { id: 'h11', name: 'Atrium Health', size: 'large', annualVolume: 2400000, satisfaction: 64, loyaltyInertia: 44, priceWeight: 0.4, qualityWeight: 0.3, techWeight: 0.3, irDependency: false },
  { id: 'h12', name: 'Intermountain', size: 'medium', annualVolume: 1400000, satisfaction: 73, loyaltyInertia: 55, priceWeight: 0.3, qualityWeight: 0.4, techWeight: 0.3, irDependency: true },
];

export function getRequiredRads(hospital: Hospital): number {
  switch (hospital.size) {
    case 'mega': return 350;
    case 'large': return 200;
    case 'medium': return 100;
    case 'small': return 50;
  }
}

export function getSizeColor(size: Hospital['size']): string {
  switch (size) {
    case 'mega': return '#F85149';
    case 'large': return '#D29922';
    case 'medium': return '#58A6FF';
    case 'small': return '#8B949E';
  }
}

export function getSizeLabel(size: Hospital['size']): string {
  switch (size) {
    case 'mega': return 'MEGA';
    case 'large': return 'LARGE';
    case 'medium': return 'MED';
    case 'small': return 'SMALL';
  }
}
