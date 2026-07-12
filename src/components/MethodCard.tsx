import React, { useState } from 'react';
import { ConstructionMethod } from '../types';
import { ShieldCheck, Flame, Gauge, Sparkles, AlertTriangle, Edit2, Check, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../utils/constructionData';

interface MethodCardProps {
  method: ConstructionMethod;
  isSelected: boolean;
  onSelect: () => void;
  onUpdateCost: (newCost: number) => void;
}

export default function MethodCard({ method, isSelected, onSelect, onUpdateCost }: MethodCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(method.averageCostPerM2.toString());
  const [showDetails, setShowDetails] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(editValue);
    if (!isNaN(val) && val > 0) {
      onUpdateCost(val);
      setIsEditing(false);
    }
  };

  const badgeColor = (val: string) => {
    if (['Excelente', 'Muito Rápido', 'Quase Zero', 'Baixo'].includes(val)) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (['Bom', 'Rápido', 'Médio', 'Média', 'Baixa'].includes(val)) return 'bg-blue-50 text-blue-700 border-blue-100';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div
      id={`method-card-${method.id}`}
      className={`group relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden ${
        isSelected
          ? 'border-blue-600 bg-blue-50/10 shadow-sm ring-1 ring-blue-600/20'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Selection Header */}
      <div 
        onClick={onSelect}
        className="flex items-start justify-between p-6 cursor-pointer"
      >
        <div className="flex-1 pr-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
              {method.name}
            </h3>
            {isSelected && (
              <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                Selecionado
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
            {method.tagline}
          </p>
        </div>

        <div className="flex items-center justify-center">
          <div className={`h-6 w-6 rounded-full border flex items-center justify-center transition-all ${
            isSelected 
              ? 'border-blue-600 bg-blue-600 text-white' 
              : 'border-slate-300 bg-white group-hover:border-slate-400'
          }`}>
            {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
          </div>
        </div>
      </div>

      {/* Cost & Quick Stats */}
      <div className="px-6 pb-5 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 rounded-xl p-4">
          <div>
            <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider">Custo do m²</span>
            {isEditing ? (
              <form onSubmit={handleSave} className="flex items-center gap-2 mt-1" onClick={(e) => e.stopPropagation()}>
                <div className="relative rounded-md shadow-sm max-w-[140px]">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2">
                    <span className="text-slate-500 text-xs font-medium">R$</span>
                  </div>
                  <input
                    type="number"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="block w-full rounded-lg border-slate-300 pl-7 pr-2 py-1 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="0"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                  title="Salvar"
                >
                  <Check className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xl font-bold text-slate-800">
                  {formatCurrency(method.averageCostPerM2)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditing(true);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition"
                  title="Ajustar Custo m²"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <div className="text-center">
              <span className="block text-xxs font-medium text-slate-400 uppercase tracking-wider">Materiais</span>
              <span className="text-sm font-semibold text-slate-700">{method.materialCostPercentage}%</span>
            </div>
            <div className="text-center border-l border-slate-200 pl-3">
              <span className="block text-xxs font-medium text-slate-400 uppercase tracking-wider">Mão de Obra</span>
              <span className="text-sm font-semibold text-slate-700">{method.laborCostPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Specifications Badges */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-slate-100 p-2">
            <span className="text-slate-400">Isolamento Térmico:</span>
            <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeColor(method.thermalInsulation)}`}>
              {method.thermalInsulation}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-100 p-2">
            <span className="text-slate-400">Velocidade:</span>
            <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeColor(method.speed)}`}>
              {method.speed}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-100 p-2">
            <span className="text-slate-400">Desperdício:</span>
            <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeColor(method.wasteLevel)}`}>
              {method.wasteLevel}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-100 p-2">
            <span className="text-slate-400">Sustentabilidade:</span>
            <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeColor(method.sustainability)}`}>
              {method.sustainability}
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Pros/Cons */}
      <div className="flex-1 bg-slate-50/50 p-4 flex flex-col justify-between">
        {showDetails ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              {method.description}
            </p>
            <div>
              <h4 className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Vantagens
              </h4>
              <ul className="space-y-1">
                {method.pros.map((pro, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start gap-1">
                    <span className="text-emerald-500 font-bold select-none">•</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> Desvantagens
              </h4>
              <ul className="space-y-1">
                {method.cons.map((con, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start gap-1">
                    <span className="text-amber-500 font-bold select-none">•</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic line-clamp-2">
            {method.description}
          </p>
        )}

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="mt-4 w-full inline-flex items-center justify-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 py-1"
        >
          {showDetails ? 'Ver menos detalhes' : 'Ver vantagens e desvantagens'}
          <ArrowRight className={`h-3 w-3 transform transition-transform ${showDetails ? '-rotate-90' : 'rotate-0'}`} />
        </button>
      </div>
    </div>
  );
}
