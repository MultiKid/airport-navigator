export type LandmarkType =
  | "entrance"
  | "ticketing"
  | "security"
  | "restaurant"
  | "gate"
  | "baggage"
  | "transportation";

export type Landmark = {
  id: string;
  name: string;
  floor: number;
  x: number;
  y: number;
  type: LandmarkType;
};

export type Airport = {
  id: string;
  name: string;
  landmarks: Landmark[];
};
