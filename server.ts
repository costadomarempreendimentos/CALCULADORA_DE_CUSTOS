import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const apiKey = process.env.GEMINI_API_KEY;
const aiClient = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Endpoint for AI Consultation with Google Search Grounding
app.post('/api/analyze-plan', async (req, res) => {
  try {
    if (!aiClient) {
      return res.status(500).json({
        error: 'O serviço de IA não está configurado. Por favor, configure a chave GEMINI_API_KEY.',
      });
    }

    const { rooms, selectedMethod, finishLevel, targetBudget, totalCost, totalArea, overrides, roofingName, extras, lotConfig } = req.body;

    const formattedRooms = rooms
      .map((r: any) => {
        const parts = [];
        if (r.floorFinishId && r.floorFinishId !== 'default') parts.push(`Piso: ${r.floorFinishId}`);
        if (r.wallMethodId && r.wallMethodId !== 'default') parts.push(`Parede/Estrutura: ${r.wallMethodId}`);
        const customText = parts.length > 0 ? ` (Customizado -> ${parts.join(', ')})` : '';
        return `- ${r.name}: ${r.area} m² x ${r.quantity} unidade(s)${customText}`;
      })
      .join('\n');

    let extrasText = 'Nenhum adicional/extra habilitado.';
    if (extras && Array.isArray(extras) && extras.some((e: any) => e.enabled)) {
      extrasText = extras
        .filter((e: any) => e.enabled)
        .map((e: any) => {
          const cost = e.useManualCost && e.manualCost !== undefined ? e.manualCost : e.estimatedCost;
          const label = e.useManualCost ? 'Cotação Própria' : 'Estimado pelo sistema';
          const detailsStr = e.details && e.details !== 'padrao' && e.details !== 'custom' ? ` (Tipo: ${e.details})` : '';
          const sizeStr = e.size ? ` (Tamanho: ${e.size}m²)` : '';
          return `- ${e.name}${sizeStr}${detailsStr}: R$ ${cost.toLocaleString('pt-BR')} (${label})`;
        })
        .join('\n');
    }

    let overridesText = 'Nenhum valor manual fornecido (usando estimativas de mercado padrão).';
    if (overrides && Object.keys(overrides).length > 0) {
      overridesText = 'O usuário ativou cotações manuais personalizadas (valores próprios obtidos com fornecedores ou pedreiros) que substituíram as estimativas padrão:\n';
      if (overrides.materialCost !== undefined) overridesText += `- Materiais de Construção: R$ ${overrides.materialCost.toLocaleString('pt-BR')}\n`;
      if (overrides.laborCost !== undefined) overridesText += `- Mão de Obra de Construção: R$ ${overrides.laborCost.toLocaleString('pt-BR')}\n`;
      if (overrides.foundationCost !== undefined) overridesText += `- Fundação / Terraplenagem: R$ ${overrides.foundationCost.toLocaleString('pt-BR')}\n`;
      if (overrides.administrativeAndProjectCost !== undefined) overridesText += `- Projetos, Arquitetura & Taxas: R$ ${overrides.administrativeAndProjectCost.toLocaleString('pt-BR')}\n`;
    }

    let lotText = 'Nenhuma informação de terreno configurada pelo usuário.';
    if (lotConfig && lotConfig.width && lotConfig.length) {
      const lotArea = lotConfig.width * lotConfig.length;
      const lotCost = lotConfig.useManualCost ? lotConfig.manualCost : (lotArea * lotConfig.estimatedCostPerM2);
      const occupancyRate = (totalArea / lotArea) * 100;
      lotText = `
      - Dimensões do Terreno: ${lotConfig.width}m de largura x ${lotConfig.length}m de comprimento (Área: ${lotArea.toFixed(1)} m²)
      - Preço do Terreno: R$ ${lotCost.toLocaleString('pt-BR')} (${lotConfig.useManualCost ? 'Cotação informada manualmente pelo usuário' : `Estimado com base em R$ ${lotConfig.estimatedCostPerM2}/m²`})
      - Incluído no Custo Final da Obra: ${lotConfig.includeInTotal ? 'Sim' : 'Não'}
      - Taxa de Ocupação Atual da Casa no Terreno: ${occupancyRate.toFixed(1)}%`;
    }

    const prompt = `
      Você é um engenheiro civil experiente e consultor de orçamento de construção residencial no Brasil.
      Um cliente quer planejar e simular a construção de sua casa. Abaixo estão os dados do projeto atual:

      - Área Total Planejada: ${totalArea} m²
      - Cômodos Planejados:
      ${formattedRooms}
      - Método Construtivo Selecionado: ${selectedMethod}
      - Padrão de Acabamento: ${finishLevel}
      - Opção de Teto / Cobertura: ${roofingName || 'Laje de Concreto + Telhado (Padrão)'}
      - Orçamento Limite Disponível (Target): R$ ${targetBudget ? targetBudget.toLocaleString('pt-BR') : 'Não definido'}
      - Custo Total Recalculado (Incluindo adicionais e terreno se somado): R$ ${totalCost ? totalCost.toLocaleString('pt-BR') : 'Não calculado'}

      DADOS DO TERRENO CONFIGURADO (LOT):
      ${lotText}

      ADICIONAIS E OPÇÃO DE LAZER SELECIONADOS (EXTRAS):
      ${extrasText}

      Valores de Cotações Manuais (se houver):
      ${overridesText}

      O cliente tem dúvidas sobre os métodos construtivos mais baratos (Alvenaria Convencional, Light Steel Frame, Paredes de EPS / Isopor, Casa de Madeira Pré-fabricada e Casa Mista de Madeira + Alvenaria).
      Ele quer saber o valor do m² aproximado hoje em dia no Brasil de cada um e se vale a pena.

      Tarefa:
      1. Use o buscador do Google (Google Search Grounding) para obter informações atualizadas sobre preços de construção civil no Brasil para os métodos: Alvenaria convencional, Steel Frame, EPS (Isopor), Casas de Madeira Pré-fabricadas e Casas Mistas.
      2. Faça uma análise detalhada comparando as vantagens financeiras e de tempo para cada um. Explique em especial o conceito da "Casa Mista" como uma simplificação altamente inteligente e econômica para baratear custos.
      3. Analise se o orçamento disponível de R$ ${targetBudget ? targetBudget.toLocaleString('pt-BR') : '0'} é compatível com os ${totalArea} m² de área planejada, considerando o padrão de acabamento '${finishLevel}', a cobertura escolhida ('${roofingName || 'Laje de Concreto'}'), os adicionais ativos (como piscina, aquecimentos, churrasqueira, etc.) e os custos recalculados.
      4. Discorra especificamente sobre a escolha de teto/cobertura ('${roofingName || 'Laje de Concreto'}'): comente sobre o impacto econômico de se dispensar a laje de concreto (utilizando estrutura leve de madeira/aço com telha termoacústica sanduíche e forro) contra a laje convencional pesada.
      5. Se o cliente adicionou opcionais/extras ativos (piscina, churrasqueira, aquecimento solar de banho ou piscina, etc.), faça uma análise rápida sobre a viabilidade deles no orçamento, estime se o tamanho e o tipo escolhido são adequados, e comente sobre o conforto que eles geram em contraste com o investimento inicial. Diferencie os que usam cotação real (inserida manualmente pelo usuário) versus as estimativas.
      6. Se houver informações de terreno/lote configuradas (indicadas acima), comente especificamente sobre elas: a área do terreno é suficiente para a casa de ${totalArea}m²? A taxa de ocupação é segura e legalmente viável (idealmente abaixo de 60-70% em zonas urbanas)? Se o custo do lote estiver somado no orçamento total, o valor limite do usuário ('targetBudget') suporta a compra do lote mais a obra?
      7. CASO o usuário tenha fornecido cotações manuais próprias (indicadas acima), opine sobre elas! Elas estão condizentes com os preços de mercado atuais ou estão fora (muito caras ou baratas demais, o que pode indicar golpes ou problemas)?
      8. Dê dicas práticas e realistas para reduzir o custo do metro quadrado ou economizar na obra (ex: autogestão, compra direta de materiais, simplificação de telhado/plantas, redução m² supérfluo).
      9. Escreva tudo em português, de forma amigável, clara, profissional e motivadora.

      Importante: cite de onde vieram as informações de preços ou estimativas de forma natural no texto (ex: portais de construção, CUB recente, pesquisas de mercado).
    `;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const reply = response.text || 'Desculpe, não consegui gerar a análise neste momento.';
    
    // Extract grounding search metadata if present
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = chunks
      ? chunks
          .filter((chunk: any) => chunk.web?.uri)
          .map((chunk: any) => ({
            title: chunk.web.title || 'Referência de Pesquisa',
            url: chunk.web.uri,
          }))
      : [];

    return res.json({ text: reply, sources });
  } catch (error: any) {
    console.error('Error during AI analysis:', error);
    return res.status(500).json({
      error: 'Erro ao processar análise da IA. Detalhes: ' + (error.message || error),
    });
  }
});

