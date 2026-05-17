export type WingtipShape = "classic" | "split" | "upturned";

export interface PlaneParameters {
  wingArea: number;
  centerOfMass: number;
  wingtipShape: WingtipShape;
  foldAngle: number;
  throwPower: number;
  throwAngle: number;
  lateralTrim: number;
}

export interface PlanePreset {
  id: string;
  name: string;
  description: string;
  values: PlaneParameters;
}
