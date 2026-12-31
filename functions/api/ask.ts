import { handleAskRequest, type AiEnv } from '../../src/lib/ai/server-handler';

export async function onRequestPost(context: { request: Request; env: AiEnv }): Promise<Response> {
  try {
    const body = (await context.request.json()) as {
      factSheet: unknown;
      question: string;
      history?: { role: 'user' | 'assistant'; content: string }[];
    };
    const result = await handleAskRequest(context.env, body);
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Dữ liệu yêu cầu không hợp lệ.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}
