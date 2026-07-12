import { ConstructionMethod, Room, FinishConfig, BudgetSimulation, BudgetOverrides, RoofingConfig, ExtraItem, LotConfig } from '../types';

export const DEFAULT_METHODS: ConstructionMethod[] = [
  {
    id: 'convencional',
    name: 'Alvenaria Convencional',
    tagline: 'O mais comum no Brasil, usando tijolos cerâmicos ou blocos de concreto.',
    averageCostPerM2: 2100,
    laborCostPercentage: 45,
    materialCostPercentage: 55,
    durationFactor: 1.0, // Standard time
    thermalInsulation: 'Regular',
    acousticInsulation: 'Bom',
    sustainability: 'Baixa',
    speed: 'Lento',
    wasteLevel: 'Alto',
    description: 'Método tradicional brasileiro que consiste em vigas, pilares de concreto armado e fechamento com tijolos cerâmicos ou blocos. Possui ampla oferta de mão de obra, mas gera bastante entulho e tem tempo de construção mais longo.',
    pros: [
      'Facilidade para encontrar mão de obra qualificada em qualquer região',
      'Facilidade de reformas futuras (derrubar paredes, passar canos)',
      'Materiais amplamente disponíveis em qualquer depósito de construção',
      'Boa aceitação de mercado e facilidade de financiamento bancário'
    ],
    cons: [
      'Geração de muito entulho e desperdício de materiais (cerca de 20%)',
      'Tempo de obra elevado (geralmente de 8 a 12 meses para uma casa padrão)',
      'Isolamento térmico e acústico inferior a métodos modernos (como EPS)',
      'Maior suscetibilidade a erros humanos e desvios de orçamento durante a execução'
    ]
  },
  {
    id: 'steel_frame',
    name: 'Light Steel Frame',
    tagline: 'Estrutura de aço galvanizado leve com fechamento em placas estruturais.',
    averageCostPerM2: 2600,
    laborCostPercentage: 30,
    materialCostPercentage: 70,
    durationFactor: 0.4, // 60% faster
    thermalInsulation: 'Excelente',
    acousticInsulation: 'Excelente',
    sustainability: 'Alta',
    speed: 'Muito Rápido',
    wasteLevel: 'Quase Zero',
    description: 'Sistema industrializado altamente sustentável composto por perfis de aço galvanizado. O fechamento é feito com placas cimentícias (externo) e gesso acartonado/drywall (interno), com isolamento térmico e acústico de lã de vidro ou de rocha no miolo.',
    pros: [
      'Velocidade de construção incrível (até 3x mais rápida que alvenaria)',
      'Excelente desempenho termoacústico, reduzindo gastos com ar condicionado',
      'Desperdício quase nulo de material (obra limpa e ecológica)',
      'Estrutura leve, o que pode baratear consideravelmente as fundações'
    ],
    cons: [
      'Exige mão de obra altamente especializada (difícil de achar no interior)',
      'Custo inicial de materiais costuma ser maior que o convencional',
      'Reformas futuras exigem cuidados adicionais e não se pode simplesmente "quebrar" uma parede estrutural',
      'Certa barreira cultural e preconceito no mercado imobiliário tradicional'
    ]
  },
  {
    id: 'eps_isopor',
    name: 'Paredes de EPS (Isopor)',
    tagline: 'Painéis de poliestireno expandido revestidos com malhas de aço e microconcreto.',
    averageCostPerM2: 2250,
    laborCostPercentage: 35,
    materialCostPercentage: 65,
    durationFactor: 0.6, // 40% faster
    thermalInsulation: 'Excelente',
    acousticInsulation: 'Bom',
    sustainability: 'Alta',
    speed: 'Rápido',
    wasteLevel: 'Baixo',
    description: 'Painéis monolíticos de EPS (Isopor) envolvidos por duas telas de aço galvanizado de alta resistência, que recebem uma camada de microconcreto jateado em ambas as faces. Extremamente forte, leve e termicamente isolante.',
    pros: [
      'Isolamento térmico fantástico (ótimo para economizar energia no calor ou frio)',
      'Tempo de montagem reduzido (cerca de 40% mais rápido que alvenaria)',
      'Estrutura monolítica de altíssima resistência (suporta vendavais e sismos)',
      'Economia de até 15% na fundação devido à leveza das paredes'
    ],
    cons: [
      'Necessidade de equipe treinada especificamente para o jateamento do microconcreto',
      'Dificuldade para fazer alterações posteriores nas instalações hidráulicas/elétricas',
      'Custo do frete dos painéis pode inviabilizar obras muito distantes da fábrica',
      'Ainda é considerado um método inovador, com menor quantidade de fornecedores'
    ]
  },
  {
    id: 'madeira_pre',
    name: 'Madeira Pré-fabricada',
    tagline: 'Casas com montagem rápida usando madeira de reflorestamento tratada.',
    averageCostPerM2: 1750,
    laborCostPercentage: 35,
    materialCostPercentage: 65,
    durationFactor: 0.5, // 50% faster
    thermalInsulation: 'Bom',
    acousticInsulation: 'Regular',
    sustainability: 'Excelente',
    speed: 'Rápido',
    wasteLevel: 'Baixo',
    description: 'Sistema onde as paredes externas e internas são feitas com pranchas ou painéis de madeira maciça de reflorestamento (como pinus ou eucalipto tratados em autoclave) encaixados. Muito aconchegante e esteticamente rústica.',
    pros: [
      'Custo de construção inicial geralmente mais barato que alvenaria ou steel frame',
      'Tempo de execução baixíssimo (montagem em poucas semanas)',
      'Excelente conforto térmico natural fornecido pelas propriedades da madeira',
      'Pegada ecológica excelente se utilizada madeira de reflorestamento certificada'
    ],
    cons: [
      'Exige manutenção periódica rigorosa (verniz ou tinta de proteção contra sol/chuva a cada 2-4 anos)',
      'Vulnerabilidade a pragas (como cupins) se a madeira não receber o tratamento adequado',
      'Isolamento acústico entre cômodos costuma ser inferior se as paredes forem simples',
      'Risco de desvalorização do imóvel em certas cidades ou bairros urbanos'
    ]
  },
  {
    id: 'casa_mista',
    name: 'Casa Mista (Madeira + Alvenaria)',
    tagline: 'Áreas molhadas (banheiro/cozinha) em alvenaria e áreas secas (quartos/sala) em madeira.',
    averageCostPerM2: 1880,
    laborCostPercentage: 40,
    materialCostPercentage: 60,
    durationFactor: 0.65,
    thermalInsulation: 'Bom',
    acousticInsulation: 'Bom',
    sustainability: 'Alta',
    speed: 'Rápido',
    wasteLevel: 'Médio',
    description: 'União inteligente de durabilidade e economia. As áreas que lidam com água e umidade (cozinha, banheiros e área de serviço) são erguidas em alvenaria convencional, facilitando a passagem de tubulações e garantindo impermeabilização. Os quartos e sala são feitos em madeira pré-fabricada de rápida montagem.',
    pros: [
      'Excelente custo-benefício que reduz o valor por m² sem perder a segurança',
      'Áreas úmidas de alvenaria evitam infiltrações e facilitam reformas de encanamento',
      'Montagem ágil nas áreas de convivência e descanso',
      'Boa retenção térmica nos quartos com o aconchego rústico da madeira'
    ],
    cons: [
      'Requer manutenção periódica com verniz na estrutura de madeira externa',
      'A junção entre a alvenaria e a madeira exige mão de obra atenta aos detalhes de vedação',
      'Pequenas diferenças visuais ou de dilatação natural entre os dois materiais'
    ]
  }
];

