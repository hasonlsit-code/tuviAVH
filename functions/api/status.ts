import { resolveAiStatus, type AiEnv } from '../../src/lib/ai/server-handler';

export async function onRequestGet(context: { env: AiEnv }): Promise<Response> {
  const status = resolveAiStatus(context.env);
  return new Response(JSON.stringify(status), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
