import React, { useEffect, useMemo } from 'react';
import { useAppStore, AVAILABLE_MODELS } from '@/store/appStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageList } from '@/components/chat/MessageList';
import { ArtifactPanel } from '@/components/artifact/ArtifactPanel';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { WelcomeDashboard } from '@/components/dashboard/WelcomeDashboard';
import { CommandPalette } from '@/components/command/CommandPalette';
import { ParticleBackground } from '@/components/layout/ParticleBackground';
import { AuthView } from '@/components/auth/AuthView';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Badge } from '@/components/ui/badge';
import { chatService } from '@/lib/chat';
import { Search } from 'lucide-react';
import { Toaster } from 'sonner';
export function HomePage() {
  const user = useAppStore(s => s.user);
  const theme = useAppStore(s => s.theme);
  const currentSessionId = useAppStore(s => s.currentSessionId);
  const modelId = useAppStore(s => s.model);
  const apiKey = useAppStore(s => s.apiKey);
  const setSessions = useAppStore(s => s.setSessions);
  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);
  useEffect(() => {
    if (user?.isAuthenticated) {
      chatService.listSessions().then(res => {
        if (res.success) setSessions(res.data);
      });
    }
  }, [user?.isAuthenticated, setSessions]);
  const selectedModel = useMemo(() => 
    AVAILABLE_MODELS.find(m => m.id === modelId) || AVAILABLE_MODELS[0]
  , [modelId]);
  if (!user?.isAuthenticated) {
    return <AuthView />;
  }
  const showDashboard = !currentSessionId;
  return (
    <AppLayout container={showDashboard}>
      <ParticleBackground />
      <CommandPalette />
      {showDashboard ? (
        <WelcomeDashboard />
      ) : (
        <div className="h-full flex flex-col overflow-hidden">
          <header className="h-10 border-b border-zinc-900 flex items-center justify-between px-6 bg-zinc-950/40 backdrop-blur-3xl shrink-0 z-20">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">MC WORKSPACE</span>
                <span className="text-[10px] text-zinc-700">/</span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">
                  LUMINA MC: {selectedModel.name}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 gap-2">
                <Search className="w-3 h-3 text-zinc-600" />
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">⌘K Commands</span>
              </div>
              <Badge variant="outline" className="border-emerald-500/50 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase h-6 px-3">
                {apiKey ? "NEURAL LINK ACTIVE" : "LOCAL MODE"}
              </Badge>
            </div>
          </header>
          <ResizablePanelGroup direction="horizontal" className="flex-1 overflow-hidden">
            <ResizablePanel defaultSize={35} minSize={25}>
              <main className="flex-1 relative overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <MessageList />
                </div>
                <div className="p-4">
                  <ChatInput />
                </div>
              </main>
            </ResizablePanel>
            <ResizableHandle className="w-[1px] bg-zinc-900 hover:bg-emerald-500/50" />
            <ResizablePanel defaultSize={65} minSize={30}>
              <ArtifactPanel />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      )}
      <SettingsModal />
      <Toaster theme="dark" position="top-center" richColors />
    </AppLayout>
  );
}