export const ROOFING_CONFIGS: RoofingConfig[] = [
  {
    id: 'laje',
    name: 'Laje de Concreto + Telhado',
    description: 'Sistema convencional pesado. Inclui laje estrutural de concreto batido, reboco e cobertura tradicional por cima. Excelente isolamento acústico e valorização.',
    costModifierPerM2: 0 // Baseline cost
  },
  {
    id: 'forro_sanduiche',
    name: 'Sem Laje: Forro + Telha Sanduíche',
    description: 'Opção econômica e moderna. Substitui a laje por forro (gesso, madeira ou PVC) acoplado a uma estrutura leve de madeira/aço com telha termoacústica (sanduíche). Reduz o peso e o custo significativamente.',
    costModifierPerM2: -190 // Saves R$ 190 per m²
  }
];

export const FINISH_CONFIGS: FinishConfig[] = [
  {
    id: 'economico',
    name: 'Econômico',
    description: 'Pisos cerâmicos padrão PEI IV, esquadrias de alumínio simples, pintura acrílica fosca, louças e metais simples de marcas nacionais de entrada.',
    costMultiplier: 0.85,
    addedCostPerM2: -150
  },
  {
    id: 'padrao',
    name: 'Padrão Médio',
    description: 'Porcelanato nas áreas sociais, laminado de madeira nos quartos, esquadrias de alumínio preto sob medida, gesso rebaixado, bancadas de granito e metais modernos.',
    costMultiplier: 1.0,
    addedCostPerM2: 0
  },
  {
    id: 'alto',
    name: 'Alto Padrão',
    description: 'Porcelanatos de grandes formatos, esquadrias de PVC termoacústicas, portas em madeira maciça com fechaduras eletrônicas, bancadas em quartzo, iluminação planejada em LED e revestimentos nobres.',
    costMultiplier: 1.3,
    addedCostPerM2: 500
  }
];

