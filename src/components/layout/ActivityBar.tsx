import React from 'react';
import { Box, MessageSquare, Terminal, Settings, User, Pickaxe, Shield } from 'lucide-react';
import { useAppStore, SidebarTab } from '@/store/appStore';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
export function ActivityBar() {
  const activeTab = useAppStore(s => s.activeSidebarTab);
  const setActiveTab = useAppStore(s => s.setActiveSidebarTab);
  const setIsSettingsOpen = useAppStore(s => s.setIsSettingsOpen);
  const user = useAppStore(s => s.user);
  const isStreaming = useAppStore(s => s.isStreaming);
  const items = [
    { id: 'explorer' as SidebarTab, icon: Box, label: 'Mod Explorer' },
    { id: 'chat' as SidebarTab, icon: MessageSquare, label: 'AI Guide' },
    { id: 'sessions' as SidebarTab, icon: Terminal, label: 'Server Console' },
  ];
  return (
    <div className="w-12 h-full bg-[#18181b] border-r border-zinc-900 flex flex-col items-center py-4 shrink-0 z-50 relative overflow-hidden">
      {/* Subtle Creaking Stone Texture Overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]" />
      <TooltipProvider delayDuration={200}>
        <div className="flex-1 flex flex-col items-center gap-4 w-full relative z-10">
          <div className="mb-4">
            <Shield className="w-6 h-6 text-emerald-500 fill-emerald-500/20" />
          </div>
          {items.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "relative w-full h-12 flex items-center justify-center transition-all group",
                    activeTab === item.id ? "text-[#10b981]" : "text-zinc-600 hover:text-zinc-300"
                  )}
                >
                  {activeTab === item.id && (
                    <motion.div
                      layoutId="activity-indicator"
                      className="absolute left-0 w-[3px] h-8 bg-[#10b981] shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                    />
                  )}
                  <item.icon className={cn("w-5 h-5", activeTab === item.id && "drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]")} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-zinc-900 border-zinc-800 text-[9px] font-black uppercase tracking-widest text-white">
                {item.label}
              </TooltipContent>
            </Tooltip>
          ))}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="w-full h-12 flex items-center justify-center text-zinc-600 hover:text-emerald-400 transition-colors">
                <Pickaxe className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-zinc-900 border-zinc-800 text-[9px] font-black uppercase tracking-widest text-white">
              Forge Build
            </TooltipContent>
          </Tooltip>
          {/* Build Progress Micro-interaction */}
          {isStreaming && (
            <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-800 overflow-hidden">
               <motion.div 
                 initial={{ x: '-100%' }}
                 animate={{ x: '100%' }}
                 transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                 className="w-full h-full bg-[#10b981]"
               />
            </div>
          )}
        </div>
        <div className="flex flex-col items-center gap-4 w-full relative z-10">
          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => setIsSettingsOpen(true)} className="w-full h-12 flex items-center justify-center text-zinc-600 hover:text-zinc-300">
                <Settings className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-zinc-900 border-zinc-800 text-[9px] font-black uppercase text-white">Settings</TooltipContent>
          </Tooltip>
          <div className="w-8 h-8 rounded-none border border-emerald-500/30 flex items-center justify-center bg-zinc-900 text-emerald-500 font-black text-[10px] mb-2 cursor-help">
            {user?.username?.slice(0, 1).toUpperCase() || 'S'}
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}