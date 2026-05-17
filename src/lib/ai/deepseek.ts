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
  const { mode, mission, plane, result } = payload;

  return [
    {
      role: "system",
      content:
        "你是一名纸飞机急救员项目里的航空 AI 助教。你会根据当前玩法模式做中文教学式分析。classic 模式重点讲参数调校；control 模式重点讲按键修正时机和能量管理；challenge 模式重点讲穿环路线、避障节奏和终点命中。请直接输出一段 90 到 160 字的自然中文，必须包含：成功或失败原因、最值得优先优化的 1 到 2 个点、下一轮尝试方向。不要使用 Markdown，不要列标题。",
    },
    {
      role: "user",
      content: JSON.stringify(
        {
          mode,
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
            controlScore: result.controlScore,
            controlActionsUsed: result.controlActionsUsed,
            ringsCleared: result.ringsCleared,
            obstaclesAvoided: result.obstaclesAvoided,
            challengeBonus: result.challengeBonus,
            energyLeft: result.energyLeft,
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
