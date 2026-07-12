export interface Room {
  id: string;
  name: string;
  category: 'social' | 'private' | 'service' | 'other';
  area: number; // in m²
  quantity: number;
  floorFinishId?: string; // e.g., 'default', 'wood', 'porcelain_liquid', 'burnt_cement', 'porcelain_rectified'
  wallMethodId?: string;  // e.g., 'default', 'eps', 'convencional', 'madeira', 'steel_frame'
}

export interface ConstructionMethod {
  id: string;
  name: string;
  tagline: string;
  averageCostPerM2: number; // Base cost per m² in Brazil (R$)
  laborCostPercentage: number; // e.g., 40%
  materialCostPercentage: number; // e.g., 60%
  durationFactor: number; // multiplier of standard duration (lower is faster)
  thermalInsulation: 'Regular' | 'Bom' | 'Excelente';
  acousticInsulation: 'Regular' | 'Bom' | 'Excelente';
  sustainability: 'Baixa' | 'Média' | 'Alta' | 'Excelente';
  speed: 'Lento' | 'Normal' | 'Rápido' | 'Muito Rápido';
  wasteLevel: 'Alto' | 'Médio' | 'Baixo' | 'Quase Zero';
  description: string;
  pros: string[];
  cons: string[];
}

export type FinishLevel = 'economico' | 'padrao' | 'alto';

export type RoofingType = 'laje' | 'forro_sanduiche';

export interface RoofingConfig {
  id: RoofingType;
  name: string;
  description: string;
  costModifierPerM2: number; // R$ savings or added cost per m2
}

export interface FinishConfig {
  id: FinishLevel;
  name: string;
  description: string;
  costMultiplier: number; // e.g., 0.85, 1.0, 1.35
  addedCostPerM2: number; // e.g., -R$200, R$0, R$500
}

export interface ExtraItem {
  id: string;
  name: string;
  type: 'piscina' | 'aquecimento_solar' | 'aquecimento_piscina' | 'churrasqueira' | 'custom';
  enabled: boolean;
  size?: number; // m² or quantity
  details?: string; // sub-type or specs
  estimatedCost: number;
  manualCost?: number;
  useManualCost: boolean;
}

export interface LotConfig {
  width: number;       // in meters
  length: number;      // in meters
  includeInTotal: boolean; // add to final total cost of project
  useManualCost: boolean;  // whether to use custom manual land budget
  manualCost: number;      // custom quote for lot
  estimatedCostPerM2: number; // default R$/m2 for lot
}

export interface BudgetSimulation {
  totalArea: number;
  totalCost: number;
  costByRoom: { name: string; cost: number; area: number; floorFinishName?: string; wallMethodName?: string }[];
  extrasCost: number;
  activeExtras: { id: string; name: string; cost: number; useManualCost: boolean }[];
  materialCost: number;
  laborCost: number;
  foundationCost: number;
  administrativeAndProjectCost: number;
  isWithinBudget: boolean;
  difference: number;
  
  // Lot calculation extensions
  lotArea: number;
  lotCost: number;
  occupancyRate: number;
  houseArea: number;
  includeLotInCost: boolean;
}

export interface BudgetOverrides {
  materialCost?: number;
  laborCost?: number;
  foundationCost?: number;
  administrativeAndProjectCost?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  sources?: { title: string; url: string }[];
}
