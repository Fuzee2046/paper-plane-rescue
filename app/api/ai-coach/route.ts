import { NextRequest, NextResponse } from "next/server";
import { generateDeepSeekCoachReply } from "@/src/lib/ai/deepseek";
import type { AiCoachRequest } from "@/src/types/ai-coach";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<AiCoachRequest>;

    if (!body.mode || !body.mission || !body.plane || !body.result) {
      return NextResponse.json(
        {
          error: "请求参数不完整。",
        },
        { status: 400 },
      );
    }

    const reply = await generateDeepSeekCoachReply({
      mode: body.mode,
      mission: body.mission,
      plane: body.plane,
      result: body.result,
    });

    return NextResponse.json(reply);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 助教暂时不可用。";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}
