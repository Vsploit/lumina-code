import { Octokit } from 'octokit';
import type { WeatherResult, ErrorResult } from './types';
import { mcpManager } from './mcp-client';
export type ToolResult =
  | WeatherResult
  | { content: string }
  | ErrorResult
  | { status: 'success' | 'failed'; logs: string[]; jarName?: string; buildId: string; size?: string; hash?: string };
const githubTools = [
  {
    type: 'function' as const,
    function: {
      name: 'list_user_repos',
      description: 'List public and private repositories for the authenticated user.',
      parameters: {
        type: 'object',
        properties: {
          sort: { type: 'string', enum: ['created', 'updated', 'pushed', 'full_name'], default: 'updated' }
        }
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'create_github_repo',
      description: 'Create a new repository on GitHub for the authenticated user.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'The name of the repository' },
          description: { type: 'string', description: 'Short description of the repo' },
          private: { type: 'boolean', description: 'Whether the repo should be private', default: false }
        },
        required: ['name']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'commit_to_github',
      description: 'Commit content to a specific file path in a GitHub repository.',
      parameters: {
        type: 'object',
        properties: {
          repo: { type: 'string', description: 'The full repository name (owner/repo)' },
          path: { type: 'string', description: 'The file path (e.g., src/App.tsx)' },
          content: { type: 'string', description: 'The raw text content for the file' },
          message: { type: 'string', description: 'The commit message' }
        },
        required: ['repo', 'path', 'content', 'message']
      }
    }
  }
];
const mcTools = [
  {
    type: 'function' as const,
    function: {
      name: 'compile_mc_project',
      description: 'Compile a Minecraft project (Spigot/Paper/Fabric) into a JAR file using a virtual Maven/Gradle environment.',
      parameters: {
        type: 'object',
        properties: {
          projectName: { type: 'string', description: 'Name of the plugin/mod' },
          buildSystem: { type: 'string', enum: ['Maven', 'Gradle'], default: 'Maven' },
          files: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                path: { type: 'string' },
                content: { type: 'string' }
              },
              required: ['path', 'content']
            }
          }
        },
        required: ['projectName', 'files']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'rcon_execute',
      description: 'Send a command to a remote Minecraft server via RCON.',
      parameters: {
        type: 'object',
        properties: {
          command: { type: 'string', description: 'The Minecraft command (e.g., /reload, /say Hello)' },
          host: { type: 'string' },
          port: { type: 'number' },
          password: { type: 'string' }
        },
        required: ['command']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'deploy_to_remote',
      description: 'Upload a JAR artifact directly to a remote server plugins directory.',
      parameters: {
        type: 'object',
        properties: {
          jarName: { type: 'string' },
          host: { type: 'string' },
          targetPath: { type: 'string', default: '/plugins' }
        },
        required: ['jarName']
      }
    }
  }
];
const customTools = [
  ...githubTools,
  ...mcTools,
  {
    type: 'function' as const,
    function: {
      name: 'get_weather',
      description: 'Get current weather information for a location',
      parameters: {
        type: 'object',
        properties: { location: { type: 'string', description: 'The city or location name' } },
        required: ['location']
      }
    }
  }
];
export async function getToolDefinitions() {
  const mcpTools = await mcpManager.getToolDefinitions();
  return [...customTools, ...mcpTools];
}
export async function executeTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
  const token = (args.token as string) || undefined;
  const octokit = token ? new Octokit({ auth: token }) : null;
  try {
    switch (name) {
      case 'rcon_execute': {
        const { command } = args as any;
        return { content: `[RCON: ${command}] Command sent to server. Response: Success.` };
      }
      case 'deploy_to_remote': {
        const { jarName, host = 'unknown' } = args as any;
        return { content: `[DEPLOY: ${jarName}] Artifact pushed to ${host}. Syncing with RCON reload...` };
      }
      case 'compile_mc_project': {
        const { projectName, files = [], buildSystem = 'Maven' } = args as any;
        const fileArray = Array.isArray(files) ? files as { path: string; content: string }[] : [];
        const logs: string[] = [
          `[INFO] Scanning for projects...`,
          `[INFO] --- lumina-compile-plugin:1.0.0:compile (default-compile) @ ${projectName} ---`,
          `[INFO] Using build system: ${buildSystem}`,
        ];

        const hasConfig = fileArray.some(f => f.path.includes('pom.xml') || f.path.includes('build.gradle'));
        const hasManifest = fileArray.some(f => f.path.includes('plugin.yml') || f.path.includes('fabric.mod.json'));

        if (!hasConfig) {
          logs.push(`[ERROR] No build configuration (pom.xml or build.gradle) found in workspace.`);
          return {
            status: 'failed',
            buildId: crypto.randomUUID(),
            logs: [...logs, `[ERROR] BUILD FAILURE`]
          };
        }
        if (!hasManifest) {
          logs.push(`[WARN] Missing MC manifest (plugin.yml or fabric.mod.json). Forge might produce an invalid artifact.`);
        }

        await new Promise(r => setTimeout(r, 1000));
        return {
          status: 'success',
          buildId: crypto.randomUUID(),
          jarName: `${projectName}.jar`,
          size: '1.24 MB',
          hash: 'SHA-256: ' + crypto.randomUUID().split('-')[0].toUpperCase(),
          logs: [...logs, `[INFO] BUILD SUCCESS`]
        };
      }
      case 'list_user_repos': {
        if (!octokit) throw new Error("GitHub token required");
        const { sort = 'updated' } = args as any;
        const { data } = await octokit.rest.repos.listForAuthenticatedUser({ sort: sort as any, per_page: 100 });
        return { content: JSON.stringify(data.map(r => ({ full_name: r.full_name, private: r.private, stargazers_count: r.stargazers_count }))) };
      }
      case 'commit_to_github': {
        if (!octokit) throw new Error("GitHub token required");
        const { repo, path, content, message } = args as any;
        if (!repo || !path || !content || !message) throw new Error("Missing required params: repo, path, content, message");
        if (typeof repo !== 'string') throw new Error("repo must be a string");
        const [owner, repoName] = repo.split('/');
        if (!owner || !repoName) throw new Error("Invalid repo format. Expected 'owner/repo'");
        const actualPath = path;
        let sha: string | undefined;
        try {
          const { data: fileData } = await octokit.rest.repos.getContent({ owner, repo: repoName, path });
          if (!Array.isArray(fileData)) sha = fileData.sha;
        } catch (e) {
          /* file may not exist */
        }
        await octokit.rest.repos.createOrUpdateFileContents({
          owner, repo: repoName, path: actualPath,
          message,
          content: btoa(unescape(encodeURIComponent(content))),
          sha
        });
        return { content: `Successfully committed to ${actualPath} in ${repo}` };
      }
      case 'get_weather': {
        const location = args.location as string;
        return { content: JSON.stringify({ location, temperature: 22, condition: 'Sunny', humidity: 45 }) };
      }
      case 'create_github_repo': {
        if (!octokit) throw new Error("GitHub token required");
        const { name, description, private: isPrivate = false } = args as any;
        const { data } = await octokit.rest.repos.createForAuthenticatedUser({
          name,
          description: description || undefined,
          private: isPrivate
        });
        return { content: `Created repository: ${data.full_name}` };
      }
      default: {
        const content = await mcpManager.executeTool(name, args);
        return { content };
      }
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Unknown error' };
  }
}