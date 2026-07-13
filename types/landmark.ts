export type FloorLevel = "upper" | "lower";

export type CoordinateConfidence = "high" | "medium" | "low";

export type PathType = "main" | "branch";

export type LocationPoint = {
  id: string;
  label: string;
  floor: FloorLevel;
  x: number;
  y: number;
  confidence?: CoordinateConfidence;
  notes?: string;
};

export type LocationGroup = {
  id: string;
  name: string;
  category: string;
  points: LocationPoint[];
  selectableAsStart: boolean;
  selectableAsDestination: boolean;
};

export type FloorMapBounds = {
  floor: FloorLevel;
  width: number;
  height: number;
};

export type Airport = {
  id: string;
  name: string;
  floorMapBounds: FloorMapBounds[];
  locationGroups: LocationGroup[];
};

export type RoutingNodeKind =
  | "landmark"
  | "branch-entrance"
  | "junction"
  | "elevator"
  | "escalator"
  | "stairs"
  | "security-boundary";

export type RoutingNode = {
  id: string;
  name: string;
  floor: FloorLevel;
  x: number;
  y: number;
  kind: RoutingNodeKind;
  locationPointId?: string;
  branchDestinationIds?: string[];
  checkpointName?: string;
  visibleOnMap: boolean;
};

export type RoutingEdgeTransition = {
  type: "elevator" | "escalator" | "stairs";
  fromFloor: FloorLevel;
  toFloor: FloorLevel;
};

export type RoutingEdge = {
  id: string;
  from: string;
  to: string;
  distance: number;
  walkingSeconds: number;
  pathType: PathType;
  bidirectional: boolean;
  accessible: boolean;
  instruction?: string;
  branchDestinationIds?: string[];
  transition?: RoutingEdgeTransition;
  requiresVerification?: boolean;
};

export type RoutingGraph = {
  nodes: RoutingNode[];
  edges: RoutingEdge[];
};
