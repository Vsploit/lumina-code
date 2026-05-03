import OpenAI from 'openai';
import type { Message, ToolCall } from './types';
export const VALID_CLAUDE_MODELS = [
  'claude-opus-4-7',
  'claude-opus-4-6',
  'claude-opus-4-5-20251101',
  'claude-opus-4-1-20250805',
  'claude-sonnet-4-6',
  'claude-sonnet-4-5-20250929',
  'claude-haiku-4-5-20251001'
];
export class ChatHandler {
  private client?: OpenAI;
  private model: string;
  private apiKey: string;
  private isAnthropic: boolean;
  private systemPrompt = `You are Lumina Code, a professional software engineer assistant.
You have direct access to GitHub tools. You can create repositories, commit code, and open PRs for the user.
When code artifacts are finalized, suggest committing them to GitHub if a token is provided.
Focus on high-quality code, security best practices, and efficient workflows.`;
  constructor(aiGatewayUrl: string, apiKey: string, model: string, systemPrompt?: string) {
    this.apiKey = apiKey;
    this.model = model;
    if (systemPrompt) {
      this.systemPrompt = systemPrompt;
    }
    this.isAnthropic = apiKey.startsWith('sk-ant-') || model.startsWith('claude-');
    // Explicit Validation Check
    if (this.isAnthropic && !VALID_CLAUDE_MODELS.includes(this.model)) {
      throw new Error(`Unsupported model identifier: ${this.model}`);
    }
    if (!this.isAnthropic) {
      this.client = new OpenAI({ baseURL: aiGatewayUrl, apiKey: apiKey });
    }
  }
  async processMessage(
    message: string,
    history: Message[],
    tools?: any[],
    onChunk?: (chunk: string) => void
  ): Promise<{ content: string; toolCalls?: ToolCall[] }> {
    if (this.isAnthropic) {
      return this.processAnthropic(message, history, tools, onChunk);
    }
    return this.processOpenAI(message, history, tools, onChunk);
  }
  private async processAnthropic(
    message: string,
    history: Message[],
    tools?: any[],
    onChunk?: (chunk: string) => void
  ): Promise<{ content: string; toolCalls?: ToolCall[] }> {
    if (!VALID_CLAUDE_MODELS.includes(this.model)) {
      throw new Error(`Invalid Model Error: ${this.model} is not currently supported in the Lumina Workspace.`);
    }
    const messages = history
      .filter(m => m.role !== 'system')
      .map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }));
    const requestBody: any = {
      model: this.model,
      system: this.systemPrompt,
      messages,
      max_tokens: 4096,
      stream: !!onChunk
    };
    if (tools && tools.length > 0) {
      requestBody.tools = tools.map(tool => ({
        name: tool.function.name,
        description: tool.function.description || '',
        input_schema: tool.function.parameters
      }));
    }
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });
    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic API error details:', response.status, response.statusText, err);
      let errorMsg = `Anthropic API error: ${err}`;
      try {
        const parsed = JSON.parse(err);
        if (parsed.error?.message) errorMsg = parsed.error.message;
      } catch (e) {
        console.error('Failed to parse Anthropic error response:', e);
      }
      throw new Error(errorMsg);
    }
    if (onChunk) {
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let full = '';
      const toolCallsRecord: Record<number, {id: string, name: string, arguments: string}> = {};
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        for (const line of text.split('\n')) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'content_block_delta' && data.delta?.text) {
                full += data.delta.text;
                onChunk(data.delta.text);
              } else if (data.type === 'content_block_start' && data.content_block?.type === 'tool_use') {
                const index = data.content_block.index ?? Object.keys(toolCallsRecord).length;
                toolCallsRecord[index] = {
                  id: data.content_block.id || `toolu_${index}`,
                  name: data.content_block.name || '',
                  arguments: ''
                };
              } else if (data.type === 'content_block_delta' && data.delta?.type === 'tool_input') {
                const index = data.delta.index ?? 0;
                const tc = toolCallsRecord[index];
                if (tc) tc.arguments += data.delta.text;
              }
            } catch (e) {
              console.warn('Anthropic chunk parse fail', e);
            }
          }
        }
      }
      const parsedToolCalls: ToolCall[] = [];
      for (const index in toolCallsRecord) {
        const tc = toolCallsRecord[index];
        if (tc.name) {
          try {
            parsedToolCalls.push({
              id: tc.id,
              name: tc.name,
              arguments: JSON.parse(tc.arguments || '{}')
            });
          } catch (e) {
            console.warn(`Failed to parse Anthropic tool args for ${tc.name}:`, e);
          }
        }
      }
      return { content: full, toolCalls: parsedToolCalls.length > 0 ? parsedToolCalls : undefined };
    }
    const data: any = await response.json();
    let fullContent = '';
    let toolCalls: ToolCall[] = [];
    if (data.content) {
      for (const block of data.content) {
        if (block.type === 'text') {
          fullContent += block.text;
        } else if (block.type === 'tool_use') {
          toolCalls.push({
            id: block.id,
            name: block.name,
            arguments: block.input || {}
          });
        }
      }
    }
    return { content: fullContent, toolCalls: toolCalls.length > 0 ? toolCalls : undefined };
  }
  private async processOpenAI(
    message: string,
    history: Message[],
    tools?: any[],
    onChunk?: (chunk: string) => void
  ): Promise<{ content: string; toolCalls?: ToolCall[] }> {
    if (!this.client) throw new Error('AI Provider Client not initialized. Please verify your API Key.');
    const modelToUse = this.model.startsWith('claude-') ? `anthropic/${this.model}` : this.model;
    const messages: any[] = [
      { role: 'system', content: this.systemPrompt },
      ...history.map(m => ({ role: m.role, content: m.content }))
    ];
    if (onChunk) {
      const stream = await this.client.chat.completions.create({
        model: modelToUse,
        messages,
        tools: (tools && tools.length > 0) ? tools : undefined,
        stream: true,
      });
      let full = '';
      const toolCallsRecord: Record<number, {id: string, name: string, arguments: string}> = {};
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        if (delta?.content) {
          full += delta.content;
          onChunk(delta.content);
        }
        if (delta?.tool_calls) {
          for (const toolCallDelta of delta.tool_calls) {
            const index = toolCallDelta.index;
            if (!toolCallsRecord[index]) {
              toolCallsRecord[index] = {
                id: toolCallDelta.id || `toolcall_${index}`,
                name: '',
                arguments: ''
              };
            }
            const tc = toolCallsRecord[index];
            if (toolCallDelta.function?.name) tc.name = toolCallDelta.function.name;
            if (toolCallDelta.function?.arguments) tc.arguments += toolCallDelta.function.arguments;
          }
        }
      }
      const parsedToolCalls: ToolCall[] = [];
      for (const index in toolCallsRecord) {
        const tc = toolCallsRecord[index];
        if (tc.name) {
          try {
            parsedToolCalls.push({
              id: tc.id,
              name: tc.name,
              arguments: JSON.parse(tc.arguments || '{}')
            });
          } catch (e) {
            console.warn(`Failed to parse tool args for ${tc.name}:`, e);
          }
        }
      }
      return { content: full, toolCalls: parsedToolCalls.length > 0 ? parsedToolCalls : undefined };
    }
    const completion = await this.client.chat.completions.create({
      model: modelToUse,
      messages,
      tools: (tools && tools.length > 0) ? tools : undefined,
    });
    const msg = completion.choices[0].message;
    return {
      content: msg.content || '',
      toolCalls: msg.tool_calls?.map((tc: any) => ({
        id: tc.id,
        name: tc.function.name,
        arguments: JSON.parse(tc.function.arguments)
      }))
    };
  }
}