# StoryGen

Gerador de histórias e fanfics com IA — limpo, minimalista e sem limites artificiais de mensagem.

## O que o app faz

- Você escolhe o modelo de IA
- Cola o prompt
- A história é gerada completa de uma vez
- Depois você pode continuar a história quantas vezes quiser
- Histórico salvo no navegador
- Design limpo e minimalista

## Como rodar

### 1. Instale as dependências

```bash
cd storygen-app
npm install
```

### 2. Rode em desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000)

### 3. Configure sua chave da OpenRouter

1. Acesse [https://openrouter.ai/keys](https://openrouter.ai/keys)
2. Crie uma conta (pode usar Google/GitHub)
3. Gere uma chave
4. No app, clique em **"Configurar chave"** e cole a chave

A chave fica salva **apenas no seu navegador** (localStorage). Nunca é enviada para nenhum servidor meu.

## Modelos disponíveis

O app já vem com alguns modelos bons para escrita criativa:

- **Llama 3.1 70B** → muito criativo e detalhado
- **Qwen 2.5 72B** → excelente para narrativas longas
- **DeepSeek Chat** → bom equilíbrio
- **Mistral Large** → escrita fluida
- **Gemini Flash 1.5** → rápido

Você pode trocar ou adicionar outros modelos editando o array `MODELS` em `app/page.tsx`.

## Publicar na internet (opcional)

A forma mais fácil é usar a Vercel:

```bash
npm i -g vercel
vercel
```

Ou conecte o repositório no site da Vercel.

## Observações importantes

- O tamanho e qualidade da história dependem do modelo escolhido e do prompt.
- Modelos diferentes têm níveis diferentes de filtro. Os listados costumam ser bem permissivos, especialmente Llama e Qwen.
- `max_tokens` está configurado para 8000 (histórias bem longas). Você pode aumentar se quiser em `app/api/generate/route.ts`.

## Estrutura do projeto

```
storygen-app/
├── app/
│   ├── api/generate/route.ts   ← chamada para a OpenRouter
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                ← interface principal
├── package.json
├── tailwind.config.js
└── README.md
```

---

Feito com carinho. Qualquer dúvida é só perguntar.
