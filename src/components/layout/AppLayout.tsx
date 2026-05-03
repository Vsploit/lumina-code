import React from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ActivityBar } from "./ActivityBar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAppStore } from "@/store/appStore";
import { Code2, Cpu, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { useHotkeys } from 'react-hotkeys-hook';
type AppLayoutProps = {
  children: React.ReactNode;
  container?: boolean;
  className?: string;
  contentClassName?: string;
};
export function AppLayout({ children, container = false, className, contentClassName }: AppLayoutProps): JSX.Element {
  const isMobile = useIsMobile();
  const currentSessionId = useAppStore(s => s.currentSessionId);
  const totalTokensUsed = useAppStore(s => s.totalTokensUsed);
  const isStreaming = useAppStore(s => s.isStreaming);
  const toggleExplorer = useAppStore(s => s.toggleExplorer);
  const isExplorerOpen = useAppStore(s => s.isExplorerOpen);
  useHotkeys('mod+b', (e) => {
    e.preventDefault();
    toggleExplorer();
  });
  const tokenLimit = 1000000;
  const tokenPercentage = Math.min((totalTokensUsed / tokenLimit) * 100, 100);
  return (
    <SidebarProvider defaultOpen={!isMobile} className="bg-zinc-950">
      <div className="flex h-screen w-full overflow-hidden bg-zinc-950">
        <ActivityBar />
        {isExplorerOpen && <AppSidebar />}
        <SidebarInset className={cn("bg-transparent transition-all duration-300 flex flex-col min-h-screen relative border-l border-zinc-900/50", className)}>
          {/* Mobile Header */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-zinc-800/50 bg-zinc-950/80 px-4 backdrop-blur-xl md:hidden shrink-0">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/20">
                 <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-black tracking-tighter text-zinc-100 uppercase">Lumina</span>
            </div>
          </header>
          <div className="relative flex-1 overflow-hidden">
            {container ? (
              <div className={cn("max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12 h-full overflow-y-auto custom-scrollbar", contentClassName)}>
                {children}
              </div>
            ) : (
              children
            )}
          </div>
          {/* Professional Status Bar */}
          <footer className="h-6 bg-zinc-950 border-t border-zinc-900 flex items-center justify-between px-4 shrink-0 z-40 select-none">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 bg-blue-500/10 rounded text-[8px] font-black text-blue-400 uppercase tracking-tighter">
                <Cpu className="w-2.5 h-2.5" />
                Lumina Core v3.0
              </div>
              <div className="flex items-center gap-2 group cursor-help">
                <Activity className={cn("w-2.5 h-2.5 transition-colors", isStreaming ? "text-blue-500 animate-pulse" : "text-zinc-600")} />
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest group-hover:text-zinc-400">
                  {isStreaming ? "Neural Uplink Active" : "Standby"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-4 hidden sm:flex">
                <div className="flex items-center gap-2 px-2 py-0.5 bg-zinc-900 border border-zinc-800">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <div className="flex flex-col">
                    <span className="text-[7px] text-zinc-500 font-black uppercase leading-none">AI Quota</span>
                    <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-tighter">Unlimited (Pro)</span>
                  </div>
                </div>
                <div className="w-24">
                  <Progress value={tokenPercentage} className="h-0.5 bg-zinc-900" />
                </div>
                <span className="text-[8px] font-mono text-zinc-600">{Math.round(tokenPercentage)}%</span>
              </div>
               <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 shadow-glow shadow-emerald-500/20" />
                  <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest">TLS 1.3</span>
               </div>
            </div>
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}