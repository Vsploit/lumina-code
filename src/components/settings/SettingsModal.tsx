import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from '@/store/appStore';
import { Key, Globe, Shield, Link, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
export function SettingsModal() {
  const isOpen = useAppStore((s) => s.isSettingsOpen);
  const setIsSettingsOpen = useAppStore((s) => s.setIsSettingsOpen);
  const apiKey = useAppStore((s) => s.apiKey);
  const setApiKey = useAppStore((s) => s.setApiKey);
  const githubToken = useAppStore((s) => s.githubToken);
  const setGithubToken = useAppStore((s) => s.setGithubToken);
  const user = useAppStore((s) => s.user);
  const rconSettings = useAppStore((s) => s.rconSettings);
  const updateRconSettings = useAppStore((s) => s.updateRconSettings);
  return (
    <Dialog open={isOpen} onOpenChange={setIsSettingsOpen}>
      <DialogContent className="bg-[#18181b] border-2 border-zinc-800 text-zinc-50 max-w-2xl rounded-none shadow-[12px_12px_0px_0px_rgba(0,0,0,0.5)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-black italic uppercase tracking-tight">
            <Shield className="w-5 h-5 text-emerald-500" /> Workspace Registry
          </DialogTitle>
          <DialogDescription className="sr-only">Configure your workspace identity and API connectivity.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="account" className="w-full">
          <TabsList className="bg-black/40 border border-zinc-800 p-1 w-full rounded-none h-12">
            <TabsTrigger value="account" className="flex-1 rounded-none text-[10px] font-black uppercase data-[state=active]:bg-zinc-800">Account</TabsTrigger>
            <TabsTrigger value="keys" className="flex-1 rounded-none text-[10px] font-black uppercase data-[state=active]:bg-zinc-800">API Keys</TabsTrigger>
            <TabsTrigger value="deployment" className="flex-1 rounded-none text-[10px] font-black uppercase data-[state=active]:bg-zinc-800">Deployment</TabsTrigger>
          </TabsList>
          <TabsContent value="account" className="py-6 space-y-6">
            <div className="p-4 bg-black border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-zinc-800 border border-emerald-500/30 flex items-center justify-center font-black text-emerald-500">
                    {user?.username?.charAt(0).toUpperCase() || '?'}
                 </div>
                 <div>
                    <div className="text-xs font-black text-white uppercase italic">{user?.username}</div>
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{user?.email}</div>
                 </div>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/40 uppercase text-[9px] rounded-none">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Identity
              </Badge>
            </div>
            <div className="space-y-4">
               <Label className="text-[10px] font-black text-zinc-400 uppercase tracking-tight">Linked Providers</Label>
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border border-zinc-800 bg-zinc-900/50 flex items-center justify-between">
                     <span className="text-[10px] font-bold uppercase">Direct Access</span>
                     <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-glow shadow-emerald-500/20" />
                  </div>
                  <div className="p-4 border border-zinc-800 bg-zinc-900/50 flex items-center justify-between group cursor-pointer hover:border-blue-500/50">
                     <span className="text-[10px] font-bold uppercase">Google Link</span>
                     {user?.provider === 'google' ? (
                       <div className="w-2 h-2 rounded-full bg-blue-500 shadow-glow shadow-blue-500/20" />
                     ) : (
                       <Link className="w-3 h-3 text-zinc-600 group-hover:text-blue-500" />
                     )}
                  </div>
               </div>
            </div>
          </TabsContent>
          <TabsContent value="keys" className="py-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-zinc-400 uppercase tracking-tight flex items-center gap-2"><Key className="w-3 h-3" /> Anthropic Key</Label>
                <Input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="bg-[#09090b] border-zinc-800 font-mono text-xs h-10 rounded-none" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-zinc-400 uppercase tracking-tight flex items-center gap-2"><Globe className="w-3 h-3" /> GitHub Token</Label>
                <Input type="password" value={githubToken} onChange={(e) => setGithubToken(e.target.value)} className="bg-[#09090b] border-zinc-800 font-mono text-xs h-10 rounded-none" />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="deployment" className="py-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-zinc-400 uppercase">RCON Host</Label>
                <Input value={rconSettings.host} onChange={(e) => updateRconSettings({...rconSettings, host: e.target.value})} className="bg-black rounded-none" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-zinc-400 uppercase">RCON Port</Label>
                <Input value={rconSettings.port} onChange={(e) => updateRconSettings({...rconSettings, port: e.target.value})} className="bg-black rounded-none" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800">
               <span className="text-[10px] font-black text-white uppercase italic">Auto-Reload Sync</span>
               <Switch checked={rconSettings.autoReload} onCheckedChange={(val) => updateRconSettings({...rconSettings, autoReload: val})} />
            </div>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button onClick={() => setIsSettingsOpen(false)} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black h-12 rounded-none uppercase italic">
            SYNCHRONIZE PROFILE
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}