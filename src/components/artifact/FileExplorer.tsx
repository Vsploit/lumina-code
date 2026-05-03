import React, { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { FileCode, Search, Plus, FileText, Settings, FolderClosed, MoreVertical, FileJson, FileType, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
export function FileExplorer() {
  const artifacts = useAppStore(s => s.artifacts);
  const activeId = useAppStore(s => s.activeArtifactId);
  const setActiveId = useAppStore(s => s.setActiveArtifactId);
  const addArtifact = useAppStore(s => s.addArtifact);
  const contextFiles = useAppStore(s => s.contextFiles);
  const toggleContextFile = useAppStore(s => s.toggleContextFile);
  const isStreaming = useAppStore(s => s.isStreaming);
  const [search, setSearch] = useState('');
  const filtered = artifacts.filter(a => 
    a.fileName.toLowerCase().includes(search.toLowerCase())
  );
  const handleNewFile = () => {
    const name = prompt("File name (e.g. index.ts):");
    if (name) {
      addArtifact({
        fileName: name,
        language: name.split('.').pop() || 'typescript',
        content: '// New file contents...'
      });
    }
  };
  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop();
    switch (ext) {
      case 'json': return <FileJson className="w-4 h-4" />;
      case 'tsx':
      case 'ts': return <FileType className="w-4 h-4 text-blue-400" />;
      default: return <FileCode className="w-4 h-4" />;
    }
  };
  return (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-900">
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            <FolderClosed className="w-3.5 h-3.5" />
            Explorer
          </div>
          <Button variant="ghost" size="icon" onClick={handleNewFile} className="h-6 w-6 text-zinc-500 hover:text-zinc-100">
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500" />
          <Input 
            placeholder="Search files..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 bg-zinc-900 border-zinc-800 text-xs text-zinc-300 placeholder:text-zinc-600 focus:ring-1 focus:ring-blue-500/50"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5 custom-scrollbar">
        {filtered.map(art => {
          const isContext = contextFiles.includes(art.fileName);
          return (
            <div 
              key={art.id} 
              className={cn(
                "group relative w-full flex items-center gap-2 px-3 py-1.5 rounded-md transition-all",
                activeId === art.id 
                  ? "bg-blue-500/10 text-blue-400" 
                  : "text-zinc-500 hover:bg-zinc-900/50 hover:text-zinc-300"
              )}
            >
              <button
                onClick={() => setActiveId(art.id)}
                className="flex items-center gap-2.5 min-w-0 flex-1"
              >
                <div className="relative">
                  {getFileIcon(art.fileName)}
                  {isStreaming && activeId === art.id && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping" />
                  )}
                </div>
                <span className={cn("text-xs font-medium truncate", activeId === art.id && "font-bold")}>
                  {art.fileName}
                </span>
              </button>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                <button 
                  onClick={() => toggleContextFile(art.fileName)}
                  title="Reference this file in chat"
                  className={cn(
                    "p-1 rounded hover:bg-zinc-800 transition-colors",
                    isContext ? "text-blue-400" : "text-zinc-600"
                  )}
                >
                  {isContext ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="py-8 text-center text-zinc-700">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-20" />
            <p className="text-[10px] font-bold uppercase tracking-widest">No files found</p>
          </div>
        )}
      </div>
      <div className="p-4 border-t border-zinc-900 space-y-3">
        <div className="flex items-center justify-between text-[9px] font-bold text-zinc-600 uppercase">
          <div className="flex items-center gap-2">
            <Settings className="w-3 h-3" />
            Local Workspace
          </div>
          <Badge variant="outline" className="h-4 px-1 text-[8px] border-zinc-800 text-zinc-600">V1.0</Badge>
        </div>
      </div>
    </div>
  );
}