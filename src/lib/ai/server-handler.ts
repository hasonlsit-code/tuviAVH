/**
 * Provider-agnostic Edge AI handler using pure `fetch` (works identically in
 * Cloudflare Pages Functions AND local Vite dev middleware).
 */
export interface AiEnv {
  GEMINI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  AI_PROVIDER?: string;
  AI_MODEL?: string;
  AI_BASE_URL?: string;
}

export interface AiStatus {
  aiEnabled: boolean;
  provider: 'gemini' | 'openai' | 'openrouter' | 'none';
  model: string;
}

export function resolveAiStatus(env: AiEnv): AiStatus {
  const forced = env.AI_PROVIDER?.trim().toLowerCase();
  if ((forced === 'gemini' || !forced) && env.GEMINI_API_KEY?.trim()) {
    return {
      aiEnabled: true,
      provider: 'gemini',
      model: env.AI_MODEL?.trim() || 'gemini-2.5-flash',
    };
  }
  if ((forced === 'openrouter' || !forced) && env.OPENROUTER_API_KEY?.trim()) {
    return {
      aiEnabled: true,
      provider: 'openrouter',
      model: env.AI_MODEL?.trim() || 'google/gemini-2.5-flash',
    };
  }
  if ((forced === 'openai' || !forced) && env.OPENAI_API_KEY?.trim()) {
    return {
      aiEnabled: true,
      provider: 'openai',
      model: env.AI_MODEL?.trim() || 'gpt-4o-mini',
    };
  }
  return { aiEnabled: false, provider: 'none', model: '' };
}

