import { create } from 'zustand';
import { Message, SessionInfo } from '../../worker/types';
import { parseArtifactsFromMarkdown } from '@/lib/artifact-utils';
import { PROJECT_BLUEPRINTS } from '@/lib/templates';
export interface GithubRepo {
  full_name: string;
  private: boolean;
  stargazers_count: number;
}
export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'tool' | 'error' | 'success' | 'build';
  message: string;
  details?: string;
}
export interface Artifact {
  id: string;
  fileName: string;
  language: string;
  content: string;
  originalContent?: string;
}
export interface User {
  id: string;
  email: string;
  username: string;
  isAuthenticated: boolean;
  provider?: 'local' | 'google';
  avatarUrl?: string;
}
export interface BuildResult {
  status: 'success' | 'failed';
  buildId: string;
  jarName?: string;
  size?: string;
  hash?: string;
  logs: string[];
}
export type Theme = 'dark' | 'light' | 'ocean' | 'neon' | 'minecraft';
export type SidebarTab = 'explorer' | 'chat' | 'sessions';
export type ProjectType = 'Bukkit' | 'Spigot' | 'Paper' | 'Fabric' | 'Forge';
export type BuildStatus = 'idle' | 'building' | 'success' | 'failed';
export type OnlineStatus = 'online' | 'starting' | 'offline';
export type ServerPreviewMode = 'manifest' | 'live';
export const AVAILABLE_MODELS = [
  { id: 'claude-opus-4-7', name: 'Lumina MC Titan', tier: 'OPUS', color: '#a855f7', description: 'Deep mod architecture specialist' },
  { id: 'claude-sonnet-4-6', name: 'Lumina MC Speed', tier: 'SONNET', color: '#3b82f6', description: 'Standard plugin generation' },
];
interface AppState {
  apiKey: string;
  model: string;
  theme: Theme;
  activeSidebarTab: SidebarTab;
  user: User | null;
  isAuthLoading: boolean;
  artifacts: Artifact[];
  activeArtifactId: string | null;
  isSettingsOpen: boolean;
  messages: Message[];
  sessions: SessionInfo[];
  currentSessionId: string | null;
  isStreaming: boolean;
  streamingContent: string;
  logs: LogEntry[];
  totalTokensUsed: number;
  isCommandPaletteOpen: boolean;
  isExplorerOpen: boolean;
  modifiedArtifactIds: string[];
  viewMode: 'code' | 'diff' | 'preview';
  githubToken: string;
  selectedRepo: string | null;
  userRepos: GithubRepo[];
  contextFiles: string[];
  targetVersion: string;
  buildStatus: BuildStatus;
  lastBuildResult: BuildResult | null;
  mavenSettings: { apiEndpoint: string; repoMirrors: string[] };
  rconSettings: { host: string; port: string; pass: string; autoReload: boolean };
  serverPlayers: string[];
  onlineStatus: OnlineStatus;
  isServerPreviewActive: boolean;
  serverPreviewMode: ServerPreviewMode;
  isDeploying: boolean;
  deploymentProgress: number;
  totalExports: number;
  setApiKey: (key: string) => void;
  setTheme: (theme: Theme) => void;
  setModel: (model: string) => void;
  setUser: (user: User | null) => void;
  setAuthLoading: (loading: boolean) => void;
  logout: () => void;
  setActiveSidebarTab: (tab: SidebarTab) => void;
  setIsSettingsOpen: (open: boolean) => void;
  setMessages: (msgs: Message[]) => void;
  setSessions: (sessions: SessionInfo[]) => void;
  setCurrentSessionId: (id: string | null) => void;
  setIsStreaming: (is: boolean) => void;
  setStreamingContent: (c: string) => void;
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleExplorer: () => void;
  addArtifact: (art: Omit<Artifact, 'id'>) => string;
  removeArtifact: (id: string) => void;
  updateArtifactContent: (id: string, content: string) => void;
  setActiveArtifactId: (id: string | null) => void;
  reconstructArtifacts: (shouldOpen?: boolean) => void;
  clearArtifacts: () => void;
  trackTokenUsage: (count: number) => void;
  setViewMode: (mode: 'code' | 'diff' | 'preview') => void;
  setGithubToken: (t: string) => void;
  setSelectedRepo: (r: string | null) => void;
  setUserRepos: (r: GithubRepo[]) => void;
  toggleContextFile: (f: string) => void;
  markArtifactModified: (id: string) => void;
  setTargetVersion: (v: string) => void;
  setBuildStatus: (s: BuildStatus) => void;
  setLastBuildResult: (r: BuildResult | null) => void;
  updateMavenSettings: (s: any) => void;
  updateRconSettings: (s: any) => void;
  addServerPlayer: (name: string) => void;
  removeServerPlayer: (name: string) => void;
  setOnlineStatus: (status: OnlineStatus) => void;
  setServerPreviewActive: (active: boolean) => void;
  setServerPreviewMode: (mode: ServerPreviewMode) => void;
  setDeploying: (is: boolean) => void;
  setDeploymentProgress: (progress: number) => void;
  incrementExports: () => void;
  deployArtifact: (jarName: string) => Promise<void>;
  createProject: (blueprintId: string) => void;
}
export const useAppStore = create<AppState>((set, get) => ({
  apiKey: localStorage.getItem('ant_key') || '',
  model: 'claude-sonnet-4-6',
  theme: (localStorage.getItem('lumina_theme') as Theme) || 'minecraft',
  activeSidebarTab: 'chat',
  user: JSON.parse(localStorage.getItem('lumina_user') || 'null'),
  isAuthLoading: false,
  artifacts: [],
  activeArtifactId: null,
  isSettingsOpen: false,
  messages: [],
  sessions: [],
  currentSessionId: null,
  isStreaming: false,
  streamingContent: '',
  logs: [],
  totalTokensUsed: Number(localStorage.getItem('lumina_tokens')) || 0,
  isCommandPaletteOpen: false,
  isExplorerOpen: true,
  modifiedArtifactIds: [],
  viewMode: 'code',
  githubToken: '',
  selectedRepo: null,
  userRepos: [],
  contextFiles: [],
  targetVersion: '1.20.1',
  buildStatus: 'idle',
  lastBuildResult: null,
  mavenSettings: { apiEndpoint: '', repoMirrors: ['https://repo.maven.apache.org/maven2'] },
  rconSettings: { host: 'localhost', port: '25575', pass: '', autoReload: true },
  serverPlayers: ['Steve'],
  onlineStatus: 'offline',
  isServerPreviewActive: false,
  serverPreviewMode: 'manifest',
  isDeploying: false,
  deploymentProgress: 0,
  totalExports: Number(localStorage.getItem('lumina_exports')) || 0,
  setApiKey: (apiKey) => { localStorage.setItem('ant_key', apiKey); set({ apiKey }); },
  setTheme: (theme) => { localStorage.setItem('lumina_theme', theme); set({ theme }); },
  setModel: (model) => set({ model }),
  setUser: (user) => {
    if (user) {
      const authUser = { ...user, isAuthenticated: true };
      localStorage.setItem('lumina_user', JSON.stringify(authUser));
      set({ user: authUser });
    } else {
      localStorage.removeItem('lumina_user');
      set({ user: null });
    }
  },
  setAuthLoading: (isAuthLoading) => set({ isAuthLoading }),
  logout: () => { localStorage.removeItem('lumina_user'); set({ user: null }); },
  setActiveSidebarTab: (activeSidebarTab) => set({ activeSidebarTab }),
  setIsSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  setMessages: (messages) => set({ messages }),
  setSessions: (sessions) => set({ sessions }),
  setCurrentSessionId: (currentSessionId) => set({ currentSessionId }),
  setIsStreaming: (isStreaming) => set({ isStreaming }),
  setStreamingContent: (streamingContent) => set({ streamingContent }),
  addLog: (log) => set(s => ({ logs: [...s.logs, { ...log, id: crypto.randomUUID(), timestamp: Date.now() }] })),
  clearLogs: () => set({ logs: [] }),
  setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
  toggleExplorer: () => set(s => ({ isExplorerOpen: !s.isExplorerOpen })),
  addArtifact: (art) => {
    const id = crypto.randomUUID();
    set(s => ({ artifacts: [...s.artifacts, { ...art, id, originalContent: art.content }], activeArtifactId: id }));
    return id;
  },
  removeArtifact: (id) => set(s => {
    const newArtifacts = s.artifacts.filter(a => a.id !== id);
    let nextActiveId = s.activeArtifactId;
    if (s.activeArtifactId === id) {
      nextActiveId = newArtifacts.length > 0 ? newArtifacts[newArtifacts.length - 1].id : null;
    }
    return { artifacts: newArtifacts, activeArtifactId: nextActiveId };
  }),
  updateArtifactContent: (id, content) => set(s => ({ artifacts: s.artifacts.map(a => a.id === id ? { ...a, content } : a) })),
  setActiveArtifactId: (activeArtifactId) => set({ activeArtifactId }),
  reconstructArtifacts: (shouldOpen = false) => {
    const msgs = get().messages;
    const allParsed: Artifact[] = [];
    msgs.forEach(m => {
      if (m.role === 'assistant') {
        const found = parseArtifactsFromMarkdown(m.content);
        found.forEach(f => {
          if (!allParsed.some(e => e.fileName === f.fileName)) {
            allParsed.push({ ...f, id: crypto.randomUUID(), originalContent: f.content });
          }
        });
      }
    });
    if (allParsed.length > 0) {
      set({ artifacts: allParsed });
      if (shouldOpen) {
        set({ activeArtifactId: allParsed[allParsed.length - 1].id });
      }
    }
  },
  clearArtifacts: () => set({ artifacts: [], activeArtifactId: null }),
  trackTokenUsage: (count) => set(s => {
    const total = s.totalTokensUsed + count;
    localStorage.setItem('lumina_tokens', total.toString());
    return { totalTokensUsed: total };
  }),
  setViewMode: (viewMode) => set({ viewMode }),
  setGithubToken: (githubToken) => set({ githubToken }),
  setSelectedRepo: (selectedRepo) => set({ selectedRepo }),
  setUserRepos: (userRepos) => set({ userRepos }),
  toggleContextFile: (f) => set(s => ({ contextFiles: s.contextFiles.includes(f) ? s.contextFiles.filter(x => x !== f) : [...s.contextFiles, f] })),
  markArtifactModified: (id) => set(s => ({ modifiedArtifactIds: s.modifiedArtifactIds.includes(id) ? s.modifiedArtifactIds : [...s.modifiedArtifactIds, id] })),
  setTargetVersion: (targetVersion) => set({ targetVersion }),
  setBuildStatus: (buildStatus) => set({ buildStatus }),
  setLastBuildResult: (lastBuildResult) => set({ lastBuildResult }),
  updateMavenSettings: (mavenSettings) => set({ mavenSettings }),
  updateRconSettings: (rconSettings) => set({ rconSettings }),
  addServerPlayer: (name) => set(s => ({ serverPlayers: s.serverPlayers.includes(name) ? s.serverPlayers : [...s.serverPlayers, name] })),
  removeServerPlayer: (name) => set(s => ({ serverPlayers: s.serverPlayers.filter(p => p !== name) })),
  setOnlineStatus: (onlineStatus) => set({ onlineStatus }),
  setServerPreviewActive: (isServerPreviewActive) => set({ isServerPreviewActive }),
  setServerPreviewMode: (serverPreviewMode) => set({ serverPreviewMode }),
  setDeploying: (isDeploying) => set({ isDeploying }),
  setDeploymentProgress: (deploymentProgress) => set({ deploymentProgress }),
  incrementExports: () => set(s => {
    const total = s.totalExports + 1;
    localStorage.setItem('lumina_exports', total.toString());
    return { totalExports: total };
  }),
  deployArtifact: async (jarName) => {
    set({ isDeploying: true, deploymentProgress: 0 });
    const addLog = get().addLog;
    addLog({ type: 'info', message: `[RCON] Sending deployment intent for ${jarName}...` });
    for (let i = 0; i <= 100; i += 20) {
      set({ deploymentProgress: i });
      if (i === 40) addLog({ type: 'info', message: `[RCON] Uploading ${jarName} to /plugins...` });
      await new Promise(r => setTimeout(r, 200));
    }
    if (get().rconSettings.autoReload) {
      addLog({ type: 'info', message: `[RCON] Executing command: /reload confirm` });
      await new Promise(r => setTimeout(r, 500));
      addLog({ type: 'success', message: `[RCON] Server reloaded. ${jarName} is now active.` });
    }
    set({ isDeploying: false, deploymentProgress: 0 });
    window.dispatchEvent(new CustomEvent('server-refresh'));
  },
  createProject: (blueprintId) => {
    const blueprint = PROJECT_BLUEPRINTS[blueprintId];
    if (!blueprint) return;

    const newArtifacts = blueprint.files.map(f => ({
      ...f,
      id: crypto.randomUUID(),
      originalContent: f.content
    }));

    set({
      artifacts: newArtifacts,
      activeArtifactId: newArtifacts[0]?.id || null,
      buildStatus: 'idle',
      lastBuildResult: null,
      logs: [],
      modifiedArtifactIds: []
    });
  }
}));