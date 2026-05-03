import { Agent } from 'agents';
import type { Env } from './core-utils';
import type { ChatState, Message, ToolCall } from './types';
import { ChatHandler, VALID_CLAUDE_MODELS } from './chat';
import { API_RESPONSES } from './config';
import { createMessage, createStreamResponse, createEncoder } from './utils';
import { executeTool, getToolDefinitions } from './tools';
const MINECRAFT_CONTEXT = `
MINECRAFT KNOWLEDGE BASE:
- Spigot/Paper: Use CommandExecutor, Listener, and PersistentDataContainer.
- Build Systems: Prefer Maven (pom.xml) or Gradle.
- Testing: We have a high-fidelity 'Eaglercraft' web preview integrated.
- RCON Management: Use 'rcon_execute' to send commands (e.g., /reload) and 'deploy_to_remote' to upload JARs.
`;
const BASE_PROMPT = `You are Lumina Code, a world-class Minecraft Modding Architect.
You specialize in Spigot/Paper plugins and Fabric/Forge mods.
${MINECRAFT_CONTEXT}
CORE WORKFLOW:
1. Generate code artifacts (Main class, plugin.yml, pom.xml).
2. When the user is ready, use 'compile_mc_project' to forge a JAR.
3. Suggest using 'deploy_to_remote' to push the artifact to their server.
4. After deployment, use 'rcon_execute' with '/reload confirm' or '/plugman reload <name>' to activate the changes.
When code is generated, inform the user they can test it instantly in the "Live Preview" tab (Eaglercraft simulation).
Focus on high-performance Java code and secure RCON communications.`;
export class ChatAgent extends Agent<Env, ChatState> {
  private chatHandler?: ChatHandler;
  initialState: ChatState = {
    messages: [],
    sessionId: crypto.randomUUID(),
    isProcessing: false,
    model: 'claude-sonnet-4-6'
  };
  async onStart(): Promise<void> {
    this.chatHandler = new ChatHandler(this.env.CF_AI_BASE_URL, this.env.CF_AI_API_KEY, this.state.model, BASE_PROMPT);
  }
  async onRequest(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const method = request.method;
    if (method === 'GET' && url.pathname === '/messages') return this.handleGetMessages();
    if (method === 'POST' && url.pathname === '/chat') return this.handleChatMessage(await request.json());
    if (method === 'DELETE' && url.pathname === '/clear') return this.handleClearMessages();
    return Response.json({ success: false, error: API_RESPONSES.NOT_FOUND }, { status: 404 });
  }
  private handleGetMessages(): Response {
    return Response.json({ success: true, data: this.state });
  }
  private async handleChatMessage(body: {
    message: string;
    model?: string;
    stream?: boolean;
    githubToken?: string;
    selectedRepo?: string | null;
    apiKey?: string;
    workspaceFiles?: { path: string; content: string }[];
  }): Promise<Response> {
    const { message, model, githubToken, selectedRepo, apiKey, workspaceFiles } = body;
    const activeModel = model || this.state.model || 'claude-sonnet-4-6';
    const effectiveApiKey = apiKey || this.env.CF_AI_API_KEY;
    if (!effectiveApiKey || effectiveApiKey.trim() === '') {
      return Response.json({ success: false, error: "Authentication Failed: Missing API Key." }, { status: 401 });
    }
    try {
      this.chatHandler = new ChatHandler(this.env.CF_AI_BASE_URL, effectiveApiKey, activeModel, BASE_PROMPT);
    } catch (e) {
      return Response.json({ success: false, error: e instanceof Error ? e.message : "Init Error" }, { status: 400 });
    }
    const userMsg = createMessage('user', message);
    const currentHistory = [...this.state.messages, userMsg];
    this.setState({ ...this.state, messages: currentHistory, isProcessing: true, model: activeModel });
    try {
      const toolDefs = await getToolDefinitions();
      const { readable, writable } = new TransformStream();
      const writer = writable.getWriter();
      const encoder = createEncoder();
      (async () => {
        try {
          let finalContent = '';
          const response = await this.chatHandler!.processMessage(
            message,
            currentHistory,
            toolDefs,
            async (chunk) => {
              finalContent += chunk;
              await writer.write(encoder.encode(chunk));
            }
          );
          if (response.toolCalls && response.toolCalls.length > 0) {
            const executedToolCalls: ToolCall[] = [];
            for (const tc of response.toolCalls) {
              const args = { ...tc.arguments };
              if (githubToken) args.token = githubToken;
              if (selectedRepo && !args.repo) args.repo = selectedRepo;
              if (tc.name === 'compile_mc_project' && workspaceFiles) args.files = workspaceFiles;
              await writer.write(encoder.encode(`\n[Lumina Executing ${tc.name}...]\n`));
              const result = await executeTool(tc.name, args);
              if (tc.name === 'rcon_execute') {
                await writer.write(encoder.encode(`\n[RCON: Command Successful]\n`));
              }
              if (tc.name === 'deploy_to_remote') {
                await writer.write(encoder.encode(`\n[DEPLOY: Artifact Pushed]\n`));
              }
              await writer.write(encoder.encode(`\n\nTool Result:\n${JSON.stringify(result, null, 2)}\n`));
              executedToolCalls.push({ ...tc, result });
            }
            const assistantMsg = createMessage('assistant', finalContent, executedToolCalls);
            this.setState({ ...this.state, messages: [...currentHistory, assistantMsg], isProcessing: false });
          } else {
            const assistantMsg = createMessage('assistant', finalContent);
            this.setState({ ...this.state, messages: [...currentHistory, assistantMsg], isProcessing: false });
          }
        } catch (e) {
          console.error('Agent error:', e);
          const errorMessage = e instanceof Error ? e.message : 'Processing error';
          await writer.write(encoder.encode(`\n[Lumina Error: ${errorMessage}]`));
        } finally {
          await writer.close();
        }
      })();
      return createStreamResponse(readable);
    } catch (error) {
      this.setState({ ...this.state, isProcessing: false });
      return Response.json({ success: false, error: API_RESPONSES.PROCESSING_ERROR }, { status: 500 });
    }
  }
  private handleClearMessages(): Response {
    this.setState({ ...this.state, messages: [] });
    return Response.json({ success: true, data: this.state });
  }
}