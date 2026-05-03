import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Sparkles, Loader2, FileCode, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore, AVAILABLE_MODELS } from '@/store/appStore';
import { chatService } from '@/lib/chat';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
export function ChatInput() {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modelId = useAppStore(s => s.model);
  const githubToken = useAppStore(s => s.githubToken);
  const apiKey = useAppStore(s => s.apiKey);
  const selectedRepo = useAppStore(s => s.selectedRepo);
  const isStreaming = useAppStore(s => s.isStreaming);
  const setIsStreaming = useAppStore(s => s.setIsStreaming);
  const setStreamingContent = useAppStore(s => s.setStreamingContent);
  const setMessages = useAppStore(s => s.setMessages);
  const addLog = useAppStore(s => s.addLog);
  const contextFiles = useAppStore(s => s.contextFiles);
  const toggleContextFile = useAppStore(s => s.toggleContextFile);
  const reconstructArtifacts = useAppStore(s => s.reconstructArtifacts);
  const setIsSettingsOpen = useAppStore(s => s.setIsSettingsOpen);
  const modelInfo = useMemo(() =>
    AVAILABLE_MODELS.find(m => m.id === modelId) || AVAILABLE_MODELS[0]
  , [modelId]);
  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;
    // Client-side pre-validation
    if (!apiKey) {
      toast.error("Security: Anthropic API Key is required.");
      setIsSettingsOpen(true);
      return;
    }
    if (!apiKey.startsWith('sk-ant-') && !apiKey.startsWith('sk-or-')) {
      toast.error("Validation Error: API Key format is invalid.");
      setIsSettingsOpen(true);
      return;
    }
    const message = input.trim();
    const contextInfo = contextFiles.length > 0
      ? `\n\n[Context Reference: ${contextFiles.join(', ')}]`
      : '';
    setInput('');
    setIsStreaming(true);
    setStreamingContent('');
    addLog({ type: 'info', message: `Initializing session with ${modelInfo.name}...` });
    try {
      let accumulated = '';
      const response = await chatService.sendMessage(
        message + contextInfo,
        modelId,
        (chunk) => {
          accumulated += chunk;
          setStreamingContent(accumulated);
        },
        githubToken,
        selectedRepo,
        apiKey
      );
      if (response.success) {
        const history = await chatService.getMessages();
        if (history.success && history.data) setMessages(history.data.messages);
        reconstructArtifacts();
        addLog({ type: 'success', message: 'Lumina indexed response successfully.' });
      } else {
        // Detailed error reporting for invalid models or keys
        const errorMsg = response.error || "Lumina Service Unavailable";
        toast.error(errorMsg, {
          description: "Please check your Workspace Settings.",
          duration: 5000
        });
        setInput(message);
        addLog({ type: 'error', message: `Execution Blocked: ${errorMsg}` });
      }
    } catch (error: any) {
      const msg = error?.message || 'Network Link Severed';
      toast.error(msg);
      setInput(message);
      addLog({ type: 'error', message: `Connectivity Error: ${msg}` });
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
    }
  };
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);
  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence>
        {contextFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="flex flex-wrap gap-2 px-1"
          >
            {contextFiles.map(file => (
              <div
                key={file}
                className="flex items-center gap-2 px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-[10px] font-bold text-blue-400 animate-in fade-in zoom-in duration-300"
              >
                <FileCode className="w-3 h-3" />
                <span className="uppercase tracking-tight">{file}</span>
                <button onClick={() => toggleContextFile(file)} className="hover:text-blue-100 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative group">
        <div className={cn(
          "absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 to-purple-600/20 rounded-xl blur transition duration-500",
          isStreaming ? "animate-pulse bg-blue-500/40" : "group-focus-within:bg-blue-500/30"
        )} />
        <div className="relative flex flex-col bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-zinc-700 transition-all backdrop-blur-xl shadow-2xl">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            disabled={isStreaming}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={isStreaming ? "Lumina is processing..." : "Ask Lumina or use ⌘+Enter to send..."}
            className="w-full bg-transparent text-zinc-100 placeholder:text-zinc-600 p-4 resize-none focus:outline-none min-h-[56px] max-h-[200px] disabled:opacity-50"
          />
          <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-800/50 bg-zinc-900/50">
            <div className="flex gap-2 items-center">
               <div className="flex items-center gap-1.5 px-2 py-1 bg-zinc-800 rounded-md border border-zinc-700/50">
                 <Sparkles className="w-3 h-3 text-blue-400" />
                 <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">
                   {modelInfo.name.toUpperCase()}
                 </span>
               </div>
               {isStreaming && (
                 <div className="flex items-center gap-2 text-[10px] text-blue-400 font-bold uppercase animate-pulse ml-2">
                   <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping" />
                   <span>Orchestrating...</span>
                 </div>
               )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] text-zinc-600 font-bold uppercase hidden sm:block">{input.length} tokens estimate</span>
              <Button
                size="sm"
                disabled={!input.trim() || isStreaming}
                onClick={handleSend}
                className={cn(
                  "rounded-lg h-8 px-4 gap-2 transition-all active:scale-95 shadow-lg",
                  isStreaming
                    ? "bg-zinc-800 text-zinc-500"
                    : "bg-zinc-100 text-zinc-900 hover:bg-white"
                )}
              >
                {isStreaming ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span className="text-xs font-bold uppercase">Streaming</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold uppercase">Push</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}