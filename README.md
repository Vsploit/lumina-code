# Lumina Code

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cjiolk/lumina-ide)

Lumina Code is a production-ready AI chat application built on Cloudflare Workers. It features a modern React frontend with streaming chat, multi-session management, tool integration (web search, weather, MCP tools), and seamless deployment to the edge. Designed for developers building AI-powered web apps, it leverages Cloudflare's AI Gateway, Durable Objects, and Agents for stateful, scalable conversations.

## ✨ Key Features

- **Streaming AI Chat**: Real-time message streaming with Gemini models via Cloudflare AI Gateway
- **Multi-Session Management**: Create, list, update, and delete chat sessions with automatic title generation
- **Tool Calling**: Built-in tools for weather, web search (SerpAPI), and extensible MCP integration
- **Modern UI**: Responsive design with shadcn/ui, TailwindCSS, dark/light themes, and animations
- **Type-Safe TypeScript**: Full end-to-end typing for frontend, Workers, and Durable Objects
- **Edge Deployment**: Zero-cold-start Durable Objects for persistent chat state
- **Developer Friendly**: Hot reload, error boundaries, TanStack Query, React Router
- **Session Persistence**: SQLite-backed storage for sessions across deployments

## 🛠️ Tech Stack

| Category | Technologies |
|----------|--------------|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS, shadcn/ui, Lucide Icons, Framer Motion, TanStack Query, Sonner (Toasts), Zustand |
| **Backend** | Cloudflare Workers, Hono, Durable Objects, Cloudflare Agents SDK |
| **AI/ML** | Cloudflare AI Gateway, OpenAI SDK, Gemini 2.5 models |
| **Tools** | SerpAPI (Search), MCP Protocol, Custom Tools |
| **State** | Durable Objects (ChatAgent, AppController), SQLite |
| **Dev Tools** | Bun, Wrangler, ESLint, TypeScript 5 |

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed (`curl -fsSL https://bun.sh/install | bash`)
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)
- Cloudflare account with [AI Gateway](https://developers.cloudflare.com/ai-gateway/) configured
- Optional: SerpAPI key for web search, Cloudflare API token for deployment

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd lumina-code-2dxykgdi9irpmzyfp5uwd

# Install dependencies
bun install
```

### Configure Environment

Update `wrangler.jsonc` with your values:

```jsonc
"vars": {
  "CF_AI_BASE_URL": "https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/openai",
  "CF_AI_API_KEY": "{your_ai_gateway_token}",
  "SERPAPI_KEY": "{your_serpapi_key}"
}
```

Run type generation:
```bash
bun run cf-typegen
```

### Local Development

```bash
# Start dev server (frontend + worker proxy)
bun dev
```

Open [http://localhost:3000](http://localhost:3000). The app auto-proxies `/api/*` to the local Worker.

### Production Build

```bash
bun run build
```

## 📱 Usage

- **New Chat**: Messages automatically create sessions
- **Switch Sessions**: Use session list to manage conversations
- **Model Selection**: Choose Gemini models per-session
- **Tools**: Ask for weather (`What's the weather in NYC?`) or search (`Search latest React news`)
- **Clear Sessions**: API supports bulk delete and stats

Frontend exposes:
- `/api/chat/{sessionId}/chat` - Send messages (POST)
- `/api/chat/{sessionId}/messages` - Get chat state (GET)
- `/api/sessions` - Manage sessions (GET/POST/DELETE)

## 🔧 Development Workflow

- **Hot Reload**: `bun dev` for full-stack HMR
- **Frontend Only**: `bun --filter vite dev`
- **Worker Only**: `bunx wrangler dev`
- **Linting**: `bun run lint`
- **Type Check**: `bun tsc --noEmit`
- **Preview**: `bun run preview`

Extend the app:
1. **Custom Routes**: Add to `worker/userRoutes.ts`
2. **New Tools**: Implement in `worker/tools.ts`
3. **MCP Servers**: Add to `worker/mcp-client.ts`
4. **UI Components**: Use shadcn CLI or copy from `src/components/ui`
5. **Agents**: Extend `ChatAgent` class

## ☁️ Deployment

1. **Configure Secrets**:
   ```bash
   wrangler secret put CF_AI_API_KEY
   wrangler secret put SERPAPI_KEY  # Optional
   ```

2. **Deploy**:
   ```bash
   bun run deploy
   ```

3. **Custom Domain**: Update `wrangler.jsonc` and run `wrangler deploy`.

The app uses SPA routing (`assets.not_found_handling: "single-page-application"`) and proxies `/api/*` through the Worker.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cjiolk/lumina-ide)

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [AI Gateway Setup](https://developers.cloudflare.com/ai-gateway/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

Built with ❤️ by Cloudflare Workers Templates. Issues? [Open an issue](https://github.com/cloudflare/workers-sdk/issues/new).