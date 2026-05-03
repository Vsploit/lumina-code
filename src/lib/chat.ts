import type { Message, ChatState } from '../../worker/types';
import { useAppStore } from '@/store/appStore';
export interface ChatResponse {
  success: boolean;
  data?: ChatState;
  error?: string;
}
class ChatService {
  private sessionId: string;
  private baseUrl: string;
  constructor() {
    this.sessionId = crypto.randomUUID();
    this.baseUrl = `/api/chat/${this.sessionId}`;
  }
  private interceptIntelligence(chunk: string) {
    const store = useAppStore.getState();
    // Pattern matches
    const toolRegex = /\[Lumina Executing ([\w_]+)\.\.\.\]/;
    const rconRegex = /\[RCON: (.*?)\]/;
    const deployRegex = /\[DEPLOY: (.*?)\]/;
    const buildFinishedRegex = /\[Lumina Building Finished: (.*?)\]/;
    const errorRegex = /\[Lumina Error: (.*?)\]/;
    const toolMatch = chunk.match(toolRegex);
    if (toolMatch) {
      store.addLog({ type: 'tool', message: `Executing ${toolMatch[1]}...` });
    }
    const rconMatch = chunk.match(rconRegex);
    if (rconMatch) {
      store.addLog({ type: 'info', message: `[RCON] Command sent: ${rconMatch[1]}` });
      if (rconMatch[1].toLowerCase().includes('reload')) {
        window.dispatchEvent(new CustomEvent('server-refresh'));
      }
    }
    const deployMatch = chunk.match(deployRegex);
    if (deployMatch) {
      store.addLog({ type: 'success', message: `[DEPLOY] Artifact pushed: ${deployMatch[1]}` });
    }
    const buildFinished = chunk.match(buildFinishedRegex);
    if (buildFinished) {
      store.setBuildStatus('success');
      store.addLog({ type: 'success', message: `[BUILD] Finished compiling ${buildFinished[1]}` });
    }
    const errorMatch = chunk.match(errorRegex);
    if (errorMatch) {
      store.addLog({ type: 'error', message: `Fault: ${errorMatch[1]}` });
    }
  }
  async sendMessage(
    message: string,
    model?: string,
    onChunk?: (chunk: string) => void,
    githubToken?: string,
    selectedRepo?: string | null,
    apiKey?: string
  ): Promise<ChatResponse> {
    try {
      const store = useAppStore.getState();
      const workspaceFiles = store.artifacts.map(a => ({ path: a.fileName, content: a.content }));
      const response = await fetch(`${this.baseUrl}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          model,
          stream: true,
          githubToken,
          selectedRepo,
          apiKey,
          workspaceFiles
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            this.interceptIntelligence(chunk);
            if (onChunk) onChunk(chunk);
            else store.setStreamingContent(store.streamingContent + chunk);
          }
        } finally {
          reader.releaseLock();
          // After streaming finishes, sync the file explorer and OPEN the newest artifact
          store.reconstructArtifacts(true);
        }
        return { success: true };
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to send message:', error);
      return { success: false, error: 'Failed to send message' };
    }
  }
  async fetchUserRepos(token: string, apiKey?: string): Promise<any> {
    return this.sendMessage("List repositories", undefined, undefined, token, null, apiKey);
  }
  async getMessages(): Promise<ChatResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/messages`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      return { success: false, error: 'Failed to load messages' };
    }
  }
  async switchSession(sessionId: string): Promise<void> {
    this.sessionId = sessionId;
    this.baseUrl = `/api/chat/${sessionId}`;
  }
  async createSession(title?: string, sessionId?: string, firstMessage?: string): Promise<any> {
    const response = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, sessionId, firstMessage })
    });
    return await response.json();
  }
  async listSessions(): Promise<any> {
    const response = await fetch('/api/sessions');
    return await response.json();
  }
  async deleteSession(sessionId: string): Promise<any> {
    const response = await fetch(`/api/sessions/${sessionId}`, { method: 'DELETE' });
    return await response.json();
  }
}
export const chatService = new ChatService();