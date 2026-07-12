import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Room, BudgetOverrides, ExtraItem, LotConfig } from '../types';
import { Sparkles, Send, Trash2, Globe, ArrowRight, BrainCircuit, CheckCircle2, AlertTriangle, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIConsultantProps {
  rooms: Room[];
  selectedMethodName: string;
  finishLevelName: string;
  targetBudget: number;
  totalCost: number;
  totalArea: number;
  overrides: BudgetOverrides;
  roofingName: string;
  extras: ExtraItem[];
  lotConfig?: LotConfig;
}

export default function AIConsultant({
  rooms,
  selectedMethodName,
  finishLevelName,
  targetBudget,
  totalCost,
  totalArea,
  overrides,
  roofingName,
  extras,
  lotConfig,
}: AIConsultantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sources, setSources] = useState<{ title: string; url: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent, customMsg?: string) => {
    if (e) e.preventDefault();
    const userText = customMsg || input.trim();
    if (!userText) return;

    if (!customMsg) setInput('');

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          chatHistory: messages,
          rooms,
          selectedMethod: selectedMethodName,
          finishLevel: finishLevelName,
          targetBudget,
          totalCost,
          totalArea,
          overrides,
          roofingName,
          extras,
          lotConfig,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'ai',
            text: data.text,
            timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        if (data.sources && data.sources.length > 0) {
          setSources(data.sources);
        }
      } else {
        throw new Error(data.error || 'Erro desconhecido');
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `⚠️ **Ops! Ocorreu um erro ao conectar com o engenheiro de IA:**\n\n${error.message || 'Verifique se o servidor está ativo e se a chave de API está configurada nos segredos do AI Studio.'}`,
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateReport = async () => {
    setIsLoading(true);
    setMessages([]);
    setSources([]);

    // Pre-insert a nice initial system notification
    const systemIntro: ChatMessage = {
      id: 'intro',
      sender: 'ai',
      text: '🔄 *Pesquisando na internet referências de custo m² atualizadas para Alvenaria, Steel Frame, EPS e Madeira Pré-fabricada... Gerando relatório técnico de engenharia civil personalizado para seu plano...*',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([systemIntro]);

    try {
      const response = await fetch('/api/analyze-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rooms,
          selectedMethod: selectedMethodName,
          finishLevel: finishLevelName,
          targetBudget,
          totalCost,
          totalArea,
          overrides,
          roofingName,
          extras,
          lotConfig,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        // Replace the placeholder with the real comprehensive report
        setMessages([
          {
            id: Date.now().toString(),
            sender: 'ai',
            text: data.text,
            timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        if (data.sources && data.sources.length > 0) {
          setSources(data.sources);
        }
      } else {
        throw new Error(data.error || 'Erro desconhecido');
      }
    } catch (error: any) {
      setMessages([
        {
          id: Date.now().toString(),
          sender: 'ai',
          text: `⚠️ **Falha ao gerar relatório de viabilidade:**\n\n${error.message || 'Houve um erro de rede ou de chave de API. Por favor, reinicie o servidor de desenvolvimento ou configure sua chave.'}`,
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSources([]);
  };

  return (
    <div id="ai-consultant" className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-[650px] shadow-xs">
      {/* Consultant Header */}
      <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/25 flex items-center justify-center border border-blue-500/30">
            <BrainCircuit className="h-5 w-5 text-blue-400 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              Consultor de Obras IA
              <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-3xs font-medium text-emerald-300">
                Online com Google Search
              </span>
            </h2>
            <p className="text-xxs text-slate-400">Esclareça dúvidas técnicas e compare preços em tempo real</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Limpar Conversa"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main chat stream or trigger panel */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto space-y-6">
            <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Precisa de ajuda para baratear a obra?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Nossa IA utiliza o <strong>Google Search</strong> para pesquisar preços atuais de materiais de construção no Brasil. Podemos analisar seus cômodos planejados e dar uma avaliação técnica completa!
              </p>
            </div>

            <div className="w-full space-y-2">
              <button
                onClick={generateReport}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3 px-4 rounded-xl transition shadow-xs"
              >
                <BrainCircuit className="h-4 w-4" /> Gerar Relatório de Viabilidade IA
              </button>

              <div className="text-slate-400 text-xxs font-semibold uppercase tracking-wider text-center my-3">Ou pergunte algo diretamente</div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <button
                  onClick={() => handleSend(undefined, 'Quais são as principais desvantagens de construir com paredes de EPS/isopor?')}
                  className="p-3 bg-white border border-slate-200 rounded-xl text-xxs text-slate-600 hover:border-blue-400 hover:text-blue-600 transition"
                >
                  "Desvantagens do EPS?"
                </button>
                <button
                  onClick={() => handleSend(undefined, 'Como funciona a fundação de uma casa de madeira pré-fabricada? É mais barata?')}
                  className="p-3 bg-white border border-slate-200 rounded-xl text-xxs text-slate-600 hover:border-blue-400 hover:text-blue-600 transition"
                >
                  "Fundação da madeira?"
                </button>
                <button
                  onClick={() => handleSend(undefined, 'Qual o preço médio atualizado do m² do Steel Frame em SP ou interior em 2026?')}
                  className="p-3 bg-white border border-slate-200 rounded-xl text-xxs text-slate-600 hover:border-blue-400 hover:text-blue-600 transition"
                >
                  "Preço m² Steel Frame?"
                </button>
                <button
                  onClick={() => handleSend(undefined, 'Me dê 5 dicas simples e práticas para baratear o custo de uma obra tradicional de alvenaria.')}
                  className="p-3 bg-white border border-slate-200 rounded-xl text-xxs text-slate-600 hover:border-blue-400 hover:text-blue-600 transition"
                >
                  "5 Dicas para baratear"
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl p-4 shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  <div className="flex items-center justify-between mb-1.5 border-b border-dashed pb-1 border-slate-100/20 text-3xs font-bold uppercase tracking-wider opacity-65">
                    <span>{msg.sender === 'user' ? 'Você' : 'Engenheiro IA'}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  
                  {/* Markdown Renderer with custom styling classes */}
                  <div className="prose prose-xs max-w-none text-xs leading-relaxed space-y-2 prose-p:my-1 prose-ul:list-disc prose-ul:pl-4 prose-ol:list-decimal prose-ol:pl-4">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Loading Skeleton */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 max-w-[80%] space-y-2">
                  <div className="flex items-center gap-1.5 text-xxs font-bold uppercase tracking-wider text-slate-400">
                    <Globe className="h-3.5 w-3.5 text-blue-500 animate-spin" />
                    <span>IA está pesquisando preços e redigindo resposta...</span>
                  </div>
                  <div className="space-y-1.5 py-1">
                    <div className="h-2.5 bg-slate-200 rounded-full w-48 animate-pulse" />
                    <div className="h-2.5 bg-slate-200 rounded-full w-full animate-pulse" />
                    <div className="h-2.5 bg-slate-200 rounded-full w-64 animate-pulse" />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Sources footer if available */}
      {sources.length > 0 && (
        <div className="bg-slate-100 border-t border-slate-200 px-5 py-3">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Globe className="h-3 w-3 text-blue-500" /> Fontes e Referências de Preço Pesquisadas:
          </span>
          <div className="flex flex-wrap gap-2 max-h-[60px] overflow-y-auto">
            {sources.map((src, i) => (
              <a
                key={i}
                href={src.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-2.5 py-1 rounded-lg text-xxs text-slate-600 font-semibold transition"
              >
                <span className="truncate max-w-[150px]">{src.title}</span>
                <ArrowRight className="h-2.5 w-2.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Message input */}
      <form onSubmit={handleSend} className="bg-white border-t border-slate-200 p-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pergunte sobre fundações, economia de canos, acabamentos baratas..."
          className="flex-1 text-xs border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-2.5 transition flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
