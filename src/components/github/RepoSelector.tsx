import React, { useEffect, useState, useCallback } from 'react';
import { useAppStore, GithubRepo } from '@/store/appStore';
import { chatService } from '@/lib/chat';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, Star, Lock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
const GithubIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);
export function RepoSelector() {
  const githubToken = useAppStore((s) => s.githubToken);
  const userRepos = useAppStore((s) => s.userRepos);
  const setUserRepos = useAppStore((s) => s.setUserRepos);
  const selectedRepo = useAppStore((s) => s.selectedRepo);
  const setSelectedRepo = useAppStore((s) => s.setSelectedRepo);
  const apiKey = useAppStore((s) => s.apiKey);
  const [loading, setLoading] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const fetchRepos = useCallback(async () => {
    if (!githubToken) return;
    setLoading(true);
    try {
      const res = await chatService.fetchUserRepos(githubToken, apiKey);
      if (res.success) {
        const lastMsg = res.data?.messages?.slice(-1)[0];
        if (lastMsg?.toolCalls?.[0]?.result?.content) {
          const repos = JSON.parse(lastMsg.toolCalls[0].result.content);
          setUserRepos(repos as GithubRepo[]);
          setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
      }
    } catch (e) {
      toast.error("Failed to load repositories");
    } finally {
      setLoading(false);
    }
  }, [githubToken, apiKey, setUserRepos]);
  useEffect(() => {
    if (githubToken && userRepos.length === 0) {
      fetchRepos();
    }
  }, [githubToken, fetchRepos, userRepos.length]);
  if (!githubToken) return null;
  return (
    <div className="flex items-center gap-2">
      <Select value={selectedRepo || ''} onValueChange={setSelectedRepo}>
        <SelectTrigger className="h-8 bg-zinc-900 border-zinc-800 text-[10px] font-bold uppercase w-[200px]">
          <div className="flex items-center gap-2 truncate">
            <GithubIcon className="w-3 h-3 text-zinc-400" />
            <SelectValue placeholder="SELECT REPOSITORY" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
          {userRepos.map((repo) => (
            <SelectItem key={repo.full_name} value={repo.full_name}>
              <div className="flex items-center justify-between w-full gap-4">
                <div className="flex items-center gap-2">
                  {repo.private ? <Lock className="w-3 h-3 text-amber-500" /> : <Globe className="w-3 h-3 text-emerald-500" />}
                  <span className="text-xs">{repo.full_name}</span>
                </div>
                {repo.stargazers_count > 0 && (
                  <div className="flex items-center gap-1 text-zinc-500">
                    <Star className="w-2.5 h-2.5" />
                    <span className="text-[10px]">{repo.stargazers_count}</span>
                  </div>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={fetchRepos} disabled={loading} className="h-8 w-8 text-zinc-500">
          <RefreshCw className={cn("w-3 h-3", loading && "animate-spin")} />
        </Button>
        {lastSynced && <span className="text-[9px] text-zinc-600 font-bold">{lastSynced}</span>}
      </div>
    </div>
  );
}