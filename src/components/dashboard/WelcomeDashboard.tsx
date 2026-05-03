import React, { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import { chatService } from '@/lib/chat';
import { Plus, History, Server, Pickaxe, Sword, Package, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { PROJECT_BLUEPRINTS } from '@/lib/templates';
function TiltCard({ children, onClick, className }: { children: React.ReactNode, onClick?: () => void, className?: string }) {
  return (
    <motion.div whileHover={{ y: -5, scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onClick} className={className}>
      {children}
    </motion.div>
  );
}
export function WelcomeDashboard() {
  const [isCreating, setIsCreating] = useState(false);
  const sessions = useAppStore(s => s.sessions);
  const totalTokens = useAppStore(s => s.totalTokensUsed);
  const totalExports = useAppStore(s => s.totalExports);
  const setCurrentSessionId = useAppStore(s => s.setCurrentSessionId);
  const setIsSettingsOpen = useAppStore(s => s.setIsSettingsOpen);
  const setSessions = useAppStore(s => s.setSessions);
  const setMessages = useAppStore(s => s.setMessages);
  const reconstructArtifacts = useAppStore(s => s.reconstructArtifacts);
  const createProject = useAppStore(s => s.createProject);
  const chartData = useMemo(() => [
    { name: 'Mon', usage: 400 }, { name: 'Tue', usage: 300 }, { name: 'Wed', usage: 600 },
    { name: 'Thu', usage: 800 }, { name: 'Fri', usage: 500 }, { name: 'Sat', usage: 900 },
    { name: 'Sun', usage: Math.max(100, Math.min(totalTokens / 100, 1000)) },
  ], [totalTokens]);
  const handleStart = useCallback(async (prompt?: string) => {
    const res = await chatService.createSession(prompt ? `Draft: ${prompt.slice(0, 20)}...` : "New Workspace", undefined, prompt);
    if (res.success && res.data) {
      const list = await chatService.listSessions();
      if (list.success) setSessions(list.data || []);
      setCurrentSessionId(res.data.sessionId);
      await chatService.switchSession(res.data.sessionId);
      const msgRes = await chatService.getMessages();
      if (msgRes.success && msgRes.data) setMessages(msgRes.data.messages || []);
      reconstructArtifacts();
    }
  }, [setCurrentSessionId, setMessages, reconstructArtifacts, setSessions]);

  const handleBlueprint = useCallback(async (id: string) => {
    setIsCreating(true);
    try {
      await handleStart(`Bootstrap a new ${PROJECT_BLUEPRINTS[id].name} project.`);
      createProject(id);
    } finally {
      setIsCreating(false);
    }
  }, [handleStart, createProject]);

  const handleSwitch = useCallback(async (sessionId: string) => {
    setCurrentSessionId(sessionId);
    await chatService.switchSession(sessionId);
    const msgRes = await chatService.getMessages();
    if (msgRes.success && msgRes.data) setMessages(msgRes.data.messages || []);
    reconstructArtifacts();
  }, [setCurrentSessionId, setMessages, reconstructArtifacts]);

  if (isCreating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#09090b]">
        <Loader2 className="w-12 h-12 text-[#10b981] animate-spin mb-4" />
        <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Forging Workspace...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#09090b] min-h-screen">
      <div className="py-8 md:py-10 lg:py-12 flex flex-col items-center space-y-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4 pt-12 shrink-0">
          <h1 className="text-6xl font-black tracking-tight text-white mb-2 uppercase italic drop-shadow-[4px_4px_0px_rgba(16,185,129,0.3)]">
            LUMINA <span className="text-[#10b981]">MC</span>
          </h1>
          <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.4em] font-bold">Neural Minecraft Engine // DEV PORTAL</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full shrink-0">
          <TiltCard onClick={() => handleStart()} className="min-w-0">
            <Card className="p-8 h-full bg-[#18181b] border-2 border-zinc-800 rounded-none hover:border-[#10b981] transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] flex flex-col items-center text-center">
              <Plus className="w-10 h-10 text-[#10b981] mb-4" />
              <h3 className="text-white font-black text-lg uppercase mb-2">Initialize Core</h3>
              <p className="text-zinc-500 text-xs font-bold uppercase">Start clean workspace</p>
            </Card>
          </TiltCard>
          <TiltCard onClick={() => setIsSettingsOpen(true)} className="min-w-0">
            <Card className="p-8 h-full bg-[#18181b] border-2 border-zinc-800 rounded-none hover:border-blue-500 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] flex flex-col items-center text-center">
              <Server className="w-10 h-10 text-blue-500 mb-4" />
              <h3 className="text-white font-black text-lg uppercase mb-2">Matrix Link</h3>
              <p className="text-zinc-500 text-xs font-bold uppercase">Configure Registry</p>
            </Card>
          </TiltCard>
          <div className="min-w-0 h-full">
            <Card className="p-8 h-full bg-[#18181b] border-2 border-zinc-800 rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] flex flex-col items-center text-center relative overflow-hidden">
              <div className="h-[120px] w-full mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <Area type="step" dataKey="usage" stroke="#10b981" fillOpacity={0.2} fill="#10b981" strokeWidth={3} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-2 mb-1 z-10">
                <Package className="w-3 h-3 text-emerald-500" />
                <span className="text-white font-black text-xs uppercase">{totalExports} Exports</span>
              </div>
            </Card>
          </div>
        </div>
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-12 mt-4 shrink-0 pb-12">
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-zinc-500 font-black text-[10px] uppercase tracking-widest border-b border-zinc-800 pb-3">
              <Sword className="w-4 h-4 text-[#10b981]" /> Blueprints
            </div>
            <div className="grid grid-cols-1 gap-3">
              {Object.values(PROJECT_BLUEPRINTS).map((bp) => (
                <button 
                  key={bp.id} 
                  onClick={() => handleBlueprint(bp.id)} 
                  className="flex items-center gap-4 p-4 bg-[#18181b] border-2 border-zinc-800 hover:border-[#10b981] transition-all text-left shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]"
                >
                  <Pickaxe className="w-5 h-5 text-zinc-500" />
                  <div>
                    <div className="text-sm font-black text-white uppercase italic">{bp.name}</div>
                    <div className="text-[9px] text-zinc-600 font-bold uppercase">{bp.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-zinc-500 font-black text-[10px] uppercase tracking-widest border-b border-zinc-800 pb-3">
              <History className="w-4 h-4 text-blue-500" /> Recent Worlds
            </div>
            <div className="space-y-3">
              {sessions.slice(0, 4).map(s => (
                <button key={s.id} onClick={() => handleSwitch(s.id)} className="w-full p-4 bg-[#18181b] border-2 border-zinc-800 hover:border-blue-500 transition-all flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                   <span className="text-sm font-black text-white uppercase italic truncate max-w-[150px]">{s.title}</span>
                   <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">LOAD</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}