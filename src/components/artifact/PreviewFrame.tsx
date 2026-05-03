import React, { useMemo, useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { FileText, ShieldCheck, Box, User, Hash, Info, Activity, Monitor, Terminal, PlayCircle, Loader2, CheckCircle, RefreshCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
export function PreviewFrame() {
  const artifacts = useAppStore(s => s.artifacts);
  const activeId = useAppStore(s => s.activeArtifactId);
  const serverPreviewMode = useAppStore(s => s.serverPreviewMode);
  const setServerPreviewMode = useAppStore(s => s.setServerPreviewMode);
  const logs = useAppStore(s => s.logs);
  
  const activeArt = useMemo(() => artifacts.find(a => a.id === activeId), [artifacts, activeId]);
  const [isBooting, setIsBooting] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [lastReload, setLastReload] = useState<number>(Date.now());
  useEffect(() => {
    const handleRefresh = () => {
      setLastReload(Date.now());
      if (isLive) {
        // Show reload notification in "game"
      }
    };
    window.addEventListener('server-refresh', handleRefresh);
    return () => window.removeEventListener('server-refresh', handleRefresh);
  }, [isLive]);
  const handleBoot = () => {
    setIsBooting(true);
    setTimeout(() => {
      setIsBooting(false);
      setIsLive(true);
      setServerPreviewMode('live');
    }, 2000);
  };
  const manifestData = useMemo(() => {
    if (!activeArt) return null;
    const content = activeArt.content;
    const fileName = activeArt.fileName.toLowerCase();
    if (fileName === 'plugin.yml' || fileName === 'spigot.yml') {
      const name = content.match(/name:\s*(.*)/)?.[1] || 'Unknown Plugin';
      const version = content.match(/version:\s*(.*)/)?.[1] || '1.0.0';
      const main = content.match(/main:\s*(.*)/)?.[1] || 'com.example.Main';
      return { type: 'Spigot/Paper', name, version, main, author: 'Lumina Dev' };
    }
    if (fileName === 'fabric.mod.json') {
      try {
        const json = JSON.parse(content);
        return { type: 'Fabric', name: json.name, version: json.version, main: 'Entrypoint Defined', author: json.authors?.[0] || 'Lumina Dev' };
      } catch { return null; }
    }
    return null;
  }, [activeArt]);
  if (serverPreviewMode === 'live' && isLive) {
    return (
      <div className="h-full bg-black flex flex-col relative overflow-hidden select-none">
        {/* Draggable-style Terminal Overlay */}
        <motion.div 
          drag 
          dragMomentum={false}
          className="absolute top-10 left-10 w-80 h-48 bg-zinc-950/80 border border-zinc-800 backdrop-blur-md z-30 p-2 font-mono text-[10px] overflow-hidden shadow-2xl"
        >
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-1 mb-1 text-zinc-500 font-bold uppercase tracking-tighter">
            <Terminal className="w-3 h-3" /> Remote Server Console
          </div>
          <div className="h-full overflow-y-auto scrollbar-none space-y-0.5">
            {logs.slice(-20).map(log => (
              <div key={log.id} className="flex gap-2">
                <span className="text-zinc-700 shrink-0">[{format(log.timestamp, 'HH:mm:ss')}]</span>
                <span className="text-zinc-300 truncate">{log.message}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center opacity-40 blur-sm" />
        <div className="relative z-10 flex flex-col h-full items-center justify-center">
          <div className="text-6xl font-black text-white italic tracking-tighter drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] mb-12">
            MINECRAFT
          </div>
          <div className="space-y-4 w-64">
            <Button className="w-full h-12 bg-zinc-800 border-2 border-zinc-700 hover:bg-zinc-700 text-white font-bold rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              SINGLEPLAYER
            </Button>
            <Button className="w-full h-12 bg-[#10b981] border-2 border-[#059669] text-white font-bold rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              MULTIPLAYER (LOCAL)
            </Button>
            <Button className="w-full h-12 bg-zinc-800 border-2 border-zinc-700 hover:bg-zinc-700 text-white font-bold rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              OPTIONS...
            </Button>
          </div>
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 rounded-none">
              EAGLERCRAFT V1.20.1-LUMINA
            </Badge>
          </div>
          <AnimatePresence>
            {Date.now() - lastReload < 3000 && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute top-16 right-4 p-4 bg-zinc-900/90 border border-emerald-500/40 backdrop-blur shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <RefreshCcw className="w-4 h-4 text-emerald-500 animate-spin" />
                  <div className="text-[10px] font-black text-white uppercase italic">Server Reloaded - Plugin Active</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="absolute bottom-4 left-4 flex gap-4">
           <button onClick={() => setServerPreviewMode('manifest')} className="text-[10px] font-bold text-zinc-500 uppercase hover:text-white transition-colors">Return to Inspector</button>
        </div>
      </div>
    );
  }
  return (
    <div className="h-full bg-[#09090b] flex flex-col relative overflow-hidden select-none">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]" />
      <div className="p-8 relative z-10 flex flex-col h-full max-w-2xl mx-auto w-full">
        <header className="flex items-center justify-between mb-8">
           <div className="flex items-center gap-3">
              <Monitor className="w-5 h-5 text-zinc-500" />
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Live Preview Engine</span>
           </div>
           <Button 
            onClick={handleBoot} 
            disabled={isBooting}
            className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase rounded-none"
           >
             {isBooting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <PlayCircle className="w-3.5 h-3.5 mr-2" />}
             {isBooting ? "Booting Virtual Client..." : "Launch Live Test"}
           </Button>
        </header>
        {manifestData ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex items-center gap-6">
              <div className="w-20 h-20 bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(16,185,129,0.2)]">
                <Box className="w-10 h-10 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <Badge className="bg-emerald-500 text-black font-black uppercase text-[10px] rounded-none">
                  {manifestData.type} MANIFEST
                </Badge>
                <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">{manifestData.name}</h2>
                <div className="flex gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  <span className="flex items-center gap-1"><Hash className="w-3 h-3"/> v{manifestData.version}</span>
                  <span className="flex items-center gap-1"><User className="w-3 h-3"/> {manifestData.author}</span>
                </div>
              </div>
            </header>
            <section className="bg-zinc-900/50 border border-zinc-800 p-6 space-y-4">
              <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                <Info className="w-3.5 h-3.5" /> Registry Details
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-zinc-800 pb-2">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Main Entrypoint</span>
                  <span className="text-xs font-mono text-zinc-300">{manifestData.main}</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800 pb-2">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Protocol Version</span>
                  <span className="text-xs font-mono text-zinc-300">1.20.1-R0.1</span>
                </div>
              </div>
            </section>
          </div>
        ) : activeArt ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
             <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-2">
                <FileText className="w-8 h-8 text-zinc-700" />
             </div>
             <div className="space-y-2">
                <h3 className="text-white font-black uppercase italic text-xl">Source Inspector</h3>
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em] max-w-xs leading-relaxed">
                  Analyzing {activeArt.fileName} for project structure...
                </p>
             </div>
             <div className="grid grid-cols-2 gap-4 w-full pt-8">
                <div className="p-4 border border-zinc-900 bg-zinc-950/50">
                   <Activity className="w-4 h-4 text-blue-500 mb-2" />
                   <div className="text-[9px] text-zinc-600 font-bold uppercase">Line Count</div>
                   <div className="text-lg font-black text-zinc-300">{activeArt.content.split('\n').length} LOC</div>
                </div>
                <div className="p-4 border border-zinc-900 bg-zinc-950/50">
                   <ShieldCheck className="w-4 h-4 text-purple-500 mb-2" />
                   <div className="text-[9px] text-zinc-600 font-bold uppercase">Language</div>
                   <div className="text-lg font-black text-zinc-300 uppercase">{activeArt.language}</div>
                </div>
             </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}