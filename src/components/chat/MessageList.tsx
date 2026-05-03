import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAppStore } from '@/store/appStore';
import { User, Terminal, ExternalLink, Sparkles, ChevronDown, Download, Hash, Package, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { exportAsJar } from '@/lib/export-utils';
const BuildResultCard = ({ result }: { result: any }) => {
  const [staging, setStaging] = useState(false);
  const artifacts = useAppStore(s => s.artifacts);
  const incrementExports = useAppStore(s => s.incrementExports);
  const handleDownload = async () => {
    setStaging(true);
    try {
      await new Promise(r => setTimeout(r, 800)); // Simulate final assembly
      await exportAsJar(artifacts, result.jarName?.replace('.jar', '') || 'artifact');
      incrementExports();
      toast.success("Artifact download started", { description: result.jarName });
    } catch (e) {
      toast.error("Failed to package JAR");
    } finally {
      setStaging(false);
    }
  };
  const copyHash = () => {
    navigator.clipboard.writeText(result.hash || '');
    toast.success("SHA-256 Hash Copied", { description: result.hash });
  };
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="my-4 p-4 bg-zinc-900 border-2 border-emerald-500/30 rounded-none shadow-[8px_8px_0px_0px_rgba(16,185,129,0.1)]"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40 shadow-glow shadow-emerald-500/10">
          <Package className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <div className="text-xs font-black text-white uppercase italic tracking-tight">{result.jarName || "MC Artifact"}</div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase">{result.size} • Build Successful</div>
        </div>
      </div>
      <button
        onClick={copyHash}
        className="flex items-center gap-2 mb-4 px-2 py-1 bg-black/50 border border-zinc-800 w-full text-left hover:bg-black transition-colors"
      >
        <Hash className="w-3 h-3 text-zinc-600" />
        <span className="text-[9px] font-mono text-zinc-400 truncate">{result.hash}</span>
      </button>
      <Button
        onClick={handleDownload}
        disabled={staging}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-[10px] h-10 rounded-none"
      >
        {staging ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-2" />}
        {staging ? "STAGING PROJECT..." : "DOWNLOAD COMPILED JAR"}
      </Button>
    </motion.div>
  );
};
const MessageItem = React.memo(React.forwardRef<HTMLDivElement, any>(({ msg, artifacts, setActiveArtifactId, addArtifact, index }: any, ref) => {
  const buildResult = msg.toolCalls?.find((tc: any) => tc.name === 'compile_mc_project')?.result;
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3), ease: [0.23, 1, 0.32, 1] }}
      className={cn("flex gap-4 group", msg.role === 'user' ? "justify-end" : "justify-start")}
    >
      {msg.role === 'assistant' && (
        <div className="w-10 h-10 rounded-none bg-emerald-600 flex items-center justify-center shrink-0 shadow-lg mt-1 border border-emerald-400/20">
          <Terminal className="w-5 h-5 text-white" />
        </div>
      )}
      <div className={cn(
        "max-w-[85%] rounded-none p-6 text-sm leading-relaxed border transition-all shadow-sm",
        msg.role === 'user' ? "bg-zinc-800 border-zinc-700 text-zinc-100 shadow-zinc-950/20" : "bg-zinc-900/60 backdrop-blur-xl border-zinc-800 text-zinc-300 shadow-xl"
      )}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || '');
              if (!inline && match) {
                const lang = match[1];
                const codeString = String(children).replace(/\n$/, '');
                return (
                  <div className="group relative my-6">
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <Button variant="secondary" size="sm" className="h-8 text-[10px] font-bold bg-zinc-800/80 backdrop-blur-md hover:bg-zinc-700" onClick={() => {
                        const existing = artifacts.find((a: any) => a.fileName === `snippet.${lang}`);
                        if (existing) setActiveArtifactId(existing.id);
                        else addArtifact({ fileName: `snippet.${lang}`, language: lang, content: codeString });
                      }}>
                        <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> SYNC TO WORKSPACE
                      </Button>
                    </div>
                    <pre className="p-5 bg-black/60 overflow-x-auto border border-zinc-800/50 shadow-inner">
                      <code className={cn(className, "font-mono")} {...props}>{children}</code>
                    </pre>
                  </div>
                );
              }
              return <code className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 font-mono text-xs border border-emerald-500/20" {...props}>{children}</code>;
            }
          }}
        >
          {msg.content}
        </ReactMarkdown>
        {buildResult?.status === 'success' && <BuildResultCard result={buildResult} />}
      </div>
      {msg.role === 'user' && (
        <div className="w-10 h-10 rounded-none bg-zinc-700 border border-zinc-600 flex items-center justify-center shrink-0 mt-1 shadow-lg">
          <User className="w-5 h-5 text-zinc-300" />
        </div>
      )}
    </motion.div>
  );
}));
MessageItem.displayName = 'MessageItem';
export function MessageList() {
  const messages = useAppStore(s => s.messages);
  const streamingContent = useAppStore(s => s.streamingContent);
  const isStreaming = useAppStore(s => s.isStreaming);
  const addArtifact = useAppStore(s => s.addArtifact);
  const artifacts = useAppStore(s => s.artifacts);
  const setActiveArtifactId = useAppStore(s => s.setActiveArtifactId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  useEffect(() => {
    if (isStreaming || messages.length > 0) scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isStreaming]);
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    setShowScrollButton(scrollHeight - scrollTop - clientHeight > 300);
  };
  return (
    <div className="relative h-full">
      <div onScroll={handleScroll} className="h-full overflow-y-auto scroll-smooth custom-scrollbar pb-64">
        <div className="max-w-4xl mx-auto w-full py-12 px-6 space-y-10">
          <AnimatePresence mode="popLayout">
            {messages.map((msg, idx) => (
              <MessageItem key={msg.id} msg={msg} index={idx} artifacts={artifacts} setActiveArtifactId={setActiveArtifactId} addArtifact={addArtifact} />
            ))}
            {isStreaming && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 justify-start">
                <div className="w-10 h-10 rounded-none bg-emerald-600 flex items-center justify-center shrink-0 mt-1 animate-pulse shadow-glow"><Sparkles className="w-5 h-5 text-white" /></div>
                <div className="max-w-[85%] rounded-none p-6 text-sm bg-zinc-900/80 backdrop-blur-xl border border-emerald-500/20 text-zinc-300 shadow-2xl relative">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingContent + ' ▋'}</ReactMarkdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={scrollRef} className="h-1" />
        </div>
      </div>
      <AnimatePresence>
        {showScrollButton && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute bottom-40 left-1/2 -translate-x-1/2 z-30">
            <Button onClick={() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' })} className="rounded-none bg-zinc-100 text-zinc-900 shadow-2xl font-bold text-xs gap-2 px-6">
              <ChevronDown className="w-4 h-4" /> BACK TO PRESENT
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}