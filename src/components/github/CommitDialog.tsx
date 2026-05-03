import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppStore } from '@/store/appStore';
import { chatService } from '@/lib/chat';
import { Octokit } from 'octokit';
import { toast } from 'sonner';
import { GitCommit, Loader2 } from 'lucide-react';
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
interface CommitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileName: string;
  content: string;
}
export function CommitDialog({ open, onOpenChange, fileName, content }: CommitDialogProps) {
  const selectedRepo = useAppStore((s) => s.selectedRepo);
  const githubToken = useAppStore((s) => s.githubToken);
  const [message, setMessage] = useState(`Update ${fileName} via Lumina IDE`);
  const [loading, setLoading] = useState(false);
  const handleCommit = async () => {
    if (!selectedRepo || !githubToken) {
      toast.error("Repository and token required");
      return;
    }
    setLoading(true);
    try {
      const [owner, repo] = selectedRepo.split('/');
      const octokit = new Octokit({ auth: githubToken });
      
      let sha = undefined;
      try {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path: fileName,
        });
        if (!Array.isArray(data) && 'sha' in data) sha = data.sha;
      } catch {
        /* file may not exist */
      }
      
      await octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: fileName,
        message,
        content: btoa(unescape(encodeURIComponent(content))),
        sha,
      });
      
      toast.success("Successfully pushed to GitHub");
      onOpenChange(false);
    } catch (e: any) {
      toast.error("Commit failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-800 text-zinc-50 max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitCommit className="w-5 h-5 text-blue-500" />
            Commit Changes
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Push local changes to your selected repository.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Target Repository</Label>
            <div className="flex items-center gap-2 px-3 py-2 bg-zinc-950 rounded-lg border border-zinc-800 text-sm font-mono text-blue-400">
              <GithubIcon className="w-3.5 h-3.5" />
              {selectedRepo || "None Selected"}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Commit Message</Label>
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="bg-zinc-950 border-zinc-800 focus:ring-blue-500"
              placeholder="E.g., Initial feature commit"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleCommit} disabled={loading || !selectedRepo} className="w-full bg-zinc-100 hover:bg-white text-zinc-900 font-bold gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitCommit className="w-4 h-4" />}
            CONFIRM PUSH
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}