import React from 'react';
import { ConstructionMethod } from '../types';
import { formatCurrency } from '../utils/constructionData';
import { Sparkles, Star, Zap, Trash2, ShieldAlert } from 'lucide-react';

interface ComparisonTableProps {
  methods: ConstructionMethod[];
  selectedMethodId: string;
  onSelectMethod: (id: string) => void;
}

export default function ComparisonTable({ methods, selectedMethodId, onSelectMethod }: ComparisonTableProps) {
  
  const getInsulationBadge = (rating: string) => {
    switch (rating) {
      case 'Excelente': return 'bg-emerald-100 text-emerald-800';
      case 'Bom': return 'bg-blue-100 text-blue-800';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getCostRating = (cost: number) => {
    if (cost < 1800) return 'R$ (Mais Econômico)';
    if (cost <= 2200) return 'R$$ (Econômico)';
    if (cost <= 2450) return 'R$$$ (Moderado)';
    return 'R$$$$ (Alto)';
  };

  const getConstructionSpeed = (speed: string) => {
    switch (speed) {
      case 'Muito Rápido': return '⚡⚡⚡⚡ Muito Rápido';
      case 'Rápido': return '⚡⚡⚡ Rápido';
      case 'Normal': return '⚡⚡ Normal';
      default: return '⚡ Lento';
    }
  };

  return (
    <div id="comparison-table-section" className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-900">Tabela de Comparação Direta</h2>
        <p className="text-sm text-slate-500 mt-1">
          Compare as métricas e decida qual tecnologia atende melhor ao seu orçamento e expectativa de prazo.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Métricas e Características</th>
              {methods.map((m) => (
                <th key={m.id} className={`p-4 min-w-[200px] border-l border-slate-100 ${
                  selectedMethodId === m.id ? 'bg-blue-50/20' : ''
                }`}>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold text-slate-900">{m.name}</span>
                    <button
                      onClick={() => onSelectMethod(m.id)}
                      className={`mt-1.5 w-full py-1 px-3 text-center rounded-lg text-xxs font-bold transition ${
                        selectedMethodId === m.id
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {selectedMethodId === m.id ? 'Selecionado' : 'Selecionar'}
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {/* Cost Column */}
            <tr>
              <td className="p-4 font-bold text-slate-600">Custo de Referência (m²)</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 font-semibold ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  <span className="text-sm font-bold text-slate-800">{formatCurrency(m.averageCostPerM2)}</span>
                  <span className="block text-[10px] text-slate-400 font-medium mt-0.5">
                    {getCostRating(m.averageCostPerM2)}
                  </span>
                </td>
              ))}
            </tr>

            {/* Speed Column */}
            <tr>
              <td className="p-4 font-bold text-slate-600">Velocidade de Obra</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 font-medium ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  {getConstructionSpeed(m.speed)}
                </td>
              ))}
            </tr>

            {/* Thermal Insulation */}
            <tr>
              <td className="p-4 font-bold text-slate-600">Conforto Térmico</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  <span className={`px-2 py-0.5 rounded-full text-xxs font-semibold ${getInsulationBadge(m.thermalInsulation)}`}>
                    {m.thermalInsulation}
                  </span>
                </td>
              ))}
            </tr>

            {/* Acoustic Insulation */}
            <tr>
              <td className="p-4 font-bold text-slate-600">Isolamento Acústico</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  <span className={`px-2 py-0.5 rounded-full text-xxs font-semibold ${getInsulationBadge(m.acousticInsulation)}`}>
                    {m.acousticInsulation}
                  </span>
                </td>
              ))}
            </tr>

            {/* Waste Column */}
            <tr>
              <td className="p-4 font-bold text-slate-600 font-sans">Desperdício de Material</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 font-medium ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  {m.wasteLevel}
                </td>
              ))}
            </tr>

            {/* Sustainability Index */}
            <tr>
              <td className="p-4 font-bold text-slate-600">Sustentabilidade</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 font-medium ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  {m.sustainability}
                </td>
              ))}
            </tr>

            {/* Ideal application */}
            <tr>
              <td className="p-4 font-bold text-slate-600">Indicado para...</td>
              {methods.map((m) => (
                <td key={m.id} className={`p-4 border-l border-slate-100 text-slate-500 leading-relaxed ${
                  selectedMethodId === m.id ? 'bg-blue-50/10' : ''
                }`}>
                  {m.id === 'convencional' && 'Quem tem orçamento flexível e quer facilidade para financiar.'}
                  {m.id === 'steel_frame' && 'Quem prioriza obra limpa, altíssimo conforto e rapidez extrema.'}
                  {m.id === 'eps_isopor' && 'Quem quer economizar ar-condicionado e busca altíssima solidez.'}
                  {m.id === 'madeira_pre' && 'Construções rústicas, chácaras ou quem tem orçamento limitado.'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
