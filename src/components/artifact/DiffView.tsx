import React, { useMemo } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { useAppStore } from '@/store/appStore';
import { Info } from 'lucide-react';
export function DiffView() {
  const artifacts = useAppStore(s => s.artifacts);
  const activeId = useAppStore(s => s.activeArtifactId);
  const activeArt = useMemo(() => artifacts.find(a => a.id === activeId), [artifacts, activeId]);
  if (!activeArt) return null;
  return (
    <div className="h-full flex flex-col bg-[#1e1e1e]">
      <div className="h-8 bg-zinc-900/50 border-b border-zinc-800 px-4 flex items-center gap-3 shrink-0">
        <Info className="w-3 h-3 text-blue-400" />
        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
          Comparing: Original (Left) vs. Modified (Right)
        </span>
      </div>
      <div className="flex-1">
        <DiffEditor
          height="100%"
          theme="vs-dark"
          language={activeArt.language}
          original={activeArt.originalContent || activeArt.content}
          modified={activeArt.content}
          options={{
            renderSideBySide: true,
            fontSize: 14,
            fontFamily: 'JetBrains Mono',
            automaticLayout: true,
            minimap: { enabled: false },
            originalEditable: false,
            readOnly: false,
            padding: { top: 20 },
            scrollBeyondLastLine: false,
            lineHeight: 1.8,
            renderOverviewRuler: false,
            diffWordWrap: 'off'
          }}
        />
      </div>
    </div>
  );
}