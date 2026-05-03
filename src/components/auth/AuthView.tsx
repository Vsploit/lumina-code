import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import HCaptcha from '@hcaptcha/react-hcaptcha';
export function AuthView() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const setUser = useAppStore(s => s.setUser);
  const isAuthLoading = useAppStore(s => s.isAuthLoading);
  const setAuthLoading = useAppStore(s => s.setAuthLoading);
  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      toast.error("Please complete the security challenge.");
      return;
    }
    setAuthLoading(true);
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username, captchaToken })
      });
      const data = await resp.json();
      if (data.success) {
        setUser(data.user);
        toast.success(`Access Granted: Welcome, ${data.user.username}`);
      } else {
        toast.error(data.error || 'Identity Verification Failed');
        captchaRef.current?.resetCaptcha();
        setCaptchaToken(null);
      }
    } catch (err) {
      toast.error('Uplink Interrupted: Network failure');
    } finally {
      setAuthLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-[#09090b] flex items-center justify-center p-4 z-[100] overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-20" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md relative">
        <Card className="bg-[#18181b] border-2 border-[#3f3f46] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] p-8 rounded-none">
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="w-16 h-16 bg-emerald-600 border-4 border-emerald-400 flex items-center justify-center mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.4)]">
              <ShieldCheck className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">
              LUMINA <span className="text-emerald-500">MC</span>
            </h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-2">Minecraft Neural Gateway</p>
          </div>
          <div className="space-y-4 mb-6">
            <Button
              onClick={handleGoogleLogin}
              disabled={isAuthLoading}
              className="w-full h-12 bg-white hover:bg-zinc-200 text-black font-bold flex items-center justify-center gap-3 rounded-none transition-all shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Sign in with Google
            </Button>
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-zinc-800"></span></div>
              <span className="relative bg-[#18181b] px-4 text-[10px] text-zinc-600 font-bold uppercase tracking-widest">or direct link</span>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase">Player Name</label>
                <Input 
                  disabled={isAuthLoading}
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  className="bg-[#09090b] border-[#3f3f46] rounded-none h-12 text-emerald-400 font-mono" 
                  placeholder="Steve" 
                />
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase">Registry Email</label>
              <Input 
                disabled={isAuthLoading}
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="bg-[#09090b] border-[#3f3f46] rounded-none h-12 text-zinc-100 font-mono" 
                placeholder="dev@lumina.io" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase">Secure Key</label>
              <Input 
                disabled={isAuthLoading}
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="bg-[#09090b] border-[#3f3f46] rounded-none h-12 text-zinc-100 font-mono" 
                placeholder="••••••••" 
              />
            </div>
            <div className="flex justify-center py-2 overflow-hidden">
               <HCaptcha
                 sitekey="10000000-ffff-ffff-ffff-000000000001" // Testing key
                 onVerify={(token) => setCaptchaToken(token)}
                 ref={captchaRef}
                 theme="dark"
               />
            </div>
            <Button type="submit" disabled={isAuthLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black h-14 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none uppercase">
              {isAuthLoading ? <Loader2 className="animate-spin" /> : (isLogin ? "INITIALIZE SESSION" : "REGISTER PROFILE")}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <button 
              disabled={isAuthLoading}
              onClick={() => setIsLogin(!isLogin)} 
              className="text-[10px] font-bold text-zinc-500 hover:text-emerald-400 uppercase tracking-widest transition-colors disabled:opacity-50"
            >
              {isLogin ? "Request New Profile" : "Existing Profile Login"}
            </button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}