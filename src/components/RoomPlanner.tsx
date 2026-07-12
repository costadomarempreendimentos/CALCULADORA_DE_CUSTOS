import React, { useState } from 'react';
import { Room } from '../types';
import { ROOM_TEMPLATES, FLOOR_FINISH_OPTIONS, ROOM_WALL_OPTIONS } from '../utils/constructionData';
import { Plus, Minus, Trash2, Home, Bed, Coffee, HelpCircle, LayoutGrid, Check, Settings2 } from 'lucide-react';

interface RoomPlannerProps {
  rooms: Room[];
  onAddRoom: (room: Omit<Room, 'id'>) => void;
  onUpdateRoom: (id: string, updated: Partial<Room>) => void;
  onRemoveRoom: (id: string) => void;
  onResetToDefault: () => void;
}

export default function RoomPlanner({
  rooms,
  onAddRoom,
  onUpdateRoom,
  onRemoveRoom,
  onResetToDefault,
}: RoomPlannerProps) {
  const [customName, setCustomName] = useState('');
  const [customArea, setCustomArea] = useState('12');
  const [customCategory, setCustomCategory] = useState<'social' | 'private' | 'service' | 'other'>('private');
  const [expandedRoomId, setExpandedRoomId] = useState<string | null>(null);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const area = parseFloat(customArea);
    if (isNaN(area) || area <= 0) return;

    onAddRoom({
      name: customName.trim(),
      area,
      category: customCategory,
      quantity: 1,
    });
    setCustomName('');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'private':
        return <Bed className="h-4 w-4 text-rose-500" />;
      case 'social':
        return <Home className="h-4 w-4 text-blue-500" />;
      case 'service':
        return <Coffee className="h-4 w-4 text-amber-500" />;
      default:
        return <LayoutGrid className="h-4 w-4 text-slate-500" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'private': return 'Privativa (Quartos/Suítes)';
      case 'social': return 'Social (Salas/Cozinha)';
      case 'service': return 'Serviço (Banh/Lavand)';
      default: return 'Outros (Garagem/Hall)';
    }
  };

  return (
    <div id="room-planner" className="space-y-6">
      {/* Header and default preset trigger */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Planejador de Cômodos</h2>
          <p className="text-sm text-slate-500">Defina os cômodos da sua casa e o tamanho de cada um para simular a metragem total.</p>
        </div>
        <button
          onClick={onResetToDefault}
          className="text-xs font-semibold text-slate-600 hover:text-blue-600 border border-slate-200 hover:border-blue-200 px-3 py-1.5 rounded-lg transition bg-white"
        >
          Carregar Exemplo Padrão
        </button>
      </div>

      {/* Quick Add Templates */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Modelos Rápidos (Clique para adicionar)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {ROOM_TEMPLATES.map((tpl, i) => (
            <button
              key={i}
              onClick={() => onAddRoom(tpl)}
              className="flex flex-col items-start p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-xs text-left transition group"
            >
              <div className="flex items-center gap-1.5 mb-1">
                {getCategoryIcon(tpl.category)}
                <span className="text-xxs font-semibold text-slate-400 uppercase">
                  {tpl.area} m²
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                {tpl.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Room Table / List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {rooms.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <LayoutGrid className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium">Nenhum cômodo adicionado ainda.</p>
            <p className="text-xs text-slate-400 mt-1">Adicione usando os modelos acima ou o formulário abaixo.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
            {rooms.map((room) => {
              const isExpanded = expandedRoomId === room.id;
              const hasCustomFloor = room.floorFinishId && room.floorFinishId !== 'default';
              const hasCustomWall = room.wallMethodId && room.wallMethodId !== 'default';
              
              const activeFloor = FLOOR_FINISH_OPTIONS.find(f => f.id === room.floorFinishId);
              const activeWall = ROOM_WALL_OPTIONS.find(w => w.id === room.wallMethodId);

              return (
                <div key={room.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/20 transition">
                  {/* Room Row */}
                  <div className="flex flex-wrap items-center justify-between p-4 gap-4">
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        {getCategoryIcon(room.category)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={room.name}
                            onChange={(e) => onUpdateRoom(room.id, { name: e.target.value })}
                            className="text-sm font-semibold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none transition-colors py-0.5"
                          />
                          {hasCustomFloor && (
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 uppercase tracking-wider">
                              Piso: {activeFloor?.name.split(' ')[0]}
                            </span>
                          )}
                          {hasCustomWall && (
                            <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-wider">
                              Parede: {activeWall?.name.split(' ')[0]}
                            </span>
                          )}
                        </div>
                        <span className="block text-xxs text-slate-400 mt-0.5 uppercase tracking-wider font-medium">
                          {getCategoryLabel(room.category)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6 ml-auto sm:ml-0">
                      {/* Area input */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400 font-medium hidden sm:inline">Tamanho:</span>
                        <div className="relative rounded-md shadow-xs max-w-[80px]">
                          <input
                            type="number"
                            value={room.area}
                            min="1"
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              if (!isNaN(val) && val >= 0) {
                                onUpdateRoom(room.id, { area: val });
                              }
                            }}
                            className="block w-full rounded-lg border-slate-200 pr-6 pl-2 py-1 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:ring-blue-500"
                          />
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                            <span className="text-slate-400 text-xxs font-medium">m²</span>
                          </div>
                        </div>
                      </div>

                      {/* Quantity adjustment */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400 font-medium hidden sm:inline">Qtd:</span>
                        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateRoom(room.id, { quantity: Math.max(1, room.quantity - 1) })}
                            className="p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-slate-800 min-w-[20px] text-center">
                            {room.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateRoom(room.id, { quantity: room.quantity + 1 })}
                            className="p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Room Total Area Indicator */}
                      <div className="w-16 text-right hidden sm:block">
                        <span className="text-xs font-semibold text-slate-500">Total:</span>
                        <span className="block text-sm font-bold text-slate-800">
                          {(room.area * room.quantity).toFixed(1)} m²
                        </span>
                      </div>

                      {/* Gear Button for Room Settings */}
                      <button
                        type="button"
                        onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                        className={`p-1.5 rounded-lg border transition ${
                          isExpanded
                            ? 'bg-blue-50 text-blue-600 border-blue-200 shadow-xxs'
                            : (hasCustomFloor || hasCustomWall)
                              ? 'bg-amber-50 text-amber-600 border-amber-200'
                              : 'text-slate-400 border-transparent hover:bg-slate-100 hover:text-slate-700'
                        }`}
                        title="Personalizar materiais deste cômodo (piso, paredes)"
                      >
                        <Settings2 className="h-4 w-4" />
                      </button>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => onRemoveRoom(room.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50/80 transition"
                        title="Remover cômodo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Collapsible customizer drawer */}
                  {isExpanded && (
                    <div className="bg-slate-50/80 border-t border-slate-100 px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-left animate-fade-in">
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-xxs">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Acabamento do Piso para esta Peça
                        </label>
                        <select
                          value={room.floorFinishId || 'default'}
                          onChange={(e) => onUpdateRoom(room.id, { floorFinishId: e.target.value })}
                          className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          {FLOOR_FINISH_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name} {opt.costModifierPerM2 !== 0 ? `(${opt.costModifierPerM2 > 0 ? '+' : ''} R$ ${opt.costModifierPerM2}/m²)` : ''}
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-slate-400 mt-1.5 leading-normal">
                          {FLOOR_FINISH_OPTIONS.find(o => o.id === (room.floorFinishId || 'default'))?.description}
                        </p>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-xxs">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          Estrutura / Método de Parede para esta Peça
                        </label>
                        <select
                          value={room.wallMethodId || 'default'}
                          onChange={(e) => onUpdateRoom(room.id, { wallMethodId: e.target.value })}
                          className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          {ROOM_WALL_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name}
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-slate-400 mt-1.5 leading-normal">
                          {ROOM_WALL_OPTIONS.find(o => o.id === (room.wallMethodId || 'default'))?.description}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Custom Room Form */}
      <form onSubmit={handleAddCustom} className="flex flex-wrap items-end gap-3 bg-slate-50/50 p-4 border border-slate-100 rounded-2xl">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nome do Cômodo Customizado</label>
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Ex: Closet, Escritório, Hall"
            className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="w-[100px]">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Tamanho (m²)</label>
          <input
            type="number"
            value={customArea}
            onChange={(e) => setCustomArea(e.target.value)}
            min="1"
            className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="w-[160px]">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Categoria</label>
          <select
            value={customCategory}
            onChange={(e: any) => setCustomCategory(e.target.value)}
            className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="private">Privativa (Quarto)</option>
            <option value="social">Social (Sala/Cozinha)</option>
            <option value="service">Serviço (W.C/Lavar)</option>
            <option value="other">Outros (Garagem)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={!customName.trim()}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition disabled:opacity-40 disabled:pointer-events-none"
        >
          <Plus className="h-4 w-4" /> Adicionar Cômodo
        </button>
      </form>
    </div>
  );
}
