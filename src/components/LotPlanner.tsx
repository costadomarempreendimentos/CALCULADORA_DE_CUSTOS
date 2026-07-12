import React from 'react';
import { LotConfig } from '../types';
import { Compass, Coins, Info, HelpCircle, AlertTriangle, CheckCircle2, Maximize2 } from 'lucide-react';
import { formatCurrency } from '../utils/constructionData';

interface LotPlannerProps {
  lotConfig: LotConfig;
  onUpdateLotConfig: (config: LotConfig) => void;
  houseArea: number;
}

const REGIONAL_LOT_PRESETS = [
  { label: 'Popular / Periferia (R$ 350/m²)', cost: 350 },
  { label: 'Urbano Médio (R$ 800/m²)', cost: 800 },
  { label: 'Bairro Nobre / Condomínio (R$ 1.600/m²)', cost: 1600 },
];

export default function LotPlanner({ lotConfig, onUpdateLotConfig, houseArea }: LotPlannerProps) {
  const lotArea = lotConfig.width * lotConfig.length;
  
  const estimatedCost = lotArea * lotConfig.estimatedCostPerM2;
  const currentLotCost = lotConfig.useManualCost ? lotConfig.manualCost : estimatedCost;
  
  const occupancyRate = lotArea > 0 ? (houseArea / lotArea) * 100 : 0;

  const handleWidthChange = (val: number) => {
    onUpdateLotConfig({ ...lotConfig, width: Math.max(0, val) });
  };

  const handleLengthChange = (val: number) => {
    onUpdateLotConfig({ ...lotConfig, length: Math.max(0, val) });
  };

  const handlePresetSelect = (costPerM2: number) => {
    onUpdateLotConfig({ ...lotConfig, estimatedCostPerM2: costPerM2, useManualCost: false });
  };

  return (
    <div id="lot-planner" className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">1.5. Configurações do Terreno (Lote)</h3>
            <p className="text-xs text-slate-500">Configure as dimensões do terreno para simular a taxa de ocupação e custos integrados.</p>
          </div>
        </div>
      </div>

      {/* Dimensions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Width */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Largura de Frente (m)
          </label>
          <div className="relative rounded-xl shadow-xs">
            <input
              type="number"
              min="1"
              value={lotConfig.width || ''}
              onChange={(e) => handleWidthChange(parseFloat(e.target.value) || 0)}
              className="w-full text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 transition"
              placeholder="Ex: 10"
            />
            <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">metros</span>
          </div>
        </div>

        {/* Length */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Comprimento / Fundos (m)
          </label>
          <div className="relative rounded-xl shadow-xs">
            <input
              type="number"
              min="1"
              value={lotConfig.length || ''}
              onChange={(e) => handleLengthChange(parseFloat(e.target.value) || 0)}
              className="w-full text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 transition"
              placeholder="Ex: 25"
            />
            <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">metros</span>
          </div>
        </div>

        {/* Resulting Area Display */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Área Total do Lote</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-800">{lotArea.toFixed(1)}</span>
            <span className="text-sm font-bold text-slate-500">m²</span>
          </div>
        </div>
      </div>

      {/* Lot Occupancy Rate and Fit Visualizer */}
      {lotArea > 0 && (
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-emerald-600" /> Taxa de Ocupação da Casa:
            </span>
            <span className={`text-sm font-black ${
              occupancyRate > 100 ? 'text-red-600 animate-pulse' : occupancyRate > 70 ? 'text-amber-600' : 'text-emerald-700'
            }`}>
              {occupancyRate.toFixed(1)}% do lote ocupado
            </span>
          </div>

          {/* Graphical Map visualization of House inside Lot */}
          <div className="relative w-full h-24 bg-emerald-100/50 border border-emerald-200 rounded-xl overflow-hidden flex items-center justify-center">
            {/* Lot boundary label */}
            <div className="absolute top-1.5 left-2 text-[9px] font-bold text-emerald-800 uppercase tracking-wider">
              Terreno ({lotConfig.width}m x {lotConfig.length}m) = {lotArea.toFixed(1)}m²
            </div>

            {/* Simulated house card inside */}
            {occupancyRate <= 100 ? (
              <div 
                style={{ width: `${Math.max(15, Math.min(95, occupancyRate))}%`, height: '65%' }}
                className="bg-white border-2 border-dashed border-blue-500 rounded-lg flex items-center justify-center p-2 transition-all duration-300 shadow-xs relative mt-3"
              >
                <div className="text-center">
                  <span className="block text-[10px] font-extrabold text-blue-700">Casa Planejada</span>
                  <span className="block text-[9px] font-bold text-slate-500 leading-none">{houseArea.toFixed(1)} m²</span>
                </div>
                <div className="absolute bottom-1 right-2 text-[8px] font-semibold text-blue-400">
                  Sobram {(lotArea - houseArea).toFixed(1)}m² de quintal
                </div>
              </div>
            ) : (
              <div className="w-[95%] h-[75%] bg-red-50 border-2 border-red-500 rounded-lg flex items-center justify-center p-2 text-center shadow-xs">
                <div>
                  <span className="block text-xs font-black text-red-600 uppercase">Casa maior que o terreno!</span>
                  <span className="block text-[10px] font-semibold text-slate-600">A área construída ({houseArea.toFixed(1)}m²) excede os {lotArea.toFixed(1)}m² do lote.</span>
                </div>
              </div>
            )}
          </div>

          {/* Feedback guidelines */}
          <div className="text-xs">
            {occupancyRate > 100 ? (
              <div className="flex gap-2 text-red-700 bg-red-50 p-2.5 rounded-xl border border-red-100">
                <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Atenção Crítica:</strong> A casa projetada excede o tamanho físico do terreno. Considere reduzir cômodos ou simular uma casa de 2 pavimentos (sobrado) para manter o m² construído menor no térreo.
                </p>
              </div>
            ) : occupancyRate > 70 ? (
              <div className="flex gap-2 text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Limite de Conforto:</strong> Uma taxa de ocupação acima de 70% deixa pouca área permeável para recuo, garagem ou quintal. Verifique a legislação de zoneamento do seu município para evitar multas.
                </p>
              </div>
            ) : (
              <div className="flex gap-2 text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Proporção Excelente!</strong> Com {occupancyRate.toFixed(1)}% de taxa de ocupação, você dispõe de ótimos recuos laterais, espaço para garagem e {(lotArea - houseArea).toFixed(1)}m² livres para jardim ou área gourmet de lazer.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lot cost simulator */}
      <div className="border-t border-slate-100 pt-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Coins className="h-4 w-4 text-emerald-600" /> Simulação de Custos do Terreno
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={lotConfig.includeInTotal}
              onChange={(e) => onUpdateLotConfig({ ...lotConfig, includeInTotal: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs font-bold text-slate-700">Somar terreno no Custo Total da Obra</span>
          </label>
        </div>

        {/* Manual Budget vs Market search checkbox */}
        <div className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="radio"
              name="landCostMethod"
              checked={!lotConfig.useManualCost}
              onChange={() => onUpdateLotConfig({ ...lotConfig, useManualCost: false })}
              className="h-3.5 w-3.5 text-emerald-600 focus:ring-emerald-500 border-slate-300"
            />
            Estimar preço médio do m² regional
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="radio"
              name="landCostMethod"
              checked={lotConfig.useManualCost}
              onChange={() => onUpdateLotConfig({ ...lotConfig, useManualCost: true })}
              className="h-3.5 w-3.5 text-emerald-600 focus:ring-emerald-500 border-slate-300"
            />
            Preencher com orçamento próprio (cotação de lote que tenho)
          </label>
        </div>

        {lotConfig.useManualCost ? (
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Valor de Compra / Avaliação do Lote (R$)
            </label>
            <div className="relative rounded-xl shadow-xs max-w-sm">
              <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400">R$</span>
              <input
                type="number"
                min="0"
                value={lotConfig.manualCost || ''}
                onChange={(e) => onUpdateLotConfig({ ...lotConfig, manualCost: parseFloat(e.target.value) || 0 })}
                className="w-full text-sm font-bold text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-200 focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl pl-9 pr-4 py-2.5 transition"
                placeholder="Ex: 120000"
              />
            </div>
            <p className="text-[10px] text-slate-400 font-semibold mt-1.5">Insira o preço real ou pretendido do terreno. Equivalente a R$ {lotArea > 0 ? (lotConfig.manualCost / lotArea).toFixed(2) : 0}/m².</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Padrão / Custo por m² do Terreno
              </label>
              
              {/* Presets Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {REGIONAL_LOT_PRESETS.map((preset) => {
                  const isSelected = !lotConfig.useManualCost && lotConfig.estimatedCostPerM2 === preset.cost;
                  return (
                    <button
                      key={preset.cost}
                      type="button"
                      onClick={() => handlePresetSelect(preset.cost)}
                      className={`text-left p-2.5 rounded-xl border text-xs transition flex flex-col justify-between ${
                        isSelected 
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold' 
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="block font-medium">{preset.label.split(' (')[0]}</span>
                      <span className={`block font-bold mt-1 text-xs ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`}>
                        R$ {preset.cost}/m²
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Manual M2 slider input */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Personalizar custo do m² de terra:</span>
                <span className="text-emerald-700">R$ {lotConfig.estimatedCostPerM2}/m²</span>
              </div>
              <input
                type="range"
                min="100"
                max="3000"
                step="50"
                value={lotConfig.estimatedCostPerM2}
                onChange={(e) => onUpdateLotConfig({ ...lotConfig, estimatedCostPerM2: parseInt(e.target.value) || 350, useManualCost: false })}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>R$ 100/m²</span>
                <span>R$ 1.500/m²</span>
                <span>R$ 3.000/m²</span>
              </div>
            </div>

            <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 flex justify-between items-center">
              <span className="text-xs font-semibold text-emerald-800">Custo do Terreno Estimado:</span>
              <strong className="text-sm font-black text-emerald-900">{formatCurrency(estimatedCost)}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Info Warning */}
      <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-3.5 flex gap-2 text-xs text-blue-800">
        <Info className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
        <p className="leading-relaxed font-medium">
          Dica: A localização do lote dita o Custo Unitário Básico (CUB). Terrenos muito inclinados exigem mais movimentação de terra (cortes/aterros) e fundações profundas reforçadas, encarecendo a obra em até 15%.
        </p>
      </div>
    </div>
  );
}
