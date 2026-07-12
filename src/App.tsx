import React, { useState } from 'react';
import { Room, ConstructionMethod, FinishLevel, BudgetOverrides, ExtraItem, LotConfig } from './types';
import { DEFAULT_METHODS, FINISH_CONFIGS, ROOFING_CONFIGS, calculateSimulation, formatCurrency } from './utils/constructionData';
import MethodCard from './components/MethodCard';
import RoomPlanner from './components/RoomPlanner';
import BudgetSummary from './components/BudgetSummary';
import ExtrasPlanner from './components/ExtrasPlanner';
import LotPlanner from './components/LotPlanner';
import ComparisonTable from './components/ComparisonTable';
import AIConsultant from './components/AIConsultant';
import { Hammer, Calculator, LayoutGrid, Sparkles, HelpCircle, ShieldCheck, Check, Heart, ClipboardList, RefreshCw } from 'lucide-react';

export default function App() {
  // Setup nice initial default rooms in Brazil for an average economic/mid house (~65m²)
  const [rooms, setRooms] = useState<Room[]>([
    { id: '1', name: 'Quarto Suíte', category: 'private', area: 12, quantity: 1 },
    { id: '2', name: 'Quarto Solteiro', category: 'private', area: 9, quantity: 1 },
    { id: '3', name: 'Sala de Estar / TV', category: 'social', area: 14, quantity: 1 },
    { id: '4', name: 'Cozinha', category: 'social', area: 10, quantity: 1 },
    { id: '5', name: 'Banheiro Social', category: 'service', area: 3.5, quantity: 1 },
    { id: '6', name: 'Banheiro Suíte', category: 'service', area: 3.5, quantity: 1 },
    { id: '7', name: 'Área de Serviço', category: 'service', area: 4, quantity: 1 },
    { id: '8', name: 'Corredor / Hall', category: 'other', area: 4, quantity: 1 },
  ]);

  const [methods, setMethods] = useState<ConstructionMethod[]>(DEFAULT_METHODS);
  const [selectedMethodId, setSelectedMethodId] = useState<string>('convencional');
  const [selectedFinishId, setSelectedFinishId] = useState<string>('padrao');
  const [selectedRoofingId, setSelectedRoofingId] = useState<string>('laje');
  const [targetBudget, setTargetBudget] = useState<number>(180000); // R$ 180.000 typical limit
  const [activeTab, setActiveTab] = useState<'simulator' | 'compare' | 'ai'>('simulator');
  const [overrides, setOverrides] = useState<BudgetOverrides>({});

  const [extras, setExtras] = useState<ExtraItem[]>([
    { id: 'piscina', name: 'Piscina de Fibra ou Alvenaria', type: 'piscina', enabled: false, size: 18, details: 'fibra', estimatedCost: 29400, useManualCost: false },
    { id: 'aquec_solar', name: 'Aquecimento Solar de Banho (Casa)', type: 'aquecimento_solar', enabled: false, size: 4, details: 'padrao', estimatedCost: 8500, useManualCost: false },
    { id: 'aquec_piscina', name: 'Aquecimento Solar da Piscina', type: 'aquecimento_piscina', enabled: false, size: 18, details: 'padrao', estimatedCost: 6240, useManualCost: false },
    { id: 'churrasqueira', name: 'Área Gourmet com Churrasqueira', type: 'churrasqueira', enabled: false, size: 15, details: 'gourmet', estimatedCost: 18000, useManualCost: false },
  ]);

  const [lotConfig, setLotConfig] = useState<LotConfig>({
    width: 10,
    length: 25,
    includeInTotal: false,
    useManualCost: false,
    manualCost: 120000,
    estimatedCostPerM2: 500,
  });

  // Math simulation
  const currentMethod = methods.find(m => m.id === selectedMethodId) || methods[0];
  const currentFinish = FINISH_CONFIGS.find(f => f.id === selectedFinishId) || FINISH_CONFIGS[1];
  const currentRoofing = ROOFING_CONFIGS.find(r => r.id === selectedRoofingId) || ROOFING_CONFIGS[0];
  const simulation = calculateSimulation(rooms, currentMethod, currentFinish, targetBudget, overrides, currentRoofing, extras, lotConfig);

  // Add room handler
  const handleAddRoom = (newRoom: Omit<Room, 'id'>) => {
    const roomWithId: Room = {
      ...newRoom,
      id: Date.now().toString(),
    };
    setRooms((prev) => [...prev, roomWithId]);
  };

  // Update room handler
  const handleUpdateRoom = (id: string, updated: Partial<Room>) => {
    setRooms((prev) =>
      prev.map((room) => (room.id === id ? { ...room, ...updated } : room))
    );
  };

  // Remove room handler
  const handleRemoveRoom = (id: string) => {
    setRooms((prev) => prev.filter((room) => room.id !== id));
  };

  // Reset to default room config
  const handleResetToDefault = () => {
    setRooms([
      { id: '1', name: 'Quarto Suíte', category: 'private', area: 12, quantity: 1 },
      { id: '2', name: 'Quarto Solteiro', category: 'private', area: 9, quantity: 1 },
      { id: '3', name: 'Sala de Estar / TV', category: 'social', area: 14, quantity: 1 },
      { id: '4', name: 'Cozinha', category: 'social', area: 10, quantity: 1 },
      { id: '5', name: 'Banheiro Social', category: 'service', area: 3.5, quantity: 1 },
      { id: '6', name: 'Banheiro Suíte', category: 'service', area: 3.5, quantity: 1 },
      { id: '7', name: 'Área de Serviço', category: 'service', area: 4, quantity: 1 },
      { id: '8', name: 'Corredor / Hall', category: 'other', area: 4, quantity: 1 },
    ]);
  };

  // Handle custom m² cost updates
  const handleUpdateCost = (methodId: string, newCost: number) => {
    setMethods((prev) =>
      prev.map((m) => (m.id === methodId ? { ...m, averageCostPerM2: newCost } : m))
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {/* Upper Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-sm">
              <Calculator className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-none">
                ConstruaFácil
              </h1>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-1">
                Simulador & Planejador Construtivo
              </p>
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="hidden md:flex items-center gap-4 text-xs font-semibold">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-1.5 text-center">
              <span className="block text-4xs uppercase tracking-wider text-slate-400 font-bold">Total Construído</span>
              <span className="text-slate-800 font-bold">{simulation.totalArea.toFixed(1)} m²</span>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-3.5 py-1.5 text-center">
              <span className="block text-4xs uppercase tracking-wider text-blue-500 font-bold">Custo Estimado</span>
              <span className="text-blue-700 font-bold">{formatCurrency(simulation.totalCost)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro Hero Section */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-5 pointer-events-none -mr-8 -mt-8">
            <Hammer className="h-48 w-48 text-blue-950" />
          </div>
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xxs font-bold text-blue-600 border border-blue-100">
              Economia Inteligente na Construção
            </span>
            <h2 className="text-2xl sm:text-3xl font-light text-slate-900 tracking-tight mt-3">
              Qual o melhor método construtivo para o seu bolso?
            </h2>
            <p className="text-sm text-slate-500 mt-2.5 leading-relaxed">
              Planeje sua casa m² por m² e simule instantaneamente o custo total de construção em 
              <strong> Alvenaria Convencional</strong>, <strong>Light Steel Frame</strong>, <strong>Paredes de EPS (Isopor)</strong> ou <strong>Madeira Pré-fabricada</strong>. Use nossa IA integrada com busca do Google para obter conselhos técnicos e orçamentos reais.
            </p>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-px">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`py-3 px-5 inline-flex items-center gap-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'simulator'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Calculator className="h-4 w-4" /> 1. Simulador Detalhado
          </button>
          <button
            onClick={() => setActiveTab('compare')}
            className={`py-3 px-5 inline-flex items-center gap-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'compare'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <ClipboardList className="h-4 w-4" /> 2. Tabela de Comparação
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`py-3 px-5 inline-flex items-center gap-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'ai'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Sparkles className="h-4 w-4 animate-pulse text-blue-500" /> 3. Consultor Técnico IA
          </button>
        </div>

        {/* Tab View Contents */}
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Hand: Room Planner & Method Cards Selection */}
            <div className="lg:col-span-7 space-y-8">
              {/* Rooms Planner */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                <RoomPlanner
                  rooms={rooms}
                  onAddRoom={handleAddRoom}
                  onUpdateRoom={handleUpdateRoom}
                  onRemoveRoom={handleRemoveRoom}
                  onResetToDefault={handleResetToDefault}
                />
              </div>

              {/* Extras Planner */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                <ExtrasPlanner
                  extras={extras}
                  onUpdateExtras={setExtras}
                />
              </div>

              {/* Lot Dimension Planner */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                <LotPlanner
                  lotConfig={lotConfig}
                  onUpdateLotConfig={setLotConfig}
                  houseArea={simulation.totalArea}
                />
              </div>

              {/* Construction Methods Selector */}
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Método Construtivo</h2>
                  <p className="text-sm text-slate-500">Selecione uma tecnologia. Você também pode clicar no ícone de editar (<kbd className="bg-slate-100 text-[10px] px-1 rounded font-mono">✎</kbd>) para alterar o valor do m² conforme cotações locais.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {methods.map((method) => (
                    <MethodCard
                      key={method.id}
                      method={method}
                      isSelected={selectedMethodId === method.id}
                      onSelect={() => setSelectedMethodId(method.id)}
                      onUpdateCost={(newCost) => handleUpdateCost(method.id, newCost)}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Hand: Dynamic Realtime simulation dashboard */}
            <div className="lg:col-span-5 space-y-8 sticky lg:top-24">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Painel de Custo-Benefício</h2>
                  <p className="text-sm text-slate-500">Métricas financeiras calculadas para o plano de {simulation.totalArea.toFixed(1)} m².</p>
                </div>

                <BudgetSummary
                  simulation={simulation}
                  targetBudget={targetBudget}
                  onUpdateTargetBudget={setTargetBudget}
                  finishes={FINISH_CONFIGS}
                  selectedFinishId={selectedFinishId}
                  onSelectFinish={setSelectedFinishId}
                  overrides={overrides}
                  onUpdateOverrides={setOverrides}
                  roofings={ROOFING_CONFIGS}
                  selectedRoofingId={selectedRoofingId}
                  onSelectRoofing={setSelectedRoofingId}
                />
              </div>

              {/* CTA card to prompt AI analysis */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none -mr-4 -mb-4">
                  <Sparkles className="h-28 w-28 text-white" />
                </div>
                <h3 className="text-base font-bold flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-blue-400" /> Analise este orçamento com IA
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Quer saber se o valor do m² do método <strong>{currentMethod.name}</strong> é realista e ver dicas de barateamento? Acesse a aba do <strong>Consultor Técnico IA</strong> para gerar um parecer gratuito completo!
                </p>
                <button
                  onClick={() => setActiveTab('ai')}
                  className="mt-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition inline-flex items-center gap-1.5 shadow-md"
                >
                  Falar com Engenheiro IA <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab compare section */}
        {activeTab === 'compare' && (
          <div className="space-y-6">
            <ComparisonTable
              methods={methods}
              selectedMethodId={selectedMethodId}
              onSelectMethod={setSelectedMethodId}
            />
          </div>
        )}

        {/* Tab AI advisor section */}
        {activeTab === 'ai' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <AIConsultant
                rooms={rooms}
                selectedMethodName={currentMethod.name}
                finishLevelName={currentFinish.name}
                targetBudget={targetBudget}
                totalCost={simulation.totalCost}
                totalArea={simulation.totalArea}
                overrides={overrides}
                roofingName={currentRoofing.name}
                extras={extras}
                lotConfig={lotConfig}
              />
            </div>
            
            {/* Context/Cheat sheet side panel */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <ClipboardList className="h-4 w-4 text-blue-600" /> Resumo do Projeto Enviado
                </h3>
                <div className="divide-y divide-slate-100 text-xs space-y-2.5">
                  {simulation.lotArea > 0 && (
                    <>
                      <div className="flex justify-between pt-2">
                        <span className="text-slate-500">Área do Lote:</span>
                        <span className="font-bold text-slate-800">{simulation.lotArea.toFixed(1)} m² ({lotConfig.width}x{lotConfig.length}m)</span>
                      </div>
                      <div className="flex justify-between pt-2">
                        <span className="text-slate-500">Taxa de Ocupação:</span>
                        <span className={`font-bold ${simulation.occupancyRate > 100 ? 'text-red-600' : 'text-slate-800'}`}>
                          {simulation.occupancyRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between pt-2">
                        <span className="text-slate-500">Custo do Terreno:</span>
                        <span className="font-bold text-slate-800">
                          {formatCurrency(simulation.lotCost)} {simulation.includeLotInCost ? '(Somado)' : '(Não somado)'}
                        </span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-500">Área construída:</span>
                    <span className="font-bold text-slate-800">{simulation.totalArea.toFixed(1)} m²</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-500">Método selecionado:</span>
                    <span className="font-bold text-blue-600">{currentMethod.name}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-500">Padrão de Acabamento:</span>
                    <span className="font-bold text-slate-800">{currentFinish.name}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-500">Estrutura de Teto:</span>
                    <span className={`font-bold ${currentRoofing.id === 'forro_sanduiche' ? 'text-green-600' : 'text-slate-800'}`}>
                      {currentRoofing.name} {currentRoofing.costModifierPerM2 < 0 && '(Economia)'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-500">Seu limite (Target):</span>
                    <span className="font-bold text-slate-800">{targetBudget > 0 ? formatCurrency(targetBudget) : 'Não definido'}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-500">Custo Final Calculado:</span>
                    <span className="font-bold text-slate-800">{formatCurrency(simulation.totalCost)}</span>
                  </div>
                  {Object.keys(overrides).length > 0 && (
                    <div className="pt-3 pb-1">
                      <span className="block text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">Cotações Manuais Ativas:</span>
                      <ul className="space-y-1 text-xxs text-slate-600">
                        {overrides.materialCost !== undefined && (
                          <li className="flex justify-between">
                            <span>• Materiais:</span>
                            <span className="font-semibold">{formatCurrency(overrides.materialCost)}</span>
                          </li>
                        )}
                        {overrides.laborCost !== undefined && (
                          <li className="flex justify-between">
                            <span>• Mão de Obra:</span>
                            <span className="font-semibold">{formatCurrency(overrides.laborCost)}</span>
                          </li>
                        )}
                        {overrides.foundationCost !== undefined && (
                          <li className="flex justify-between">
                            <span>• Fundação:</span>
                            <span className="font-semibold">{formatCurrency(overrides.foundationCost)}</span>
                          </li>
                        )}
                        {overrides.administrativeAndProjectCost !== undefined && (
                          <li className="flex justify-between">
                            <span>• Projetos/Taxas:</span>
                            <span className="font-semibold">{formatCurrency(overrides.administrativeAndProjectCost)}</span>
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">Dicas Rápidas de Economia</h4>
                <ul className="text-xs space-y-3 leading-relaxed text-slate-300">
                  <li className="flex gap-2">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Simplifique a Planta:</strong> Paredes com muitos recortes aumentam o custo de vigas e formas. Prefira formatos quadrados ou retangulares simples.</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Instalações Alinhadas:</strong> Deixar cozinha, banheiros e lavanderia encostados na mesma parede hidráulica reduz drasticamente os custos com encanamento.</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Mão de Obra Local:</strong> Métodos como Steel Frame ou EPS exigem equipe certificada. Se morar muito longe dos grandes centros, confira se o frete e hospedagem compensam em relação à alvenaria tradicional.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-xs text-slate-400 font-semibold uppercase tracking-wider">
          <div className="flex justify-center items-center gap-1.5">
            <span>Calculadora de Custos de Construção</span>
            <span className="text-slate-200">•</span>
            <span>Apoio à Decisão de Métodos Alternativos</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Simple Helper component to avoid import error
function ArrowRight(props: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      strokeWidth={2.5} 
      stroke="currentColor" 
      className="w-3.5 h-3.5"
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}
