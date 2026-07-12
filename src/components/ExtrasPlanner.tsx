import React, { useState } from 'react';
import { ExtraItem } from '../types';
import { getExtraEstimatedCost, formatCurrency } from '../utils/constructionData';
import { Plus, Trash2, Sun, Waves, Flame, Sparkles, Check, DollarSign, HelpCircle, AlertCircle } from 'lucide-react';

interface ExtrasPlannerProps {
  extras: ExtraItem[];
  onUpdateExtras: (extras: ExtraItem[]) => void;
}

export default function ExtrasPlanner({ extras, onUpdateExtras }: ExtrasPlannerProps) {
  const [customName, setCustomName] = useState('');
  const [customCost, setCustomCost] = useState('5000');
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Toggle enable/disable of an extra
  const handleToggleExtra = (id: string) => {
    const updated = extras.map(item => {
      if (item.id === id) {
        const nextEnabled = !item.enabled;
        return { ...item, enabled: nextEnabled };
      }
      return item;
    });
    onUpdateExtras(updated);
  };

  // Update details or size, and recalculate estimated cost
  const handleUpdateExtraParams = (id: string, updates: Partial<ExtraItem>) => {
    const updated = extras.map(item => {
      if (item.id === id) {
        const merged = { ...item, ...updates };
        // Recalculate estimated cost if size or details changed
        if (merged.type !== 'custom') {
          merged.estimatedCost = getExtraEstimatedCost(merged.type, merged.size || 15, merged.details || 'padrao');
        }
        return merged;
      }
      return item;
    });
    onUpdateExtras(updated);
  };

  // Add a brand new custom extra
  const handleAddCustomExtra = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const costVal = parseFloat(customCost) || 0;
    const newExtra: ExtraItem = {
      id: `custom_${Date.now()}`,
      name: customName.trim(),
      type: 'custom',
      enabled: true,
      estimatedCost: costVal,
      useManualCost: true,
      manualCost: costVal,
      details: 'custom'
    };

    onUpdateExtras([...extras, newExtra]);
    setCustomName('');
    setCustomCost('5000');
    setShowCustomForm(false);
  };

  // Remove a custom extra
  const handleRemoveExtra = (id: string) => {
    onUpdateExtras(extras.filter(item => item.id !== id));
  };

  // Helper to get nice icons
  const getExtraIcon = (type: string) => {
    switch (type) {
      case 'piscina':
        return <Waves className="h-5 w-5 text-blue-500" />;
      case 'aquecimento_solar':
        return <Sun className="h-5 w-5 text-amber-500" />;
      case 'aquecimento_piscina':
        return <Flame className="h-5 w-5 text-orange-500 animate-pulse" />;
      case 'churrasqueira':
        return <Flame className="h-5 w-5 text-red-500" />;
      default:
        return <Sparkles className="h-5 w-5 text-indigo-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Opcionais, Lazer & Conforto (Extras)</h2>
          <p className="text-sm text-slate-500">
            Adicione itens de alto valor para simular o custo real de moradia com lazer integrado.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {extras.map((item) => {
          return (
            <div
              key={item.id}
              className={`border rounded-2xl p-4 sm:p-5 transition-all duration-200 ${
                item.enabled
                  ? 'border-blue-200 bg-blue-50/20 shadow-xxs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              {/* Top Row: Title, Icon, Toggle */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl border ${
                    item.enabled 
                      ? 'bg-blue-50 border-blue-100 text-blue-600' 
                      : 'bg-slate-50 border-slate-100 text-slate-400'
                  }`}>
                    {getExtraIcon(item.type)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{item.name}</h3>
                    <p className="text-xxs text-slate-400 font-medium uppercase mt-0.5 tracking-wider">
                      {item.type === 'custom' ? 'Adicional Customizado' : item.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Enabled Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => handleToggleExtra(item.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      item.enabled ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        item.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  {item.type === 'custom' && (
                    <button
                      type="button"
                      onClick={() => handleRemoveExtra(item.id)}
                      className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                      title="Excluir adicional"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Collapsible config drawer for active items */}
              {item.enabled && (
                <div className="mt-4 pt-4 border-t border-slate-100/80 space-y-4 text-left animate-fade-in">
                  
                  {/* Select parameters if not custom */}
                  {item.type === 'piscina' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Tipo de Construção da Piscina
                        </label>
                        <select
                          value={item.details || 'fibra'}
                          onChange={(e) => handleUpdateExtraParams(item.id, { details: e.target.value })}
                          className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="fibra">Fibra de Vidro (Mais rápida / Econômica)</option>
                          <option value="vinil">Revestimento Vinil (Versátil / Médio Custo)</option>
                          <option value="alvenaria">Alvenaria / Pastilha (Robusta / Alto Custo)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Tamanho da Raia / Espelho d'água ({item.size} m²)
                        </label>
                        <input
                          type="range"
                          min="8"
                          max="50"
                          step="2"
                          value={item.size || 18}
                          onChange={(e) => handleUpdateExtraParams(item.id, { size: parseInt(e.target.value) })}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-3"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
                          <span>8m² (Pequena)</span>
                          <span>{item.size}m²</span>
                          <span>50m² (Grande)</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {item.type === 'aquecimento_solar' && (
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Tecnologia de Aquecimento Residencial
                        </label>
                        <select
                          value={item.details || 'padrao'}
                          onChange={(e) => handleUpdateExtraParams(item.id, { details: e.target.value })}
                          className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="padrao">Placas Planas tradicionais (Até 4 banheiros)</option>
                          <option value="premium">Tubos a Vácuo de alta eficiência (Grandes volumes)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {item.type === 'aquecimento_piscina' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Área da Piscina para Dimensionar ({item.size} m²)
                        </label>
                        <input
                          type="range"
                          min="8"
                          max="50"
                          step="2"
                          value={item.size || 18}
                          onChange={(e) => handleUpdateExtraParams(item.id, { size: parseInt(e.target.value) })}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500 mt-3"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
                          <span>8m²</span>
                          <span>{item.size}m²</span>
                          <span>50m²</span>
                        </div>
                      </div>
                      <div className="flex items-center text-slate-500 text-xxs leading-normal bg-amber-50/50 border border-amber-100 p-2.5 rounded-xl">
                        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mr-1.5" />
                        O sistema dimensiona o número de placas coletoras pretas com base na área da piscina.
                      </div>
                    </div>
                  )}

                  {item.type === 'churrasqueira' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Estilo do Espaço Gourmet
                        </label>
                        <select
                          value={item.details || 'gourmet'}
                          onChange={(e) => handleUpdateExtraParams(item.id, { details: e.target.value })}
                          className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="pre_moldada">Churrasqueira Pré-moldada simples no canto</option>
                          <option value="gourmet">Espaço Gourmet Moderno (Bancada + Coifa Inox)</option>
                          <option value="completa">Área Rústica Completa (Churrasqueira + Forno a Lenha)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Tamanho da Área Gourmet ({item.size} m²)
                        </label>
                        <input
                          type="range"
                          min="6"
                          max="40"
                          step="2"
                          value={item.size || 15}
                          onChange={(e) => handleUpdateExtraParams(item.id, { size: parseInt(e.target.value) })}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500 mt-3"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
                          <span>6m²</span>
                          <span>{item.size}m²</span>
                          <span>40m²</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pricing Toggle: System estimate vs manual quote */}
                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 sm:p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Origem do Orçamento</span>
                        <p className="text-[10px] text-slate-400">Escolha estimativa do mercado ou sua própria cotação.</p>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-200 p-0.5 rounded-lg text-xxs font-bold">
                        <button
                          type="button"
                          onClick={() => handleUpdateExtraParams(item.id, { useManualCost: false })}
                          className={`px-2.5 py-1 rounded-md transition ${
                            !item.useManualCost
                              ? 'bg-white text-slate-800 shadow-xxs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Estimativa Sistema
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateExtraParams(item.id, { useManualCost: true })}
                          className={`px-2.5 py-1 rounded-md transition ${
                            item.useManualCost
                              ? 'bg-white text-slate-800 shadow-xxs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Cotação Própria
                        </button>
                      </div>
                    </div>

                    {/* Display and controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-200/50">
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold block">Valor Considerado:</span>
                        <span className="text-sm font-extrabold text-slate-800">
                          {formatCurrency(item.useManualCost ? (item.manualCost || 0) : item.estimatedCost)}
                        </span>
                      </div>

                      {item.useManualCost ? (
                        <div className="relative rounded-lg shadow-xxs max-w-[150px] w-full">
                          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                            <span className="text-slate-400 text-xs font-semibold">R$</span>
                          </div>
                          <input
                            type="number"
                            value={item.manualCost || ''}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              handleUpdateExtraParams(item.id, { manualCost: isNaN(val) ? undefined : val });
                            }}
                            placeholder="Ex: 15000"
                            className="block w-full rounded-lg border-slate-200 pl-8 pr-2.5 py-1 text-xs font-extrabold text-slate-800 bg-white focus:border-blue-500 focus:ring-blue-500"
                          />
                        </div>
                      ) : (
                        <span className="text-xxs text-slate-400 italic">
                          Calculado pelo sistema baseando-se no tamanho e tipo.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Button to show custom extra form */}
      {!showCustomForm ? (
        <button
          type="button"
          onClick={() => setShowCustomForm(true)}
          className="w-full py-2.5 border border-dashed border-slate-300 rounded-2xl text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/10 transition-all font-bold text-xs flex items-center justify-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> Criar Outro Adicional Customizado (Deck, Paisagismo, etc.)
        </button>
      ) : (
        <form onSubmit={handleAddCustomExtra} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5 text-left animate-fade-in">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-500" /> Novo Adicional Personalizado
            </h4>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="text-slate-400 hover:text-slate-600 text-xxs font-bold uppercase"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Nome do Adicional
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Deck de Madeira tratada, Paisagismo, Solar fotovoltaico"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Valor do Orçamento / Cotação (R$)
              </label>
              <div className="relative rounded-lg shadow-xxs">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <span className="text-slate-400 text-xs font-semibold">R$</span>
                </div>
                <input
                  type="number"
                  required
                  min="0"
                  value={customCost}
                  onChange={(e) => setCustomCost(e.target.value)}
                  className="w-full text-xs font-bold border border-slate-200 pl-8 pr-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-colors"
          >
            Adicionar ao Projeto
          </button>
        </form>
      )}
    </div>
  );
}
