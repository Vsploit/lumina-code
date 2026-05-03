import React, { useEffect } from 'react';
import { Command } from 'cmdk';
import { useAppStore, AVAILABLE_MODELS } from '@/store/appStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Search, MessageSquare, Cpu, Plus, Settings, FileCode, GitCommit, Layout, Moon, Download } from 'lucide-react';
export function CommandPalette() {
  const isOpen = useAppStore(s => s.isCommandPaletteOpen);
  const setOpen = useAppStore(s => s.setCommandPaletteOpen);
  const sessions = useAppStore(s => s.sessions);
  const setCurrentSessionId = useAppStore(s => s.setCurrentSessionId);
  const setModel = useAppStore(s => s.setModel);
  const setIsSettingsOpen = useAppStore(s => s.setIsSettingsOpen);
  const toggleExplorer = useAppStore(s => s.toggleExplorer);
  const setTheme = useAppStore(s => s.setTheme);
  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="overflow-hidden p-0 bg-zinc-950/90 border-zinc-800 backdrop-blur-2xl shadow-2xl max-w-xl">
        <DialogHeader className="px-4 py-3 border-b border-zinc-800">
          <DialogTitle className="font-black text-lg tracking-tight">Command Palette</DialogTitle>
          <DialogDescription className="text-sm text-zinc-500 sr-only">Quickly access actions, switch models, and configure settings.</DialogDescription>
        </DialogHeader>
        <Command className="rounded-none border-none bg-transparent">
          <div className="flex items-center border-b border-zinc-800 px-4">
            <Search className="mr-3 h-4 w-4 shrink-0 text-zinc-500" />
            <Command.Input
              placeholder="Search actions, git commands, models..."
              className="flex h-14 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <Command.List className="max-h-[400px] overflow-y-auto p-2 scrollbar-none">
            <Command.Empty className="py-12 text-center text-sm text-zinc-600 font-bold uppercase tracking-widest">No results found.</Command.Empty>
            <Command.Group heading="File & Workspace" className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
              <Command.Item onSelect={() => { toggleExplorer(); setOpen(false); }} className="flex cursor-pointer select-none items-center justify-between rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                <div className="flex items-center">
                  <Layout className="mr-3 h-4 w-4 text-blue-500" /> Toggle Sidebar
                </div>
                <span className="text-[10px] font-mono text-zinc-600">⌘B</span>
              </Command.Item>
              <Command.Item onSelect={() => { setOpen(false); }} className="flex cursor-pointer select-none items-center rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                <FileCode className="mr-3 h-4 w-4 text-emerald-500" /> Create New File
              </Command.Item>
              <Command.Item onSelect={() => { setOpen(false); }} className="flex cursor-pointer select-none items-center rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                <Download className="mr-3 h-4 w-4 text-amber-500" /> Export Project Source
              </Command.Item>
            </Command.Group>
            <Command.Group heading="Git & Deployment" className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-600 mt-4">
              <Command.Item onSelect={() => { setOpen(false); }} className="flex cursor-pointer select-none items-center rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                <GitCommit className="mr-3 h-4 w-4 text-blue-400" /> Commit Current Changes
              </Command.Item>
            </Command.Group>
            <Command.Group heading="Environment" className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-600 mt-4">
              {AVAILABLE_MODELS.map(m => (
                <Command.Item key={m.id} onSelect={() => { setModel(m.id); setOpen(false); }} className="flex cursor-pointer select-none items-center rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                  <Cpu className="mr-3 h-4 w-4" style={{ color: m.color }} /> Switch to {m.name}
                </Command.Item>
              ))}
              <Command.Item onSelect={() => { setTheme('neon'); setOpen(false); }} className="flex cursor-pointer select-none items-center rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                <Moon className="mr-3 h-4 w-4 text-purple-500" /> Change to Neon Theme
              </Command.Item>
              <Command.Item onSelect={() => { setIsSettingsOpen(true); setOpen(false); }} className="flex cursor-pointer select-none items-center rounded-md px-3 py-2.5 text-sm text-zinc-300 outline-none aria-selected:bg-zinc-800 aria-selected:text-zinc-100">
                <Settings className="mr-3 h-4 w-4 text-zinc-500" /> Configure Workspace API Keys
              </Command.Item>
            </Command.Group>
          </Command.List>
          <div className="p-3 border-t border-zinc-800 bg-zinc-900/20 flex items-center justify-between text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}