import React, { useState, useMemo } from "react";
import { Plus, Trash2, Code2, Clock, Search, Info, ShieldCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
} from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/appStore";
import { chatService } from "@/lib/chat";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
function SessionThumbnail({ id }: { id: string }) {
  const colors = ["#3b82f6", "#a855f7", "#10b981", "#f59e0b", "#ef4444"];
  const seed = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const mainColor = colors[seed % colors.length];
  return (
    <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center bg-zinc-900 overflow-hidden border border-zinc-800">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="10" height="10" rx="2" fill={mainColor} fillOpacity="0.4" />
        <circle cx="22" cy="12" r="5" fill={mainColor} fillOpacity="0.8" />
        <rect x="14" y="18" width="12" height="8" rx="2" fill={mainColor} fillOpacity="0.6" />
      </svg>
    </div>
  );
}
export function AppSidebar(): JSX.Element {
  const sessions = useAppStore(s => s.sessions);
  const currentSessionId = useAppStore(s => s.currentSessionId);
  const setSessions = useAppStore(s => s.setSessions);
  const setCurrentSessionId = useAppStore(s => s.setCurrentSessionId);
  const setMessages = useAppStore(s => s.setMessages);
  const reconstructArtifacts = useAppStore(s => s.reconstructArtifacts);
  const [filter, setFilter] = useState("");
  const filteredSessions = useMemo(() =>
    sessions.filter(s => s.title.toLowerCase().includes(filter.toLowerCase()))
  , [sessions, filter]);
  const handleNewChat = async () => {
    try {
      const res = await chatService.createSession();
      if (res.success && res.data) {
        const newList = await chatService.listSessions();
        if (newList.success) setSessions(newList.data || []);
        setCurrentSessionId(res.data.sessionId);
        chatService.switchSession(res.data.sessionId);
        setMessages([]);
      }
    } catch (error) {
      toast.error("Failed to create session");
    }
  };
  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await chatService.deleteSession(id);
      if (res.success) {
        const newList = await chatService.listSessions();
        if (newList.success) setSessions(newList.data || []);
        if (currentSessionId === id) {
          setCurrentSessionId(null);
          setMessages([]);
        }
        toast.success("Session Deleted");
      }
    } catch (error) {
      toast.error("Delete failed");
    }
  };
  const handleSwitchSession = async (id: string) => {
    if (id === currentSessionId) return;
    setCurrentSessionId(id);
    chatService.switchSession(id);
    const res = await chatService.getMessages();
    if (res.success && res.data) {
      setMessages(res.data.messages);
      reconstructArtifacts();
    }
  };
  return (
    <Sidebar className="border-r border-zinc-900 bg-zinc-950">
      <SidebarHeader className="p-4 space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/40">
              <Code2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight text-zinc-100">Lumina IDE</span>
          </div>
          <div className="px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[9px] font-bold text-blue-400 uppercase tracking-tighter">
            PRO
          </div>
        </div>
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-zinc-100 to-zinc-300 hover:from-white hover:to-zinc-200 text-zinc-950 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-blue-900/10"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
        <div className="relative px-2">
          <Search className="absolute left-4 top-2 h-3.5 w-3.5 text-zinc-600" />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search sessions..."
            className="h-8 bg-zinc-900 border-zinc-800 text-xs pl-8 placeholder:text-zinc-700 focus:ring-1 focus:ring-blue-500/50"
          />
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 scrollbar-none">
        <SidebarGroup>
          <div className="px-3 mb-2 flex items-center justify-between text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3" /> Recent Activity
            </div>
          </div>
          <SidebarMenu>
            {filteredSessions.map((session) => (
              <SidebarMenuItem key={session.id}>
                <SidebarMenuButton
                  onClick={() => handleSwitchSession(session.id)}
                  className={cn(
                    "group relative w-full flex items-center gap-3 px-3 py-3 h-auto rounded-lg transition-all",
                    currentSessionId === session.id
                      ? "bg-blue-600/10 text-blue-400"
                      : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"
                  )}
                >
                  <SessionThumbnail id={session.id} />
                  <div className="flex flex-col items-start min-w-0 flex-1 gap-0.5">
                    <span className="truncate text-xs font-bold w-full uppercase tracking-tight leading-none">{session.title}</span>
                    <span className="text-[9px] text-zinc-700 font-medium uppercase tracking-tighter">
                      {formatDistanceToNow(session.lastActive)} ago
                    </span>
                  </div>
                </SidebarMenuButton>
                <SidebarMenuAction
                  onClick={(e) => handleDeleteSession(session.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-opacity"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </SidebarMenuAction>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-zinc-900 bg-zinc-950/80 backdrop-blur-xl">
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5 p-3 bg-zinc-900/50 rounded-xl border border-zinc-800/50">
             <div className="flex items-center gap-2 text-zinc-400">
               <Info className="w-3 h-3" />
               <span className="text-[9px] font-bold uppercase tracking-wider">AI Request Limits</span>
             </div>
             <p className="text-[9px] text-zinc-600 leading-relaxed">
               Lumina has a request limit across all users. Please use queries thoughtfully.
             </p>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <p className="text-[10px] text-zinc-400 font-bold tracking-tighter uppercase">Lumina Pro 1.0</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <p className="text-[9px] text-zinc-600 font-medium uppercase">Matrix Connected</p>
              </div>
            </div>
            <ShieldCheck className="w-4 h-4 text-zinc-700" />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}