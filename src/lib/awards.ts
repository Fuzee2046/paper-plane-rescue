import type { Award } from "@/src/types/award";
import type { SimulationResult, CampaignSummary } from "@/src/types/simulation";

interface AwardContext {
  result: SimulationResult;
  timeLeft: number;
}

export function buildAwards({ result, timeLeft }: AwardContext): Award[] {
  const awards: Award[] = [];

  if (result.targetHit && result.stars >= 4) {
    awards.push({
      id: "precision-medic",
      title: "急救神投手",
      description: "高星命中目标区，完成一次漂亮的精准投送。",
      icon: "十",
      tone: "gold",
    });
  }

  if (Math.abs(result.driftOffset) <= 1.5) {
    awards.push({
      id: "anti-wind-master",
      title: "抗风大师",
      description: "横向控制极稳，说明侧风修正做得非常到位。",
      icon: "风",
      tone: "sky",
    });
  }

  if (result.stabilityScore >= 82) {
    awards.push({
      id: "stable-glider",
      title: "稳降专家",
      description: "机体姿态稳定，滑翔质量非常优秀。",
      icon: "稳",
      tone: "emerald",
    });
  }

  if (result.success && timeLeft <= 15) {
    awards.push({
      id: "last-second-save",
      title: "极限救援员",
      description: "在接近超时的压力下完成关键投送。",
      icon: "秒",
      tone: "rose",
    });
  }

  return awards;
}

export function mergeAwards(current: Award[], next: Award[]) {
  const awardMap = new Map(current.map((award) => [award.id, award]));
  next.forEach((award) => {
    awardMap.set(award.id, award);
  });
  return Array.from(awardMap.values());
}

export function buildCampaignHeadline(summary: CampaignSummary) {
  if (summary.totalStars >= 13) {
    return "本次救援行动近乎完美，你已经具备海岛空投指挥官的实力。";
  }

  if (summary.totalStars >= 10) {
    return "本次救援行动整体表现稳定，已经形成了可复用的高质量投送方案。";
  }

  return "你完成了整轮救援演练，已经掌握纸飞机空投的核心调校思路。";
}
