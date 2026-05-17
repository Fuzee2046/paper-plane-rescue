export interface ChallengeRing {
  id: string;
  position: [number, number, number];
  radius: number;
  reward: number;
}

export interface ChallengeObstacle {
  id: string;
  type: "balloon" | "storm-column";
  position: [number, number, number];
  radius: number;
}

export interface ChallengeLayout {
  rings: ChallengeRing[];
  obstacles: ChallengeObstacle[];
}

export const challengeLayouts: Record<string, ChallengeLayout> = {
  "island-medical-drop": {
    rings: [
      { id: "ring-a", position: [11, 6.6, -1.5], radius: 1.8, reward: 8 },
      { id: "ring-b", position: [20, 5.4, 1.2], radius: 1.6, reward: 10 },
    ],
    obstacles: [
      { id: "obstacle-a", type: "balloon", position: [15, 4.8, 3.4], radius: 1.3 },
    ],
  },
  "reef-supply-drop": {
    rings: [
      { id: "ring-a", position: [12, 6.8, -2.4], radius: 1.7, reward: 8 },
      { id: "ring-b", position: [22, 5.9, 2.1], radius: 1.5, reward: 10 },
      { id: "ring-c", position: [29, 4.8, -0.5], radius: 1.4, reward: 12 },
    ],
    obstacles: [
      { id: "obstacle-a", type: "balloon", position: [17, 4.6, 4], radius: 1.2 },
      { id: "obstacle-b", type: "storm-column", position: [25, 4.4, -3.6], radius: 1.6 },
    ],
  },
  "storm-relay-drop": {
    rings: [
      { id: "ring-a", position: [15, 7.2, -2.8], radius: 1.7, reward: 10 },
      { id: "ring-b", position: [25, 6, 2.6], radius: 1.5, reward: 12 },
      { id: "ring-c", position: [34, 5, -1.2], radius: 1.35, reward: 15 },
    ],
    obstacles: [
      { id: "obstacle-a", type: "storm-column", position: [19, 4.8, 4.2], radius: 1.7 },
      { id: "obstacle-b", type: "balloon", position: [30, 4.3, -4.2], radius: 1.25 },
    ],
  },
};

export function getChallengeLayout(missionId: string): ChallengeLayout {
  return challengeLayouts[missionId] ?? { rings: [], obstacles: [] };
}
