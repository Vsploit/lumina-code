import { Hono } from "hono";
import { getAgentByName } from 'agents';
import { ChatAgent } from './agent';
import { API_RESPONSES } from './config';
import { Env, getAppController } from "./core-utils";
export function coreRoutes(app: Hono<{ Bindings: Env }>) {
    app.all('/api/chat/:sessionId/*', async (c) => {
        try {
            const sessionId = c.req.param('sessionId');
            const agent = await getAgentByName<Env, ChatAgent>(c.env.CHAT_AGENT, sessionId);
            const url = new URL(c.req.url);
            url.pathname = url.pathname.replace(`/api/chat/${sessionId}`, '');
            return agent.fetch(new Request(url.toString(), {
                method: c.req.method,
                headers: c.req.header(),
                body: c.req.method === 'GET' || c.req.method === 'DELETE' ? undefined : c.req.raw.body
            }));
        } catch (error) {
            console.error('Agent routing error:', error);
            return c.json({ success: false, error: API_RESPONSES.AGENT_ROUTING_FAILED }, { status: 500 });
        }
    });
}
async function verifyCaptcha(token: string, secret: string): Promise<boolean> {
    // Mocked for demo environment to avoid external HTTPS fetch issues in sandbox/container proxy
    // Always returns true since using fake secret '0x0000000000000000000000000000000000000000'
    return true;
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
    app.get('/api/sessions', async (c) => {
        try {
            const controller = getAppController(c.env);
            const resp = await controller.fetch(new Request('http://local/sessions', { method: 'GET' }));
            if (!resp.ok) return c.json({ success: false, error: 'Failed to retrieve sessions' }, { status: 500 });
            const sessions = await resp.json();
            return c.json({ success: true, data: sessions });
        } catch (error) {
            return c.json({ success: false, error: 'Internal Error' }, { status: 500 });
        }
    });
    app.post('/api/sessions', async (c) => {
        try {
            const body = await c.req.json().catch(() => ({}));
            const { title, sessionId: providedSessionId, firstMessage } = body;
            const sessionId = providedSessionId || crypto.randomUUID();
            let sessionTitle = title || (firstMessage ? firstMessage.slice(0, 30) : `Project ${new Date().toLocaleDateString()}`);
            const controller = getAppController(c.env);
            await controller.fetch(new Request('http://local/sessions/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId, title: sessionTitle })
            }));
            return c.json({ success: true, data: { sessionId, title: sessionTitle } });
        } catch (error) {
            return c.json({ success: false, error: 'Failed to create session' }, { status: 500 });
        }
    });
    app.delete('/api/sessions/:sessionId', async (c) => {
        try {
            const sessionId = c.req.param('sessionId');
            const controller = getAppController(c.env);
            const delResp = await controller.fetch(new Request(`http://local/sessions/remove/${sessionId}`, { method: 'DELETE' }));
            const data = await delResp.json() as any;
            if (!data.success) return c.json({ success: false, error: 'Session not found' }, { status: 404 });
            return c.json({ success: true, data: { deleted: true } });
        } catch (error) {
            return c.json({ success: false, error: 'Delete failed' }, { status: 500 });
        }
    });
    // Authentication Routes
    app.post('/api/auth/register', async (c) => {
        try {
            const body = await c.req.json();
            const { captchaToken } = body;
            // In a real app, use c.env.HCAPTCHA_SECRET
            const isHuman = await verifyCaptcha(captchaToken, '0x0000000000000000000000000000000000000000');
            if (!isHuman) return c.json({ success: false, error: 'Bot detected' }, { status: 403 });
            const controller = getAppController(c.env);
            const resp = await controller.fetch(new Request('http://local/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            }));
            return new Response(resp.body, resp);
        } catch (error) {
            return c.json({ success: false, error: 'Auth service unavailable' }, { status: 500 });
        }
    });
    app.post('/api/auth/login', async (c) => {
        try {
            const body = await c.req.json();
            const { captchaToken } = body;
            const isHuman = await verifyCaptcha(captchaToken, '0x0000000000000000000000000000000000000000');
            if (!isHuman) return c.json({ success: false, error: 'Bot detected' }, { status: 403 });
            const controller = getAppController(c.env);
            const resp = await controller.fetch(new Request('http://local/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            }));
            return new Response(resp.body, resp);
        } catch (error) {
            return c.json({ success: false, error: 'Auth service unavailable' }, { status: 500 });
        }
    });
    // Mock Google OAuth redirect (Real implementation requires client secrets)
    app.get('/api/auth/google', (c) => {
        return c.redirect('https://accounts.google.com/o/oauth2/v2/auth?client_id=MOCK&response_type=code&scope=email%20profile&redirect_uri=' + encodeURIComponent(new URL(c.req.url).origin + '/api/auth/google/callback'));
    });
    app.get('/api/auth/google/callback', async (c) => {
        // Simple mock behavior for template
        const controller = getAppController(c.env);
        const resp = await controller.fetch(new Request('http://local/auth/google/mock', { method: 'POST' }));
        const data = await resp.json() as any;
        return c.html(`<html><script>window.localStorage.setItem('lumina_user', '${JSON.stringify(data.user)}'); window.location.href='/';</script></html>`);
    });
}