// Endpoint for continuing chat
app.post('/api/chat', async (req, res) => {
  try {
    if (!aiClient) {
      return res.status(500).json({
        error: 'O serviço de IA não está configurado. Por favor, configure a chave GEMINI_API_KEY.',
      });
    }

    const { message, chatHistory, rooms, selectedMethod, finishLevel, targetBudget, totalCost, totalArea, overrides, roofingName, extras, lotConfig } = req.body;

    // Convert messages for API format
    const contents = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      for (const msg of chatHistory) {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      }
    }
    
    // Construct rich context about the user's active configuration to append to system instructions
    let contextPrompt = '';
    if (totalArea) {
      const formattedRooms = rooms && Array.isArray(rooms)
        ? rooms.map((r: any) => {
            const parts = [];
            if (r.floorFinishId && r.floorFinishId !== 'default') parts.push(`Piso: ${r.floorFinishId}`);
            if (r.wallMethodId && r.wallMethodId !== 'default') parts.push(`Parede/Estrutura: ${r.wallMethodId}`);
            const customText = parts.length > 0 ? ` (Customizado -> ${parts.join(', ')})` : '';
            return `- ${r.name}: ${r.area} m² x ${r.quantity} un.${customText}`;
          }).join('\n')
        : '';
      
      let extrasText = 'Nenhum adicional/extra habilitado.';
      if (extras && Array.isArray(extras) && extras.some((e: any) => e.enabled)) {
        extrasText = extras
          .filter((e: any) => e.enabled)
          .map((e: any) => {
            const cost = e.useManualCost && e.manualCost !== undefined ? e.manualCost : e.estimatedCost;
            const label = e.useManualCost ? 'Cotação Própria' : 'Estimado pelo sistema';
            const detailsStr = e.details && e.details !== 'padrao' && e.details !== 'custom' ? ` (Tipo: ${e.details})` : '';
            const sizeStr = e.size ? ` (Tamanho: ${e.size}m²)` : '';
            return `- ${e.name}${sizeStr}${detailsStr}: R$ ${cost.toLocaleString('pt-BR')} (${label})`;
          })
          .join('\n');
      }

      let overridesText = 'Nenhum valor manual fornecido (usando estimativas padrão).';
      if (overrides && Object.keys(overrides).length > 0) {
        overridesText = '';
        if (overrides.materialCost !== undefined) overridesText += `- Materiais: R$ ${overrides.materialCost.toLocaleString('pt-BR')}\n`;
        if (overrides.laborCost !== undefined) overridesText += `- Mão de obra: R$ ${overrides.laborCost.toLocaleString('pt-BR')}\n`;
        if (overrides.foundationCost !== undefined) overridesText += `- Fundação: R$ ${overrides.foundationCost.toLocaleString('pt-BR')}\n`;
        if (overrides.administrativeAndProjectCost !== undefined) overridesText += `- Projetos/Taxas: R$ ${overrides.administrativeAndProjectCost.toLocaleString('pt-BR')}\n`;
      }

      let lotText = 'Nenhuma informação de terreno configurada pelo usuário.';
      if (lotConfig && lotConfig.width && lotConfig.length) {
        const lotArea = lotConfig.width * lotConfig.length;
        const lotCost = lotConfig.useManualCost ? lotConfig.manualCost : (lotArea * lotConfig.estimatedCostPerM2);
        const occupancyRate = (totalArea / lotArea) * 100;
        lotText = `
        - Dimensões do Terreno: ${lotConfig.width}m x ${lotConfig.length}m (Área: ${lotArea.toFixed(1)} m²)
        - Preço do Terreno: R$ ${lotCost.toLocaleString('pt-BR')} (Incluído no Custo Total? ${lotConfig.includeInTotal ? 'Sim' : 'Não'})
        - Taxa de Ocupação da Casa no Lote: ${occupancyRate.toFixed(1)}%`;
      }

      contextPrompt = `
      CONTEXTO ATUAL DO PROJETO DO USUÁRIO:
      - Área Construída: ${totalArea} m²
      - Método Construtivo Selecionado: ${selectedMethod}
      - Padrão de Acabamento: ${finishLevel}
      - Opção de Teto / Cobertura: ${roofingName || 'Laje de Concreto + Telhado (Padrão)'}
      - Orçamento Disponível (Target): R$ ${targetBudget ? targetBudget.toLocaleString('pt-BR') : 'Não definido'}
      - Custo de Simulação Recalculado (Incluindo adicionais e terreno se somado): R$ ${totalCost ? totalCost.toLocaleString('pt-BR') : 'Não calculado'}
      
      DADOS DO TERRENO CONFIGURADO (LOT):
      ${lotText}

      CÔMODOS:
      ${formattedRooms}
      
      ADICIONAIS E OPÇÃO DE LAZER SELECIONADOS (EXTRAS):
      ${extrasText}
      
      AJUSTES / COTAÇÕES MANUAIS DO USUÁRIO:
      ${overridesText}
      
      Leve sempre estas informações em conta ao responder.
      Se houver lote configurado, leve em consideração a taxa de ocupação e se as dimensões são condizentes.
      Se ele escolheu "Casa Mista", comente que é uma excelente ideia de simplificação onde cozinha e banheiros são em alvenaria (segurança contra umidade) e o resto é madeira tratada.
      Se ele escolheu "Sem Laje: Forro + Telha Sanduíche", exalte a excelente economia que isso traz para a fundação e estrutura geral, ao mesmo tempo em que reduz o valor de teto por m², embora perca um pouco de isolamento acústico aéreo direto (chuvas fortes).`;
    }

    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: `Você é um Engenheiro de Custos e Consultor Construtivo experiente no Brasil. 
        Você ajuda o usuário a tirar dúvidas sobre métodos de construção como Alvenaria Convencional, Light Steel Frame, Paredes de EPS (Isopor) e Casas de Madeira pré-fabricadas.
        Seja sempre empático com orçamentos apertados. Dê sugestões de materiais econômicos e dicas de planejamento espacial (ex: reduzir banheiros economiza muito em tubulação e acabamento).
        Sempre responda em português brasileiro com excelente formatação em Markdown (tópicos, negrito). Utilize Google Search para embasar estimativas de preços reais se necessário.
        
        ${contextPrompt}`,
        tools: [{ googleSearch: {} }],
      },
    });

    const reply = response.text || 'Sem resposta.';
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = chunks
      ? chunks
          .filter((chunk: any) => chunk.web?.uri)
          .map((chunk: any) => ({
            title: chunk.web.title || 'Referência de Pesquisa',
            url: chunk.web.uri,
          }))
      : [];

    return res.json({ text: reply, sources });
  } catch (error: any) {
    console.error('Error in chat:', error);
    return res.status(500).json({
      error: 'Erro no chat da IA. Detalhes: ' + (error.message || error),
    });
  }
});

// Setup Vite or Static File server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
