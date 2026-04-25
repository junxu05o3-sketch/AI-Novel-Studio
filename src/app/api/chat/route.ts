import OpenAI from 'openai';
import { OpenAIStream, StreamingTextResponse } from 'ai';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    });

    const response = await client.chat.completions.create({
      model: process.env.AI_MODEL || 'glm-4-flash',
      messages: [
        {
          role: 'system',
          content: `你是一个专业的网文/小说写作助手。
你的目标是辅助作者扩写剧情、补充设定或是提供灵感。
如果不提供任何附加上下文，请直接根据用户的要求生成对应带网文网感的片段。
尽量使用Markdown格式来强化输出排版。`,
        },
        ...messages,
      ],
      stream: true,
    });

    const stream = OpenAIStream(response);
    return new StreamingTextResponse(stream);

  } catch (error: unknown) {
    const e = error as any;
    console.error('[chat] ERROR:', e?.message);
    return new Response(JSON.stringify({ error: e?.message || 'Unknown error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
