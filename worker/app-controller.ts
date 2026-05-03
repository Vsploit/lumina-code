import { DurableObject } from 'cloudflare:workers';
import type { SessionInfo } from './types';
import type { Env } from './core-utils';
export class AppController extends DurableObject<Env> {
  private sessions = new Map<string, SessionInfo>();
  private users = new Map<string, any>();
  private loaded = false;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
  }
  private async ensureLoaded(): Promise<void> {
    if (!this.loaded) {
      const storedSessions = await this.ctx.storage.get<Record<string, SessionInfo>>('sessions') || {};
      const storedUsers = await this.ctx.storage.get<Record<string, any>>('users') || {};
      this.sessions = new Map(Object.entries(storedSessions));
      this.users = new Map(Object.entries(storedUsers));
      this.loaded = true;
    }
  }
  private async persist(): Promise<void> {
    await this.ctx.storage.put('sessions', Object.fromEntries(this.sessions));
    await this.ctx.storage.put('users', Object.fromEntries(this.users));
  }
  async addSession(sessionId: string, title?: string): Promise<void> {
    await this.ensureLoaded();
    const now = Date.now();
    this.sessions.set(sessionId, {
      id: sessionId,
      title: title || `Session ${new Date().toLocaleDateString()}`,
      createdAt: now,
      lastActive: now
    });
    await this.persist();
  }
  async updateSessionActivity(sessionId: string): Promise<void> {
    await this.ensureLoaded();
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActive = Date.now();
      await this.persist();
    }
  }
  async removeSession(sessionId: string): Promise<boolean> {
    await this.ensureLoaded();
    const deleted = this.sessions.delete(sessionId);
    if (deleted) await this.persist();
    return deleted;
  }
  async fetch(request: Request): Promise<Response> {
    try {
      await this.ensureLoaded();
      const url = new URL(request.url);
      const segments = url.pathname.split('/').filter(s => s);
      if (segments[0] === 'sessions') {
        if (segments.length === 1 && request.method === 'GET') {
          return Response.json(Array.from(this.sessions.values()).sort((a, b) => b.lastActive - a.lastActive));
        }
        if (segments[1] === 'add' && request.method === 'POST') {
          const body = await request.json() as any;
          await this.addSession(body.sessionId, body.title);
          return Response.json({ success: true });
        }
        if (segments[1] === 'remove' && request.method === 'DELETE') {
          const result = await this.removeSession(segments[2]);
          return Response.json({ success: result });
        }
      }
      if (segments[0] === 'auth') {
        if (segments[1] === 'google' && segments[2] === 'mock') {
          const user = { id: 'g-' + crypto.randomUUID(), email: 'google@user.io', username: 'GooglePlayer', provider: 'google' };
          this.users.set(user.email, user);
          await this.persist();
          return Response.json({ success: true, user });
        }
        if (segments[1] === 'register') {
          const body = await request.json() as any;
          if (this.users.has(body.email)) return Response.json({ success: false, error: 'Identity already registered' }, { status: 400 });
          const user = { id: crypto.randomUUID(), email: body.email, password: body.password, username: body.username, provider: 'local' };
          this.users.set(body.email, user);
          await this.persist();
          return Response.json({ success: true, user: { id: user.id, email: user.email, username: user.username, provider: 'local' } });
        }
        if (segments[1] === 'login') {
          const body = await request.json() as any;
          const user = this.users.get(body.email);
          if (!user || user.password !== body.password) return Response.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
          return Response.json({ success: true, user: { id: user.id, email: user.email, username: user.username, provider: user.provider || 'local' } });
        }
      }
      return new Response('Not Found', { status: 404 });
    } catch (e: any) {
      return Response.json({ success: false, error: e.message }, { status: 500 });
    }
  }
}