export const ROOM_TEMPLATES: Omit<Room, 'id'>[] = [
  { name: 'Quarto Suíte', category: 'private', area: 14, quantity: 1 },
  { name: 'Quarto Solteiro', category: 'private', area: 10, quantity: 1 },
  { name: 'Sala de Estar / TV', category: 'social', area: 16, quantity: 1 },
  { name: 'Cozinha Americana', category: 'social', area: 12, quantity: 1 },
  { name: 'Banheiro Social', category: 'service', area: 4, quantity: 1 },
  { name: 'Banheiro Suíte', category: 'service', area: 4, quantity: 1 },
  { name: 'Área de Serviço / Lavanderia', category: 'service', area: 5, quantity: 1 },
  { name: 'Garagem Coberta', category: 'other', area: 15, quantity: 1 },
  { name: 'Varanda / Área Gourmet', category: 'social', area: 10, quantity: 1 },
  { name: 'Corredor / Hall', category: 'other', area: 6, quantity: 1 }
];

export interface FloorFinishOption {
  id: string;
  name: string;
  costModifierPerM2: number; // R$ per m2
  description: string;
}

export const FLOOR_FINISH_OPTIONS: FloorFinishOption[] = [
  { id: 'default', name: 'Padrão do Acabamento', costModifierPerM2: 0, description: 'Utiliza o piso padrão definido no acabamento geral da obra.' },
  { id: 'wood', name: 'Madeira Maciça / Vinílico Premium', costModifierPerM2: 180, description: 'Toque quente, aconchegante e de alto padrão (mais caro).' },
  { id: 'porcelain_liquid', name: 'Porcelanato Líquido', costModifierPerM2: 240, description: 'Monolítico brilhante ou acetinado, sem emendas, moderno (mais caro).' },
  { id: 'porcelain_rectified', name: 'Porcelanato Retificado', costModifierPerM2: 90, description: 'Junta fina, alta resistência e visual limpo (médio).' },
  { id: 'burnt_cement', name: 'Cimento Queimado', costModifierPerM2: -60, description: 'Rústico, industrial e extremamente econômico (desconto).' },
  { id: 'ceramic_simple', name: 'Cerâmica Simples', costModifierPerM2: -45, description: 'Opção tradicional de baixo custo e alta durabilidade (desconto).' }
];

export interface RoomWallOption {
  id: string;
  name: string;
  description: string;
}

export const ROOM_WALL_OPTIONS: RoomWallOption[] = [
  { id: 'default', name: 'Método Principal do Projeto', description: 'Usa o método construtivo principal selecionado para a casa toda.' },
  { id: 'convencional', name: 'Alvenaria Convencional', description: 'Tijolos cerâmicos e vigas de concreto.' },
  { id: 'eps', name: 'Paredes de EPS (Isopor)', description: 'Placas de EPS com malha de aço e argamassa estrutural (rápido/térmico).' },
  { id: 'madeira', name: 'Madeira Tratada', description: 'Painéis pré-fabricados de madeira (econômico).' },
  { id: 'steel_frame', name: 'Light Steel Frame', description: 'Perfis de aço galvanizado e placas cimentícias (alto padrão).' }
];

export function getExtraEstimatedCost(type: string, size: number, details: string): number {
  switch (type) {
    case 'piscina': {
      const baseCost = details === 'fibra' ? 6000 : details === 'vinil' ? 8000 : 12000;
      const costPerM2 = details === 'fibra' ? 1300 : details === 'vinil' ? 1600 : 2500;
      return baseCost + (size * costPerM2);
    }
    case 'aquecimento_solar': {
      return details === 'premium' ? 14500 : 8500;
    }
    case 'aquecimento_piscina': {
      return 3000 + (size * 180);
    }
    case 'churrasqueira': {
      if (details === 'pre_moldada') return 3000;
      if (details === 'gourmet') return 12000 + (size * 400);
      return 18000 + (size * 500); // completa / luxo
    }
    default:
      return 0;
  }
}

