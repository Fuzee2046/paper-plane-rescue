export type AwardTone = "gold" | "sky" | "emerald" | "rose";

export interface Award {
  id: string;
  title: string;
  description: string;
  icon: string;
  tone: AwardTone;
}