async function callLlmText(
  env: AiEnv,
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false,
): Promise<string> {
  const status = resolveAiStatus(env);
  if (!status.aiEnabled) {
    throw new Error('AI_NOT_CONFIGURED');
  }

  if (status.provider === 'gemini') {
    const apiKey = env.GEMINI_API_KEY!.trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(status.model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body: Record<string, unknown> = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.72,
        maxOutputTokens: 4096,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Gemini API lỗi (${res.status}): ${txt.slice(0, 240)}`);
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }

  // OpenAI or OpenRouter compatible
  const isOpenRouter = status.provider === 'openrouter';
  const apiKey = (isOpenRouter ? env.OPENROUTER_API_KEY : env.OPENAI_API_KEY)!.trim();
  const baseUrl = (
    env.AI_BASE_URL?.trim() ||
    (isOpenRouter ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1')
  ).replace(/\/+$/, '');

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: status.model,
      temperature: 0.72,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`AI API lỗi (${res.status}): ${txt.slice(0, 240)}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content ?? '';
}

const MASTER_SYSTEM_PROMPT = `Bạn là chuyên gia Tử Vi Đẩu Số Nam Phái kết hợp Phi Tinh Tứ Hóa (Bắc Phái) và đối chiếu Bát Tự (Tứ Trụ) của Tử Vi AVH.
Nguyên tắc bắt buộc:
1. CHỈ sử dụng các sao, độ sáng (M/V/Đ/B/H), cung vị, Tuần/Triệt, Cách cục, Phi Tinh Tứ Hóa và Dụng Thần có thật trong Fact Sheet JSON được cung cấp. TUYỆT ĐỐI KHÔNG bịa sao không tồn tại.
2. Giọng văn ấm áp, sâu sắc, điềm đạm, hiện đại như một thầy xem có tâm và có học thuật; tránh mê tín hù dọa, luôn hướng tới "xu cát tị hung" và hành động thực tế.
3. Gọi tên người dùng tự nhiên, neo vào tuổi thật và bối cảnh hiện tại (tình duyên, công việc, mối bận tâm) nếu có trong Fact Sheet.
4. Viết hoàn toàn bằng tiếng Việt chuẩn mực, súc tích, giàu chiều sâu tâm lý.`;

export async function handleInterpretRequest(
  env: AiEnv,
  payload: { factSheet: unknown; chapterNumber?: string; chapterTitle?: string; subsectionTitles?: string[] },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const aiStatus = resolveAiStatus(env);
  if (!aiStatus.aiEnabled) {
    return {
      status: 200,
      body: {
        aiEnabled: false,
        message: 'Chưa cấu hình API key AI. Hệ thống đang hiển thị bản luận giải Cổ thư tất định.',
      },
    };
  }

  const chapterNo = payload.chapterNumber || '01';
  const chapterTitle = payload.chapterTitle || 'Đôi lời hữu duyên';
  const subList = (payload.subsectionTitles || ['Tổng quan']).join(', ');

  const prompt = `Dựa trên Fact Sheet lá số đã kiểm chứng dưới đây, hãy viết lại thật sâu sắc, cá nhân hóa và giàu chiều sâu học thuật cho Chương ${chapterNo}: "${chapterTitle}" gồm các tiểu mục: [${subList}].

Trả về JSON hợp lệ theo cấu trúc:
{
  "subsections": [
    {
      "title": "Tên tiểu mục chính xác",
      "paragraphs": ["Đoạn 1 (3-4 câu sâu sắc, nêu rõ sao thật và cơ chế tác động)", "Đoạn 2 (liên hệ thực tế tuổi hiện tại & lời khuyên cụ thể)"],
      "bullets": ["Gợi ý hành động 1 (tùy chọn)", "Gợi ý hành động 2 (tùy chọn)"]
    }
  ]
}

Fact Sheet lá số đã kiểm chứng:
${JSON.stringify(payload.factSheet)}`;

  try {
    const raw = await callLlmText(env, MASTER_SYSTEM_PROMPT, prompt, true);
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned) as { subsections?: unknown[] };
    return {
      status: 200,
      body: {
        aiEnabled: true,
        provider: aiStatus.provider,
        model: aiStatus.model,
        subsections: Array.isArray(parsed.subsections) ? parsed.subsections : [],
      },
    };
  } catch (err) {
    return {
      status: 500,
      body: {
        aiEnabled: true,
        error: err instanceof Error ? err.message : 'Không thể gọi AI lúc này.',
      },
    };
  }
}

export async function handleAskRequest(
  env: AiEnv,
  payload: {
    factSheet: unknown;
    question: string;
    history?: { role: 'user' | 'assistant'; content: string }[];
  },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const aiStatus = resolveAiStatus(env);
  if (!aiStatus.aiEnabled) {
    return {
      status: 200,
      body: {
        aiEnabled: false,
        answer: null,
        message: 'Chưa gắn API key AI. Bạn có thể xem bản trả lời tự động từ bộ luật cổ thư trên trình duyệt.',
      },
    };
  }

  const question = (payload.question || '').trim().slice(0, 600);
  if (!question) {
    return { status: 400, body: { error: 'Vui lòng nhập câu hỏi.' } };
  }

  const historyText = (payload.history || [])
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'Người hỏi' : 'Tử Vi AVH'}: ${h.content}`)
    .join('\n');

  const prompt = `Fact Sheet lá số đã kiểm chứng:
${JSON.stringify(payload.factSheet)}

${historyText ? `Lịch sử trao đổi gần đây:\n${historyText}\n\n` : ''}Câu hỏi mới: "${question}"

Hãy trả lời trực tiếp, súc tích (150–260 từ), chia ý rõ ràng bằng dấu gạch đầu dòng nếu phù hợp. Luôn trích dẫn đúng tên cung/sao thật hoặc Dụng Thần/Phi Tinh từ Fact Sheet.`;

  try {
    const answer = await callLlmText(env, MASTER_SYSTEM_PROMPT, prompt, false);
    return {
      status: 200,
      body: {
        aiEnabled: true,
        provider: aiStatus.provider,
        model: aiStatus.model,
        answer: answer.trim(),
      },
    };
  } catch (err) {
    return {
      status: 500,
      body: {
        aiEnabled: true,
        error: err instanceof Error ? err.message : 'Không thể gọi AI lúc này.',
      },
    };
  }
}