export function calculateSimulation(
  rooms: Room[],
  method: ConstructionMethod,
  finish: FinishConfig,
  targetBudget: number,
  overrides?: BudgetOverrides,
  roofing?: RoofingConfig,
  extras?: ExtraItem[],
  lotConfig?: LotConfig
): BudgetSimulation {
  const totalArea = rooms.reduce((acc, room) => acc + (room.area * room.quantity), 0);
  
  const baseCostPerM2 = method.averageCostPerM2;
  const roofingModifier = roofing ? roofing.costModifierPerM2 : 0;
  
  // Calculate room by room cost to allow mixed materials/methods!
  let totalRoomsCost = 0;
  
  const costByRoom = rooms.map(room => {
    const area = room.area * room.quantity;
    
    // Wall method override
    let roomBaseCostPerM2 = baseCostPerM2;
    if (room.wallMethodId && room.wallMethodId !== 'default') {
      const wallMethod = DEFAULT_METHODS.find(m => m.id === room.wallMethodId);
      if (wallMethod) {
        roomBaseCostPerM2 = wallMethod.averageCostPerM2;
      }
    }
    
    // Floor finish override
    const floorOpt = FLOOR_FINISH_OPTIONS.find(f => f.id === room.floorFinishId) || FLOOR_FINISH_OPTIONS[0];
    const floorModifier = floorOpt.costModifierPerM2;
    
    // Combine base, roofing, finish config multipliers, and floor modifier
    const roomFinishAdjustedCostPerM2 = (roomBaseCostPerM2 * finish.costMultiplier) + finish.addedCostPerM2 + roofingModifier + floorModifier;
    const roomCost = area * roomFinishAdjustedCostPerM2;
    
    totalRoomsCost += roomCost;
    
    return {
      name: `${room.name} (${room.quantity}x)`,
      area,
      cost: roomCost,
      floorFinishName: floorOpt.id !== 'default' ? floorOpt.name : undefined,
      wallMethodName: room.wallMethodId && room.wallMethodId !== 'default' ? (DEFAULT_METHODS.find(m => m.id === room.wallMethodId)?.name || room.wallMethodId) : undefined
    };
  });
  
  // Total Construction Cost (materials and labor) is the sum of all individual rooms
  const constructionCost = totalRoomsCost;
  
  // Default values
  const defaultFoundationCost = constructionCost * 0.10;
  const defaultAdminAndProjectCost = constructionCost * 0.07;
  const defaultMaterialCost = constructionCost * (method.materialCostPercentage / 100);
  const defaultLaborCost = constructionCost * (method.laborCostPercentage / 100);
  
  // Apply overrides if present
  const materialCost = overrides?.materialCost !== undefined ? overrides.materialCost : defaultMaterialCost;
  const laborCost = overrides?.laborCost !== undefined ? overrides.laborCost : defaultLaborCost;
  const foundationCost = overrides?.foundationCost !== undefined ? overrides.foundationCost : defaultFoundationCost;
  const administrativeAndProjectCost = overrides?.administrativeAndProjectCost !== undefined ? overrides.administrativeAndProjectCost : defaultAdminAndProjectCost;
  
  // Extras Cost Calculation
  let extrasCost = 0;
  const activeExtras = (extras || [])
    .filter(item => item.enabled)
    .map(item => {
      const cost = item.useManualCost && item.manualCost !== undefined ? item.manualCost : item.estimatedCost;
      extrasCost += cost;
      return {
        id: item.id,
        name: item.name,
        cost,
        useManualCost: item.useManualCost
      };
    });

  // Lot Config metrics
  const lotArea = lotConfig ? lotConfig.width * lotConfig.length : 0;
  const lotCost = lotConfig 
    ? (lotConfig.useManualCost ? lotConfig.manualCost : lotArea * lotConfig.estimatedCostPerM2)
    : 0;
  
  // Occupancy rate of the house compared to the lot
  const occupancyRate = lotArea > 0 ? (totalArea / lotArea) * 100 : 0;
  const includeLotInCost = lotConfig ? lotConfig.includeInTotal : false;

  // Total cost is sum of components including extras and optionally lot cost
  const totalCostBeforeLot = materialCost + laborCost + foundationCost + administrativeAndProjectCost + extrasCost;
  const totalCost = totalCostBeforeLot + (includeLotInCost ? lotCost : 0);
  
  const isWithinBudget = targetBudget > 0 ? totalCost <= targetBudget : true;
  const difference = targetBudget - totalCost;

  return {
    totalArea,
    totalCost,
    costByRoom,
    extrasCost,
    activeExtras,
    materialCost,
    laborCost,
    foundationCost,
    administrativeAndProjectCost,
    isWithinBudget,
    difference,
    
    // Lot calculations
    lotArea,
    lotCost,
    occupancyRate,
    houseArea: totalArea,
    includeLotInCost
  };
}

// Quick references format currency
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}
