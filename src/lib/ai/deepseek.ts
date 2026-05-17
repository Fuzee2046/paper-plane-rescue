import type { AiCoachRequest } from "@/src/types/ai-coach";

interface DeepSeekMessage {
  role: "system" | "user";
  content: string;
}

interface DeepSeekChoice {
  message?: {
    content?: string;
  };
}

interface DeepSeekResponse {
  choices?: DeepSeekChoice[];
}

function buildMessages(payload: AiCoachRequest): DeepSeekMessage[] {
  const { mission, plane, result } = payload;

  return [
    {
      role: "system",
      content:
        "你是一名纸飞机急救员项目里的航空 AI 助教。你的任务不是复读数值，而是根据当前飞行状态，用中文做教学式分析。请直接输出一段 90 到 150 字的自然中文，必须包含：失败或成功原因、最值得优先调整的 1 到 2 个参数、下一轮尝试方向。语气专业、具体、鼓励式，不要使用 Markdown，不要列标题。",
    },
    {
      role: "user",
      content: JSON.stringify(
        {
          mission: {
            title: mission.title,
            targetDistance: mission.targetDistance,
            targetRadius: mission.targetRadius,
            windLabel: mission.windLabel,
            windStrength: mission.windStrength,
            objective: mission.objective,
          },
          plane,
          result: {
            success: result.success,
            score: result.score,
            flightDistance: result.flightDistance,
            distanceOffset: result.distanceOffset,
            driftOffset: result.driftOffset,
            driftDirection: result.driftDirection,
            stabilityScore: result.stabilityScore,
            accuracyScore: result.accuracyScore,
            targetHit: result.targetHit,
            labels: result.labels,
            summary: result.summary,
            recommendations: result.recommendations,
          },
        },
        null,
        2,
      ),
    },
  ];
}

export async function generateDeepSeekCoachReply(payload: AiCoachRequest) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com";
  const model = process.env.DEEPSEEK_MODEL ?? "deepseek-v4-flash";

  if (!apiKey) {
    throw new Error("未配置 DEEPSEEK_API_KEY。");
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.45,
      messages: buildMessages(payload),
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek 请求失败：${response.status} ${errorText}`);
  }

  const data = (await response.json()) as DeepSeekResponse;
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("DeepSeek 未返回有效内容。");
  }

  return {
    content,
    provider: "DeepSeek",
    model,
  };
}
