"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Copy,
  Download,
  RotateCcw,
  ChevronDown,
  Loader2,
  BookOpen,
  Trash2,
} from "lucide-react";

const MODELS = [
  {
    id: "meta-llama/llama-3.1-70b-instruct",
    name: "Llama 3.1 70B",
    description: "Muito criativo e detalhado",
  },
  {
    id: "qwen/qwen-2.5-72b-instruct",
    name: "Qwen 2.5 72B",
    description: "Excelente para narrativas longas",
  },
  {
    id: "deepseek/deepseek-chat",
    name: "DeepSeek Chat",
    description: "Bom equilíbrio e coerência",
  },
  {
    id: "mistralai/mistral-large",
    name: "Mistral Large",
    description: "Escrita fluida e natural",
  },
  {
    id: "google/gemini-flash-1.5",
    name: "Gemini Flash 1.5",
    description: "Rápido e criativo",
  },
];

interface HistoryItem {
  id: string;
  prompt: string;
  story: string;
  model: string;
  date: string;
}

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [model, setModel] = useState(MODELS[0].id);
  const [prompt, setPrompt] = useState("");
  const [story, setStory] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [continueMode, setContinueMode] = useState(false);

  const storyRef = useRef<HTMLDivElement>(null);

  // Carrega API key e histórico do localStorage
  useEffect(() => {
    const savedKey = localStorage.getItem("storygen_api_key");
    if (savedKey) setApiKey(savedKey);

    const savedHistory = localStorage.getItem("storygen_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch {}
    }
  }, []);

  // Salva histórico
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem("storygen_history", JSON.stringify(history));
    }
  }, [history]);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("storygen_api_key", key);
  };

  const generateStory = async (isContinue = false) => {
    if (!apiKey.trim()) {
      setError("Coloque sua chave da OpenRouter primeiro.");
      setShowApiKey(true);
      return;
    }

    if (!prompt.trim() && !isContinue) {
      setError("Escreva um prompt primeiro.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const messages = [];

      // Sistema: instruções para gerar fanfic completa e bem escrita
      messages.push({
        role: "system",
        content: `Você é um escritor profissional de fanfics e histórias longas. 
Sua tarefa é transformar o prompt do usuário em uma história completa, bem estruturada, com início, desenvolvimento e (se fizer sentido) conclusão.
Escreva de forma fluida, rica em detalhes, diálogos naturais e descrição sensorial.
Não explique nada. Não diga "aqui está a história". Apenas escreva a história diretamente.
Não use asteriscos, markdown desnecessário ou formatação. Apenas texto corrido bem escrito.
Se o usuário pedir para continuar, continue exatamente de onde parou, mantendo o mesmo estilo, tom e coerência.`,
      });

      if (isContinue && story) {
        messages.push({
          role: "user",
          content: `Aqui está a história até agora:\n\n${story}\n\nContinue a história a partir daqui. O usuário pediu: ${prompt || "Continue a história de forma natural e envolvente."}`,
        });
      } else {
        messages.push({
          role: "user",
          content: prompt,
        });
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey,
          model,
          messages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao gerar a história");
      }

      const newStory = isContinue ? story + "\n\n" + data.story : data.story;
      setStory(newStory);
      setContinueMode(true);
      setPrompt(""); // limpa o prompt após gerar/continuar

      // Salva no histórico
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        prompt: isContinue ? "(continuação)" : prompt,
        story: newStory,
        model: MODELS.find((m) => m.id === model)?.name || model,
        date: new Date().toLocaleString("pt-BR"),
      };

      setHistory((prev) => [newItem, ...prev].slice(0, 30)); // máximo 30

      // Scroll para a história
      setTimeout(() => {
        storyRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: any) {
      setError(err.message || "Erro inesperado");
    } finally {
      setIsLoading(false);
    }
  };

  const copyStory = () => {
    navigator.clipboard.writeText(story);
  };

  const downloadStory = () => {
    const blob = new Blob([story], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `historia-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setStory("");
    setPrompt("");
    setContinueMode(false);
    setError("");
  };

  const loadFromHistory = (item: HistoryItem) => {
    setStory(item.story);
    setContinueMode(true);
    setShowHistory(false);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-neutral-200 bg-white sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            <h1 className="text-lg font-semibold tracking-tight">StoryGen</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-sm text-neutral-500 hover:text-neutral-900 transition"
            >
              Histórico
            </button>
            <button
              onClick={() => setShowApiKey(!showApiKey)}
              className="text-sm text-neutral-500 hover:text-neutral-900 transition"
            >
              {apiKey ? "Chave configurada" : "Configurar chave"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
        {/* Configuração da API Key */}
        {showApiKey && (
          <div className="mb-8 p-4 bg-white border border-neutral-200 rounded-xl">
            <label className="block text-sm font-medium mb-2">
              Chave da OpenRouter
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => saveApiKey(e.target.value)}
              placeholder="sk-or-v1-..."
              className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
            <p className="mt-2 text-xs text-neutral-500">
              Pegue sua chave em{" "}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                openrouter.ai/keys
              </a>
              . Ela fica salva apenas no seu navegador.
            </p>
          </div>
        )}

        {/* Histórico */}
        {showHistory && (
          <div className="mb-8 p-4 bg-white border border-neutral-200 rounded-xl max-h-80 overflow-y-auto">
            <h2 className="text-sm font-medium mb-3">Histórico recente</h2>
            {history.length === 0 ? (
              <p className="text-sm text-neutral-500">Nenhuma história ainda.</p>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 p-3 rounded-lg hover:bg-neutral-50 cursor-pointer group"
                    onClick={() => loadFromHistory(item)}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.prompt.slice(0, 60) || "(continuação)"}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {item.model} · {item.date}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHistoryItem(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Seletor de modelo */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Modelo</label>
          <div className="relative">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full appearance-none px-3 py-2.5 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 pr-10"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.description}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
          </div>
        </div>

        {/* Campo de prompt */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            {continueMode ? "Instrução para continuar (opcional)" : "Prompt"}
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              continueMode
                ? "Ex: Continue com o personagem descobrindo o segredo... (deixe vazio para continuar naturalmente)"
                : "Cole ou escreva seu prompt aqui. Ex: Escreva uma fanfic completa de Harry Potter onde..."
            }
            rows={5}
            className="w-full px-3 py-3 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 resize-y"
          />
        </div>

        {/* Erro */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        {/* Botões de ação */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => generateStory(false)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-sm font-medium rounded-lg hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Gerar História
              </>
            )}
          </button>

          {continueMode && story && (
            <button
              onClick={() => generateStory(true)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-neutral-200 text-sm font-medium rounded-lg hover:bg-neutral-50 disabled:opacity-50 transition"
            >
              Continuar História
            </button>
          )}

          {story && (
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-neutral-500 hover:text-neutral-900 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Limpar
            </button>
          )}
        </div>

        {/* Resultado da história */}
        {story && (
          <div ref={storyRef} className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
              <span className="text-sm font-medium text-neutral-700">
                História gerada
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyStory}
                  className="p-1.5 text-neutral-400 hover:text-neutral-900 transition"
                  title="Copiar"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={downloadStory}
                  className="p-1.5 text-neutral-400 hover:text-neutral-900 transition"
                  title="Baixar .txt"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="prose prose-neutral max-w-none text-[15px] leading-relaxed whitespace-pre-wrap">
                {story}
              </div>
            </div>
          </div>
        )}

        {/* Estado vazio */}
        {!story && !isLoading && (
          <div className="text-center py-16 text-neutral-400">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Sua história aparecerá aqui</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-6">
        <div className="max-w-3xl mx-auto px-4 text-center text-xs text-neutral-400">
          StoryGen · Use modelos via OpenRouter · Sua chave fica apenas no seu navegador
        </div>
      </footer>
    </div>
  );
}
