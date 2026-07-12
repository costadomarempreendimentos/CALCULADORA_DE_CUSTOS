import React from 'react';
import { BudgetSimulation, FinishConfig, BudgetOverrides, RoofingConfig } from '../types';
import { formatCurrency } from '../utils/constructionData';
import { TrendingUp, AlertTriangle, CheckCircle, Scale, PenTool, Layers, Users, ShieldAlert, Calculator, Disc } from 'lucide-react';

interface BudgetSummaryProps {
  simulation: BudgetSimulation;
  targetBudget: number;
  onUpdateTargetBudget: (value: number) => void;
  finishes: FinishConfig[];
  selectedFinishId: string;
  onSelectFinish: (id: string) => void;
  overrides: BudgetOverrides;
  onUpdateOverrides: (overrides: BudgetOverrides) => void;
  roofings: RoofingConfig[];
  selectedRoofingId: string;
  onSelectRoofing: (id: string) => void;
}

export default function BudgetSummary({
  simulation,
  targetBudget,
  onUpdateTargetBudget,
  finishes,
  selectedFinishId,
  onSelectFinish,
  overrides,
  onUpdateOverrides,
  roofings,
  selectedRoofingId,
  onSelectRoofing,
}: BudgetSummaryProps) {
  const currentFinish = finishes.find(f => f.id === selectedFinishId) || finishes[1];
  const percentUsed = targetBudget > 0 ? (simulation.totalCost / targetBudget) * 100 : 0;
  
  const getProgressColor = () => {
    if (percentUsed === 0) return 'bg-blue-600';
    if (percentUsed <= 90) return 'bg-emerald-500';
    if (percentUsed <= 100) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const getStatusTextAndIcon = () => {
    if (targetBudget <= 0) {
      return {
        text: 'Insira um limite de orçamento acima para monitorar a viabilidade.',
        color: 'text-slate-500 bg-slate-50 border-slate-200',
        icon: <Layers className="h-5 w-5 text-slate-400" />
      };
    }
    if (simulation.isWithinBudget) {
      return {
        text: `Dentro do Orçamento! Sobram ${formatCurrency(simulation.difference)} para imprevistos ou melhorias.`,
        color: 'text-emerald-800 bg-emerald-50 border-emerald-100',
        icon: <CheckCircle className="h-5 w-5 text-emerald-600" />
      };
    } else {
      return {
        text: `Excedido em ${formatCurrency(Math.abs(simulation.difference))}! Recomenda-se reduzir m², mudar método construtivo ou escolher acabamento mais econômico.`,
        color: 'text-red-800 bg-red-50 border-red-100',
        icon: <ShieldAlert className="h-5 w-5 text-red-600" />
      };
    }
  };

  const status = getStatusTextAndIcon();

  return (
    <div id="budget-summary-card" className="space-y-6">
      {/* Simulation Big Numbers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Cost Card */}
        <div className="bg-slate-950 text-white rounded-2xl p-6 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
            <TrendingUp className="h-28 w-28 text-white -mr-4 -mb-4" />
          </div>
          <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Custo Total Estimado</span>
          <h3 className="text-2xl sm:text-3xl font-black mt-2">
            {formatCurrency(simulation.totalCost)}
          </h3>
          <p className="text-xxs text-slate-400 mt-1.5">
            Inclui obra bruta, fundação estimada, administração e projetos.
          </p>
        </div>

        {/* Total Area Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Área Total Construída</span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {simulation.totalArea.toFixed(1)} <span className="text-lg font-bold text-slate-400">m²</span>
          </h3>
          <p className="text-xxs text-slate-400 mt-1.5">
            Soma de todos os cômodos e quantidades planejadas.
          </p>
        </div>

        {/* Target Budget Input Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Meu Limite de Orçamento</span>
            <div className="relative mt-2 rounded-xl shadow-xs">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <span className="text-slate-400 text-sm font-semibold">R$</span>
              </div>
              <input
                type="number"
                value={targetBudget || ''}
                onChange={(e) => onUpdateTargetBudget(parseFloat(e.target.value) || 0)}
                className="block w-full rounded-xl border-slate-200 pl-9 pr-3 py-1.5 text-base font-bold text-slate-800 focus:border-blue-500 focus:ring-blue-500 placeholder:text-slate-300"
                placeholder="Ex: 200000"
              />
            </div>
          </div>
          <p className="text-xxs text-slate-400 mt-2">
            Insira o valor que você tem disponível para podermos guiar sua viabilidade.
          </p>
        </div>
      </div>

      {/* Target Progress Bar */}
      {targetBudget > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 uppercase tracking-wider">
            <span>Uso do Orçamento Disponível</span>
            <span className={percentUsed > 100 ? 'text-red-600' : 'text-slate-800'}>
              {percentUsed.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getProgressColor()}`}
              style={{ width: `${Math.min(100, percentUsed)}%` }}
            />
          </div>
          <div className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs leading-relaxed ${status.color}`}>
            <div className="shrink-0 mt-0.5">{status.icon}</div>
            <div>{status.text}</div>
          </div>
        </div>
      )}

      {/* Cotações Próprias & Orçamentos Manuais */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Calculator className="h-4 w-4 text-blue-600" />
            Cotações Próprias & Valores Manuais
          </h3>
          <p className="text-xxs text-slate-400 mt-1">
            Já possui cotação de algum serviço ou material? Ative o campo correspondente para substituir os valores estimados do mercado.
          </p>
        </div>

        <div className="space-y-3.5 pt-1">
          {/* Materiais */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                checked={overrides.materialCost !== undefined}
                onChange={(e) => {
                  const updated = { ...overrides };
                  if (e.target.checked) {
                    updated.materialCost = Math.round(simulation.materialCost);
                  } else {
                    delete updated.materialCost;
                  }
                  onUpdateOverrides(updated);
                }}
              />
              Materiais de Construção
            </label>
            {overrides.materialCost !== undefined && (
              <div className="relative rounded-lg shadow-2xs max-w-[150px]">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                  <span className="text-slate-400 text-xxs font-bold">R$</span>
                </div>
                <input
                  type="number"
                  value={overrides.materialCost}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    onUpdateOverrides({ ...overrides, materialCost: val });
                  }}
                  className="w-full text-xs font-bold border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 focus:border-blue-500 focus:ring-blue-500 text-right text-slate-800"
                />
              </div>
            )}
          </div>

          {/* Mão de Obra */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                checked={overrides.laborCost !== undefined}
                onChange={(e) => {
                  const updated = { ...overrides };
                  if (e.target.checked) {
                    updated.laborCost = Math.round(simulation.laborCost);
                  } else {
                    delete updated.laborCost;
                  }
                  onUpdateOverrides(updated);
                }}
              />
              Mão de Obra de Construção
            </label>
            {overrides.laborCost !== undefined && (
              <div className="relative rounded-lg shadow-2xs max-w-[150px]">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                  <span className="text-slate-400 text-xxs font-bold">R$</span>
                </div>
                <input
                  type="number"
                  value={overrides.laborCost}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    onUpdateOverrides({ ...overrides, laborCost: val });
                  }}
                  className="w-full text-xs font-bold border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 focus:border-blue-500 focus:ring-blue-500 text-right text-slate-800"
                />
              </div>
            )}
          </div>

          {/* Fundação */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                checked={overrides.foundationCost !== undefined}
                onChange={(e) => {
                  const updated = { ...overrides };
                  if (e.target.checked) {
                    updated.foundationCost = Math.round(simulation.foundationCost);
                  } else {
                    delete updated.foundationCost;
                  }
                  onUpdateOverrides(updated);
                }}
              />
              Fundação / Terraplenagem
            </label>
            {overrides.foundationCost !== undefined && (
              <div className="relative rounded-lg shadow-2xs max-w-[150px]">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                  <span className="text-slate-400 text-xxs font-bold">R$</span>
                </div>
                <input
                  type="number"
                  value={overrides.foundationCost}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    onUpdateOverrides({ ...overrides, foundationCost: val });
                  }}
                  className="w-full text-xs font-bold border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 focus:border-blue-500 focus:ring-blue-500 text-right text-slate-800"
                />
              </div>
            )}
          </div>

          {/* Projetos/Taxas */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                checked={overrides.administrativeAndProjectCost !== undefined}
                onChange={(e) => {
                  const updated = { ...overrides };
                  if (e.target.checked) {
                    updated.administrativeAndProjectCost = Math.round(simulation.administrativeAndProjectCost);
                  } else {
                    delete updated.administrativeAndProjectCost;
                  }
                  onUpdateOverrides(updated);
                }}
              />
              Projetos, Arquitetura & Taxas
            </label>
            {overrides.administrativeAndProjectCost !== undefined && (
              <div className="relative rounded-lg shadow-2xs max-w-[150px]">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                  <span className="text-slate-400 text-xxs font-bold">R$</span>
                </div>
                <input
                  type="number"
                  value={overrides.administrativeAndProjectCost}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    onUpdateOverrides({ ...overrides, administrativeAndProjectCost: val });
                  }}
                  className="w-full text-xs font-bold border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 focus:border-blue-500 focus:ring-blue-500 text-right text-slate-800"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Finish Standard Level Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Escolha o Padrão de Acabamento</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {finishes.map((f) => (
            <button
              key={f.id}
              onClick={() => onSelectFinish(f.id)}
              className={`flex flex-col items-start text-left p-4 rounded-xl border transition-all ${
                selectedFinishId === f.id
                  ? 'border-blue-600 bg-blue-50/10 shadow-xs ring-1 ring-blue-600/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                  selectedFinishId === f.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                }`}>
                  {selectedFinishId === f.id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span className="text-sm font-bold text-slate-800">{f.name}</span>
              </div>
              <p className="mt-1.5 text-xxs text-slate-500 leading-normal flex-1">
                {f.description}
              </p>
              <span className="mt-3 inline-block text-xxs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                Multiplicador: x{f.costMultiplier} {f.addedCostPerM2 !== 0 && `(R$ ${f.addedCostPerM2 > 0 ? '+' : ''}${f.addedCostPerM2}/m²)`}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Roofing Type Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Estrutura de Teto e Cobertura (Descontos)</h3>
        <p className="text-xxs text-slate-400 mb-4">
          Reduza o custo final da obra trocando a laje de concreto tradicional por coberturas leves termoacústicas de alta tecnologia.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {roofings.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelectRoofing(r.id)}
              className={`flex flex-col items-start text-left p-4 rounded-xl border transition-all ${
                selectedRoofingId === r.id
                  ? 'border-blue-600 bg-blue-50/10 shadow-xs ring-1 ring-blue-600/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5 w-full">
                <span className={`h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
                  selectedRoofingId === r.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                }`}>
                  {selectedRoofingId === r.id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span className="text-sm font-bold text-slate-800 flex-1">{r.name}</span>
                {r.costModifierPerM2 < 0 && (
                  <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded shrink-0">
                    Desconto: R$ {Math.abs(r.costModifierPerM2)}/m²
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xxs text-slate-500 leading-normal flex-1">
                {r.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Cost Breakdown Charts (Responsive Stacked Bars) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-5">Detalhamento dos Custos de Construção</h3>
        
        <div className="space-y-4">
          {/* Progress Stack bar */}
          <div className="w-full bg-slate-100 h-6 rounded-lg overflow-hidden flex">
            <div 
              style={{ width: `${(simulation.materialCost / simulation.totalCost) * 100}%` }} 
              className="h-full bg-blue-600 hover:opacity-90 transition-opacity"
              title="Materiais"
            />
            <div 
              style={{ width: `${(simulation.laborCost / simulation.totalCost) * 100}%` }} 
              className="h-full bg-blue-400 hover:opacity-90 transition-opacity"
              title="Mão de Obra"
            />
            <div 
              style={{ width: `${(simulation.foundationCost / simulation.totalCost) * 100}%` }} 
              className="h-full bg-sky-400 hover:opacity-90 transition-opacity"
              title="Fundação"
            />
            <div 
              style={{ width: `${(simulation.administrativeAndProjectCost / simulation.totalCost) * 100}%` }} 
              className="h-full bg-slate-400 hover:opacity-90 transition-opacity"
              title="Administração e Projetos"
            />
            {simulation.extrasCost > 0 && (
              <div 
                style={{ width: `${(simulation.extrasCost / simulation.totalCost) * 100}%` }} 
                className="h-full bg-emerald-500 hover:opacity-90 transition-opacity"
                title="Área de Lazer e Extras"
              />
            )}
            {simulation.includeLotInCost && simulation.lotCost > 0 && (
              <div 
                style={{ width: `${(simulation.lotCost / simulation.totalCost) * 100}%` }} 
                className="h-full bg-amber-500 hover:opacity-90 transition-opacity"
                title="Terreno / Lote"
              />
            )}
          </div>

          {/* Legend Items */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-6 gap-4 pt-2">
            <div className="flex items-start gap-2.5">
              <span className="h-3 w-3 rounded-md bg-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Materiais</span>
                <span className="text-sm font-bold text-slate-800">{formatCurrency(simulation.materialCost)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="h-3 w-3 rounded-md bg-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mão de Obra</span>
                <span className="text-sm font-bold text-slate-800">{formatCurrency(simulation.laborCost)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="h-3 w-3 rounded-md bg-sky-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Fundação Est.</span>
                <span className="text-sm font-bold text-slate-800">{formatCurrency(simulation.foundationCost)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="h-3 w-3 rounded-md bg-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Projetos/Taxas</span>
                <span className="text-sm font-bold text-slate-800">{formatCurrency(simulation.administrativeAndProjectCost)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="h-3 w-3 rounded-md bg-emerald-500 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Extras / Lazer</span>
                <span className="text-sm font-bold text-slate-800">{formatCurrency(simulation.extrasCost || 0)}</span>
              </div>
            </div>

            {simulation.lotArea > 0 && (
              <div className="flex items-start gap-2.5">
                <span className={`h-3 w-3 rounded-md shrink-0 mt-0.5 ${simulation.includeLotInCost ? 'bg-amber-500' : 'bg-amber-200'}`} />
                <div>
                  <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Terreno/Lote</span>
                  <span className="text-sm font-bold text-slate-800 flex flex-col">
                    <span>{formatCurrency(simulation.lotCost)}</span>
                    <span className="text-[9px] font-medium text-slate-400">
                      {simulation.includeLotInCost ? 'Somado' : 'Não somado'}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Active Extras Tags */}
          {simulation.activeExtras && simulation.activeExtras.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Adicionais de Lazer Ativados:</span>
              <div className="flex flex-wrap gap-2">
                {simulation.activeExtras.map((item) => (
                  <span key={item.id} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {item.name}: <strong className="font-bold text-emerald-950">{formatCurrency(item.cost)}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Room Cost Distribution Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-indigo-500" />
          Custo Estimado por Cômodo
        </h3>
        <p className="text-xxs text-slate-400 mb-4 leading-normal">
          Veja a composição financeira individual de cada peça com base em suas configurações de materiais e área útil:
        </p>

        <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto pr-1">
          {simulation.costByRoom.map((roomCost, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 gap-3 hover:bg-slate-50/40 px-1 rounded transition-colors">
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 block truncate">
                  {roomCost.name}
                </span>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span className="text-[9px] font-semibold text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                    {roomCost.area.toFixed(1)} m²
                  </span>
                  {roomCost.floorFinishName && (
                    <span className="text-[9px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                      Piso: {roomCost.floorFinishName}
                    </span>
                  )}
                  {roomCost.wallMethodName && (
                    <span className="text-[9px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                      Parede: {roomCost.wallMethodName}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-slate-700 block">
                  {formatCurrency(roomCost.cost)}
                </span>
                <span className="text-[9px] text-slate-400 font-medium block">
                  ~{simulation.totalCost > 0 ? ((roomCost.cost / simulation.totalCost) * 100).toFixed(1) : '0'}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
