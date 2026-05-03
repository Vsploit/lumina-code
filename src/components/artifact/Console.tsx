import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { Terminal, Trash2, Play, StopCircle, ListFilter, Users, Shield, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
export function Console() {
  const logs = useAppStore(s => s.logs);
  const clearLogs = useAppStore(s => s.clearLogs);
  const addLog = useAppStore(s => s.addLog);
  const serverPlayers = useAppStore(s => s.serverPlayers);
  const onlineStatus = useAppStore(s => s.onlineStatus);
  const setOnlineStatus = useAppStore(s => s.setOnlineStatus);
  const addServerPlayer = useAppStore(s => s.addServerPlayer);
  const removeServerPlayer = useAppStore(s => s.removeServerPlayer);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isServerMode, setIsServerMode] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'build'>('all');
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);
  const filteredLogs = filterType === 'build'
    ? logs.filter(l => l.type === 'build' || l.message.includes('[INFO]') || l.message.includes('[RCON]') || l.message.includes('[DEPLOY]'))
    : logs;
  const startServer = async () => {
    setOnlineStatus('starting');
    addLog({ type: 'info', message: '[Server thread/INFO]: Booting virtual environment...' });
    await new Promise(r => setTimeout(r, 600));
    addLog({ type: 'success', message: '[Server thread/INFO]: Done! Server listening on port 25565' });
    setOnlineStatus('online');
  };
  const getLogColor = (message: string, type: string) => {
    if (message.includes('[ERROR]') || type === 'error') return 'text-red-500 font-bold';
    if (message.includes('[BUILD SUCCESS]') || type === 'success') return 'text-emerald-400 font-black';
    if (message.includes('[RCON]')) return 'text-cyan-400 font-bold italic';
    if (message.includes('[DEPLOY]')) return 'text-blue-400 font-black italic';
    if (message.includes('[Server thread/INFO]')) return 'text-zinc-300';
    if (message.includes('<')) return 'text-cyan-400';
    return 'text-zinc-500';
  };
  return (
    <div className="flex flex-col h-full bg-[#09090b] font-mono text-xs border-t border-zinc-900">
      <header className="h-10 flex items-center justify-between px-4 border-b border-zinc-900 bg-zinc-900/40 shrink-0">
        <div className="flex items-center gap-3">
          <Terminal className="w-3.5 h-3.5 text-zinc-500" />
          <div className="flex items-center gap-2">
            <button onClick={() => setIsServerMode(true)} className={cn("text-[9px] font-bold uppercase tracking-widest px-2 py-1", isServerMode ? "bg-emerald-500/20 text-emerald-400" : "text-zinc-600")}>Server</button>
            <button onClick={() => setIsServerMode(false)} className={cn("text-[9px] font-bold uppercase tracking-widest px-2 py-1", !isServerMode ? "bg-blue-500/20 text-blue-400" : "text-zinc-600")}>RCON</button>
          </div>
          {onlineStatus === 'online' && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-zinc-800 border border-zinc-700 ml-2">
              <Users className="w-3 h-3 text-emerald-500" />
              <span className="text-[9px] text-zinc-300 font-bold">{serverPlayers.length}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setFilterType(filterType === 'all' ? 'build' : 'all')} className={cn("h-7 text-[9px] font-black uppercase rounded-none", filterType === 'build' ? "text-blue-400 bg-blue-500/10" : "text-zinc-600")}>
            <ListFilter className="w-3 h-3 mr-1.5" /> Filter Logs
          </Button>
          {onlineStatus === 'offline' ? (
            <Button size="sm" variant="ghost" onClick={startServer} className="h-7 text-emerald-500 hover:bg-emerald-500/10 text-[9px] font-black uppercase">
              <Play className="w-3 h-3 mr-1.5" /> Start
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setOnlineStatus('offline')} className="h-7 text-red-400 hover:bg-red-400/10 text-[9px] font-black uppercase">
              <StopCircle className="w-3 h-3 mr-1.5" /> Stop
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={clearLogs} className="h-7 w-7 text-zinc-600"><Trash2 className="w-3 h-3" /></Button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-0.5 custom-scrollbar bg-black/60 relative">
        {filteredLogs.map((log) => (
          <div key={log.id} className="flex gap-3 group animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-zinc-700 shrink-0 select-none">[{format(log.timestamp, 'HH:mm:ss')}]</span>
            <span className={cn("break-words font-medium", getLogColor(log.message, log.type))}>
              {log.message.startsWith('[RCON]') && <ArrowRight className="inline w-2.5 h-2.5 mr-1" />}
              {log.message}
            </span>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>
    </div>
  );
}