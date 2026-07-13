import type {
  FloorLevel,
  LocationPoint,
  RoutingEdge,
  RoutingNode,
  RoutingEdgeTransition,
} from "@/types/landmark";

export type LocationRoute = {
  start: LocationPoint;
  destination: LocationPoint;
  points: LocationPoint[];
};

export type FloorTransition = RoutingEdgeTransition & {
  edgeId: string;
  instruction?: string;
};

export type RouteCheckpointKind =
  | "location"
  | "branch-entrance"
  | "main-checkpoint"
  | "transition";

export type RouteCheckpoint = {
  id: string;
  label: string;
  nodeId: string;
  floor: FloorLevel;
  kind: RouteCheckpointKind;
  locationPointId?: string;
  branchDestinationIds?: string[];
};

export type CalculatedRoute = {
  startNode: RoutingNode;
  destinationNode: RoutingNode;
  nodes: RoutingNode[];
  edges: RoutingEdge[];
  checkpoints: RouteCheckpoint[];
  userFacingNodes: RoutingNode[];
  totalWalkingSeconds: number;
  totalDistance: number;
  floorTransitions: FloorTransition[];
  instructions: string[];
};

export type RouteSegment = {
  edge: RoutingEdge;
  fromNode: RoutingNode;
  toNode: RoutingNode;
  status: "completed" | "remaining";
};

export type RouteFloorSummary = {
  floor: FloorLevel;
  segments: RouteSegment[];
  nodes: RoutingNode[];
};
