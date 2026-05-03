import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Editor } from '@monaco-editor/react';
import { useAppStore } from '@/store/appStore';
import { X, Code, GitCompare, Play, Sparkles, Loader2, Hammer, Shield, CheckCircle2, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Console } from './Console';
import { PreviewFrame } from './PreviewFrame';
import { DiffView } from './DiffView';
import { CommitDialog } from '@/components/github/CommitDialog';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { toast } from 'sonner';
import { exportAsJar } from '@/lib/export-utils';
export function ArtifactPanel() {
  const artifacts = useAppStore(s => s.artifacts);
  const activeArtifactId = useAppStore(s => s.activeArtifactId);
  const modifiedIds = useAppStore(s => s.modifiedArtifactIds);
  const isStreaming = useAppStore(s => s.isStreaming);
  const setActiveArtifactId = useAppStore(s => s.setActiveArtifactId);
  const updateArtifactContent = useAppStore(s => s.updateArtifactContent);
  const markArtifactModified = useAppStore(s => s.markArtifactModified);
  const viewMode = useAppStore(s => s.viewMode);
  const removeArtifact = useAppStore(s => s.removeArtifact);
  const setViewMode = useAppStore(s => s.setViewMode);
  const buildStatus = useAppStore(s => s.buildStatus);
  const setBuildStatus = useAppStore(s => s.setBuildStatus);
  const isDeploying = useAppStore(s => s.isDeploying);
  const deployArtifact = useAppStore(s => s.deployArtifact);
  const addLog = useAppStore(s => s.addLog);
  const theme = useAppStore(s => s.theme);
  const [commitOpen, setCommitOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const monacoEditorRef = useRef<any>(null);
  const activeArt = useMemo(() => artifacts.find(a => a.id === activeArtifactId), [artifacts, activeArtifactId]);
  const handleCompile = async () => {
    if (buildStatus === 'building') return;
    setBuildStatus('building');
    addLog({ type: 'build', message: '[INFO] --- maven-compiler-plugin:3.11.0:compile (default-compile) ---' });
    setTimeout(() => addLog({ type: 'build', message: '[INFO] Compiling source files...' }), 1000);
    setTimeout(async () => {
      addLog({ type: 'success', message: '[INFO] BUILD SUCCESS - JAR forged' });
      setBuildStatus('success');
      await deployArtifact('lumina-plugin.jar');
      toast.success("Build Successful", { description: "Plugin compiled and deployed to virtual server." });
    }, 2500);
  };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.jar')) {
      toast.promise(deployArtifact(file.name), {
        loading: `Deploying ${file.name}...`,
        success: `${file.name} deployed successfully`,
        error: 'Deployment failed'
      });
    }
  };
  return (
    <div 
      className={cn("flex flex-col h-full bg-[#1e1e1e] relative", isDragging && "ring-2 ring-emerald-500 ring-inset")}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-emerald-500/10 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none">
          <Upload className="w-12 h-12 text-emerald-500 mb-4 animate-bounce" />
          <p className="text-emerald-500 font-black uppercase text-sm italic">Drop JAR to deploy to remote server</p>
        </div>
      )}
      <header className="h-9 flex items-center bg-zinc-900 border-b border-black/50 px-2 shrink-0 z-20">
        <div className="flex gap-0.5 overflow-x-auto scrollbar-none flex-1">
          {artifacts.map(art => (
            <div
              key={art.id}
              onClick={() => setActiveArtifactId(art.id)}
              className={cn(
                "group h-8 px-4 flex items-center gap-2 cursor-pointer transition-all relative min-w-[120px] max-w-[200px] border-r border-black/20",
                activeArtifactId === art.id ? "bg-[#1e1e1e] text-zinc-100" : "bg-zinc-900 text-zinc-500 hover:bg-[#252525] hover:text-zinc-300"
              )}
            >
              <Code className={cn("w-3.5 h-3.5", activeArtifactId === art.id ? "text-emerald-400" : "text-zinc-600")} />
              <span className="text-[11px] truncate">{art.fileName}</span>
              {modifiedIds.includes(art.id) && <div className="w-1.5 h-1.5 rounded-full bg-blue-500/80 ml-auto shrink-0" />}
              <button onClick={(e) => { e.stopPropagation(); removeArtifact(art.id); }} className="opacity-0 group-hover:opacity-100 hover:bg-zinc-700 p-0.5 rounded transition-opacity"><X className="w-3 h-3" /></button>
              {activeArtifactId === art.id && <div className="absolute top-0 left-0 right-0 h-[1px] bg-emerald-500" />}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1 ml-4 border-l border-zinc-800 pl-2">
           <button onClick={() => deployArtifact(activeArt?.fileName + '.jar')} disabled={isDeploying} title="Push via RCON" className={cn("p-1.5 rounded transition-colors", isDeploying ? "text-blue-500 animate-pulse" : "text-zinc-500 hover:text-blue-400")}>
             {isDeploying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
           </button>
           <button onClick={handleCompile} disabled={buildStatus === 'building'} title="Forge & Deploy" className={cn("p-1.5 rounded transition-colors mr-2", buildStatus === 'building' ? "text-amber-500 animate-pulse" : "text-zinc-500 hover:text-emerald-400")}>
             {buildStatus === 'building' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Hammer className="w-3.5 h-3.5" />}
           </button>
           <div className="w-[1px] h-4 bg-zinc-800 mx-1" />
           <button onClick={() => setViewMode('code')} className={cn("p-1.5 rounded transition-colors", viewMode === 'code' ? "text-blue-400 bg-zinc-800" : "text-zinc-500 hover:text-zinc-300")}><Code className="w-3.5 h-3.5" /></button>
           <button onClick={() => setViewMode('diff')} className={cn("p-1.5 rounded transition-colors", viewMode === 'diff' ? "text-purple-400 bg-zinc-800" : "text-zinc-500 hover:text-zinc-300")}><GitCompare className="w-3.5 h-3.5" /></button>
           <button onClick={() => setViewMode('preview')} className={cn("p-1.5 rounded transition-colors", viewMode === 'preview' ? "text-emerald-400 bg-zinc-800" : "text-zinc-500 hover:text-zinc-300")}><Play className="w-3.5 h-3.5" /></button>
        </div>
      </header>
      <ResizablePanelGroup direction="vertical" className="flex-1 overflow-hidden">
        <ResizablePanel defaultSize={75} minSize={30}>
          <div className="h-full relative">
            {activeArt ? (
              <>
                {viewMode === 'code' && (
                  <div ref={containerRef} className="h-full">
                    <Editor
                      onMount={(editor) => { monacoEditorRef.current = editor; }}
                      height="100%"
                      theme="vs-dark"
                      language={activeArt.language}
                      value={activeArt.content}
                      onChange={(val) => { updateArtifactContent(activeArt.id, val || ''); markArtifactModified(activeArt.id); }}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 13,
                        fontFamily: 'JetBrains Mono',
                        padding: { top: 10 },
                        renderLineHighlight: 'all',
                        scrollBeyondLastLine: false,
                        lineHeight: 1.6,
                        automaticLayout: true
                      }}
                    />
                  </div>
                )}
                {viewMode === 'diff' && <DiffView />}
                {viewMode === 'preview' && <PreviewFrame />}
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-700 bg-zinc-950">
                <Code className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">Select an artifact to forge</p>
              </div>
            )}
          </div>
        </ResizablePanel>
        <ResizableHandle className="h-[1px] bg-black hover:bg-emerald-500/50 transition-colors" />
        <ResizablePanel defaultSize={25} minSize={10}>
          <Console />
        </ResizablePanel>
      </ResizablePanelGroup>
      <footer className="h-6 bg-emerald-600 flex items-center justify-between px-3 text-[10px] text-white shrink-0 font-medium select-none">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 hover:bg-white/10 px-1 cursor-pointer"><GitCompare className="w-3 h-3" /><span>origin/main*</span></div>
          {isStreaming && <div className="flex items-center gap-1.5 animate-pulse"><Sparkles className="w-3 h-3" /><span className="uppercase font-bold text-[8px]">Crafting Artifacts...</span></div>}
        </div>
        <div className="flex items-center gap-4">
          <span>Java SE 17</span>
          <span className="capitalize">{activeArt?.language || 'Binary'}</span>
          <span className="capitalize">{theme} Mode</span>
        </div>
      </footer>
      <CommitDialog open={commitOpen} onOpenChange={setCommitOpen} fileName={activeArt?.fileName || ''} content={activeArt?.content || ''} />
    </div>
  );
}