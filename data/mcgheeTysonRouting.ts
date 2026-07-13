import { MCGHEE_TYSON_LOCATION_GROUPS } from "@/data/mcgheeTyson";
import type {
  FloorLevel,
  LocationPoint,
  PathType,
  RoutingEdge,
  RoutingGraph,
  RoutingNode,
  RoutingNodeKind,
} from "@/types/landmark";

export function pointNodeId(locationPointId: string) {
  return `point-${locationPointId}`;
}

function getPointNodeKind(point: LocationPoint): RoutingNodeKind {
  if (point.id.startsWith("elevator-")) {
    return "elevator";
  }

  if (point.id.startsWith("stairs-escalators-")) {
    return "stairs";
  }

  if (point.id.startsWith("tsa-security-")) {
    return "security-boundary";
  }

  return "landmark";
}

const LOCATION_POINT_NODES: RoutingNode[] = MCGHEE_TYSON_LOCATION_GROUPS.flatMap(
  (group) =>
    group.points.map((point) => ({
      id: pointNodeId(point.id),
      name: point.label,
      floor: point.floor,
      x: point.x,
      y: point.y,
      kind: getPointNodeKind(point),
      locationPointId: point.id,
      visibleOnMap: true,
    })),
);

function mainNode({
  id,
  name,
  floor,
  x,
  y,
  kind = "junction",
  checkpointName,
}: {
  id: string;
  name: string;
  floor: FloorLevel;
  x: number;
  y: number;
  kind?: RoutingNodeKind;
  checkpointName?: string;
}): RoutingNode {
  return {
    id,
    name,
    floor,
    x,
    y,
    kind,
    checkpointName,
    visibleOnMap: true,
  };
}

function branchEntranceNode({
  id,
  name,
  floor,
  x,
  y,
  branchDestinationIds,
  checkpointName,
}: {
  id: string;
  name: string;
  floor: FloorLevel;
  x: number;
  y: number;
  branchDestinationIds: string[];
  checkpointName?: string;
}): RoutingNode {
  return {
    id,
    name,
    floor,
    x,
    y,
    kind: "branch-entrance",
    branchDestinationIds,
    checkpointName: checkpointName ?? name,
    visibleOnMap: true,
  };
}

const CORRIDOR_NODES: RoutingNode[] = [
  mainNode({
    id: "u-main-parking-connector",
    name: "Upper Parking Connector Corridor",
    floor: "upper",
    x: 463,
    y: 820,
    checkpointName: "Parking connector",
  }),
  branchEntranceNode({
    id: "u-branch-parking",
    name: "Parking Garage Entrance Branch",
    floor: "upper",
    x: 463,
    y: 840,
    branchDestinationIds: ["entrance-to-parking-garage-upper"],
    checkpointName: "Parking garage entrance",
  }),
  mainNode({
    id: "u-main-ticketing-south",
    name: "Upper Ticketing South Corridor",
    floor: "upper",
    x: 463,
    y: 770,
  }),
  branchEntranceNode({
    id: "u-branch-stairs-upper",
    name: "Upper Stairs and Escalators Branch",
    floor: "upper",
    x: 445,
    y: 710,
    branchDestinationIds: ["stairs-escalators-upper-center"],
    checkpointName: "Upper stairs and escalators",
  }),
  branchEntranceNode({
    id: "u-branch-ticket-counter",
    name: "Ticket Counter Branch",
    floor: "upper",
    x: 459,
    y: 715,
    branchDestinationIds: ["ticket-counter-west", "ticket-counter-east"],
    checkpointName: "Ticket counter area",
  }),
  mainNode({
    id: "u-main-ticketing-center",
    name: "Upper Ticketing Center Corridor",
    floor: "upper",
    x: 459,
    y: 675,
    checkpointName: "Ticketing center",
  }),
  branchEntranceNode({
    id: "u-branch-elevator-upper",
    name: "Upper Elevator Branch",
    floor: "upper",
    x: 435,
    y: 675,
    branchDestinationIds: ["elevator-upper-ticketing"],
    checkpointName: "Upper elevator",
  }),
  branchEntranceNode({
    id: "u-branch-restroom-ticketing",
    name: "Ticketing Restroom Branch",
    floor: "upper",
    x: 435,
    y: 640,
    branchDestinationIds: ["restroom-ticketing-lower-edge"],
    checkpointName: "Ticketing restrooms",
  }),
  branchEntranceNode({
    id: "u-branch-smoky",
    name: "Smoky Mountain Travel Mart Branch",
    floor: "upper",
    x: 490,
    y: 640,
    branchDestinationIds: ["store-smoky-mountain-travel-mart"],
    checkpointName: "Smoky Mountain Travel Mart turnoff",
  }),
  mainNode({
    id: "u-main-security-entry",
    name: "Security Entrance",
    floor: "upper",
    x: 465,
    y: 470,
    kind: "security-boundary",
    checkpointName: "Security entrance",
  }),
  branchEntranceNode({
    id: "u-branch-tsa-security",
    name: "TSA Security Checkpoint Branch",
    floor: "upper",
    x: 465,
    y: 385,
    branchDestinationIds: ["tsa-security-checkpoint-upper"],
    checkpointName: "TSA security checkpoint",
  }),
  mainNode({
    id: "u-main-security-exit",
    name: "Security Exit",
    floor: "upper",
    x: 465,
    y: 360,
    kind: "security-boundary",
    checkpointName: "Security exit",
  }),
  mainNode({
    id: "u-main-concourse-split",
    name: "Concourse Split",
    floor: "upper",
    x: 465,
    y: 285,
    checkpointName: "Concourse split",
  }),
  mainNode({
    id: "u-main-left-spine-inner",
    name: "Left Concourse Inner Spine",
    floor: "upper",
    x: 380,
    y: 295,
  }),
  mainNode({
    id: "u-main-left-spine-mid",
    name: "Left Concourse Middle Spine",
    floor: "upper",
    x: 285,
    y: 260,
  }),
  mainNode({
    id: "u-main-left-spine-outer",
    name: "Left Concourse Outer Spine",
    floor: "upper",
    x: 180,
    y: 210,
  }),
  mainNode({
    id: "u-main-left-spine-end",
    name: "Left Concourse End Spine",
    floor: "upper",
    x: 90,
    y: 165,
    checkpointName: "Left concourse end",
  }),
  branchEntranceNode({
    id: "u-branch-ruby",
    name: "Ruby Tuesday Branch",
    floor: "upper",
    x: 380,
    y: 315,
    branchDestinationIds: ["restaurant-ruby-tuesday"],
    checkpointName: "Ruby Tuesday turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-tennessee",
    name: "Tennessee Marketplace Branch",
    floor: "upper",
    x: 330,
    y: 245,
    branchDestinationIds: ["store-tennessee-marketplace"],
    checkpointName: "Tennessee Marketplace turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-restroom-g2",
    name: "Gate 2 Restroom Branch",
    floor: "upper",
    x: 315,
    y: 230,
    branchDestinationIds: ["restroom-near-gate-2"],
    checkpointName: "Gate 2 restrooms",
  }),
  branchEntranceNode({
    id: "u-branch-gate2",
    name: "Gate 2 Branch",
    floor: "upper",
    x: 300,
    y: 235,
    branchDestinationIds: ["gate-2-door"],
    checkpointName: "Gate 2 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate4",
    name: "Gate 4 Branch",
    floor: "upper",
    x: 180,
    y: 180,
    branchDestinationIds: ["gate-4-door"],
    checkpointName: "Gate 4 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate6",
    name: "Gate 6 Branch",
    floor: "upper",
    x: 95,
    y: 145,
    branchDestinationIds: ["gate-6-door"],
    checkpointName: "Gate 6 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate5",
    name: "Gate 5 Branch",
    floor: "upper",
    x: 70,
    y: 165,
    branchDestinationIds: ["gate-5-door"],
    checkpointName: "Gate 5 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-restroom-g1",
    name: "Gate 1 Restroom Branch",
    floor: "upper",
    x: 325,
    y: 285,
    branchDestinationIds: ["restroom-near-gate-1"],
    checkpointName: "Gate 1 restrooms",
  }),
  branchEntranceNode({
    id: "u-branch-gate1",
    name: "Gate 1 Branch",
    floor: "upper",
    x: 280,
    y: 280,
    branchDestinationIds: ["gate-1-door"],
    checkpointName: "Gate 1 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate3",
    name: "Gate 3 Branch",
    floor: "upper",
    x: 145,
    y: 225,
    branchDestinationIds: ["gate-3-door"],
    checkpointName: "Gate 3 turnoff",
  }),
  mainNode({
    id: "u-main-right-spine-inner",
    name: "Right Concourse Inner Spine",
    floor: "upper",
    x: 545,
    y: 295,
  }),
  mainNode({
    id: "u-main-right-spine-mid",
    name: "Right Concourse Middle Spine",
    floor: "upper",
    x: 640,
    y: 270,
  }),
  mainNode({
    id: "u-main-right-spine-outer",
    name: "Right Concourse Outer Spine",
    floor: "upper",
    x: 750,
    y: 220,
  }),
  mainNode({
    id: "u-main-right-spine-end",
    name: "Right Concourse End Spine",
    floor: "upper",
    x: 865,
    y: 165,
    checkpointName: "Right concourse end",
  }),
  branchEntranceNode({
    id: "u-branch-service-animal-upper",
    name: "Upper Service Animal Relief Branch",
    floor: "upper",
    x: 520,
    y: 255,
    branchDestinationIds: ["service-animal-relief-upper"],
    checkpointName: "Upper service animal relief turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-food-court",
    name: "Food Court Branch",
    floor: "upper",
    x: 555,
    y: 315,
    branchDestinationIds: ["restaurant-food-court"],
    checkpointName: "Food court turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-mamava",
    name: "Mamava Pod Branch",
    floor: "upper",
    x: 590,
    y: 270,
    branchDestinationIds: ["mamava-lactation-pod-upper"],
    checkpointName: "Mamava pod turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-restroom-g8",
    name: "Gate 8 Restroom Branch",
    floor: "upper",
    x: 620,
    y: 295,
    branchDestinationIds: ["restroom-near-gate-8"],
    checkpointName: "Gate 8 restrooms",
  }),
  branchEntranceNode({
    id: "u-branch-gate8",
    name: "Gate 8 Branch",
    floor: "upper",
    x: 650,
    y: 295,
    branchDestinationIds: ["gate-8-door"],
    checkpointName: "Gate 8 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate10",
    name: "Gate 10 Branch",
    floor: "upper",
    x: 800,
    y: 235,
    branchDestinationIds: ["gate-10-door"],
    checkpointName: "Gate 10 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-restroom-g7",
    name: "Gate 7 Restroom Branch",
    floor: "upper",
    x: 605,
    y: 230,
    branchDestinationIds: ["restroom-near-gate-7"],
    checkpointName: "Gate 7 restrooms",
  }),
  branchEntranceNode({
    id: "u-branch-gate7",
    name: "Gate 7 Branch",
    floor: "upper",
    x: 620,
    y: 235,
    branchDestinationIds: ["gate-7-door"],
    checkpointName: "Gate 7 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate9",
    name: "Gate 9 Branch",
    floor: "upper",
    x: 740,
    y: 195,
    branchDestinationIds: ["gate-9-door"],
    checkpointName: "Gate 9 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate11",
    name: "Gate 11 Branch",
    floor: "upper",
    x: 850,
    y: 145,
    branchDestinationIds: ["gate-11-door"],
    checkpointName: "Gate 11 turnoff",
  }),
  branchEntranceNode({
    id: "u-branch-gate12",
    name: "Gate 12 Branch",
    floor: "upper",
    x: 875,
    y: 165,
    branchDestinationIds: ["gate-12-door"],
    checkpointName: "Gate 12 turnoff",
  }),
  mainNode({
    id: "l-main-west-curb",
    name: "Lower West Curb Corridor",
    floor: "lower",
    x: 173,
    y: 744,
    checkpointName: "Lower west curb",
  }),
  branchEntranceNode({
    id: "l-branch-pickup-west",
    name: "West Pickup and Drop-off Branch",
    floor: "lower",
    x: 173,
    y: 770,
    branchDestinationIds: ["pick-up-drop-off-west-entrance"],
    checkpointName: "West pickup and drop-off",
  }),
  branchEntranceNode({
    id: "l-branch-service-animal-lower",
    name: "Lower Service Animal Relief Branch",
    floor: "lower",
    x: 165,
    y: 700,
    branchDestinationIds: ["service-animal-relief-lower"],
    checkpointName: "Lower service animal relief turnoff",
  }),
  mainNode({
    id: "l-main-baggage-west",
    name: "Lower Baggage Claim West Corridor",
    floor: "lower",
    x: 310,
    y: 720,
  }),
  branchEntranceNode({
    id: "l-branch-baggage-west",
    name: "West Baggage Claim Branch",
    floor: "lower",
    x: 316,
    y: 705,
    branchDestinationIds: ["baggage-claim-west-carousel"],
    checkpointName: "West baggage claim turnoff",
  }),
  branchEntranceNode({
    id: "l-branch-stairs-lower-west",
    name: "Lower West Stairs and Escalators Branch",
    floor: "lower",
    x: 330,
    y: 760,
    branchDestinationIds: ["stairs-escalators-lower-west"],
    checkpointName: "Lower west stairs and escalators",
  }),
  branchEntranceNode({
    id: "l-branch-baggage-east",
    name: "East Baggage Claim Branch",
    floor: "lower",
    x: 375,
    y: 705,
    branchDestinationIds: ["baggage-claim-east-carousel"],
    checkpointName: "East baggage claim turnoff",
  }),
  branchEntranceNode({
    id: "l-branch-information",
    name: "Information Booth Branch",
    floor: "lower",
    x: 435,
    y: 720,
    branchDestinationIds: ["information-booth-lower"],
    checkpointName: "Information booth turnoff",
  }),
  branchEntranceNode({
    id: "l-branch-elevator-lower",
    name: "Lower Elevator Branch",
    floor: "lower",
    x: 465,
    y: 705,
    branchDestinationIds: ["elevator-lower-baggage"],
    checkpointName: "Lower elevator",
  }),
  mainNode({
    id: "l-main-baggage-center",
    name: "Baggage Claim Center Corridor",
    floor: "lower",
    x: 494,
    y: 735,
    checkpointName: "Baggage claim center",
  }),
  branchEntranceNode({
    id: "l-branch-pickup-south",
    name: "South Pickup and Drop-off Branch",
    floor: "lower",
    x: 494,
    y: 805,
    branchDestinationIds: ["pick-up-drop-off-south-entrance"],
    checkpointName: "South pickup and drop-off",
  }),
  mainNode({
    id: "l-main-baggage-east",
    name: "Lower Baggage Claim East Corridor",
    floor: "lower",
    x: 640,
    y: 720,
  }),
  branchEntranceNode({
    id: "l-branch-rental",
    name: "Rental Car Counter Branch",
    floor: "lower",
    x: 638,
    y: 705,
    branchDestinationIds: ["rental-car-counter-lower"],
    checkpointName: "Rental car counter turnoff",
  }),
  branchEntranceNode({
    id: "l-branch-stairs-lower-east",
    name: "Lower East Stairs and Escalators Branch",
    floor: "lower",
    x: 675,
    y: 757,
    branchDestinationIds: ["stairs-escalators-lower-east"],
    checkpointName: "Lower east stairs and escalators",
  }),
  branchEntranceNode({
    id: "l-branch-pickup-east",
    name: "East Pickup and Drop-off Branch",
    floor: "lower",
    x: 783,
    y: 780,
    branchDestinationIds: ["pick-up-drop-off-east-entrance"],
    checkpointName: "East pickup and drop-off",
  }),
  mainNode({
    id: "l-main-east-curb",
    name: "Lower East Curb Corridor",
    floor: "lower",
    x: 783,
    y: 757,
    checkpointName: "Lower east curb",
  }),
];

const ROUTING_NODES = [...LOCATION_POINT_NODES, ...CORRIDOR_NODES];

type EdgeDraft = Omit<RoutingEdge, "id" | "distance" | "walkingSeconds"> & {
  id?: string;
  walkingSeconds?: number;
};

function findNode(nodeId: string) {
  const node = ROUTING_NODES.find((candidate) => candidate.id === nodeId);

  if (!node) {
    throw new Error(`Unknown routing node: ${nodeId}`);
  }

  return node;
}

function visualDistance(from: RoutingNode, to: RoutingNode) {
  if (from.floor !== to.floor) {
    return 0;
  }

  return Math.round(Math.hypot(from.x - to.x, from.y - to.y));
}

function defaultWalkingSeconds(distance: number, pathType: PathType) {
  if (distance === 0) {
    return 90;
  }

  const divisor = pathType === "main" ? 3.5 : 4.5;
  return Math.max(pathType === "main" ? 12 : 8, Math.round(distance / divisor));
}

function stableEdgeId(pathType: PathType, from: string, to: string) {
  return `${pathType}-${from}-to-${to}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

function makeEdge(draft: EdgeDraft): RoutingEdge {
  const from = findNode(draft.from);
  const to = findNode(draft.to);
  const distance = visualDistance(from, to);

  return {
    ...draft,
    id: draft.id ?? stableEdgeId(draft.pathType, draft.from, draft.to),
    distance,
    walkingSeconds:
      draft.walkingSeconds ?? defaultWalkingSeconds(distance, draft.pathType),
    requiresVerification: true,
  };
}

function mainEdge(
  from: string,
  to: string,
  instruction: string,
  walkingSeconds?: number,
): EdgeDraft {
  return {
    from,
    to,
    pathType: "main",
    walkingSeconds,
    bidirectional: true,
    accessible: true,
    instruction,
  };
}

function branchEdge(
  branchNodeId: string,
  pointId: string,
  instruction: string,
  accessible = true,
): EdgeDraft {
  return {
    from: branchNodeId,
    to: pointNodeId(pointId),
    pathType: "branch",
    bidirectional: true,
    accessible,
    branchDestinationIds: [pointId],
    instruction,
  };
}

function branchConnectorEdge(
  mainNodeId: string,
  branchNodeId: string,
  instruction: string,
  accessible = true,
): EdgeDraft {
  const branchNode = findNode(branchNodeId);

  return {
    from: mainNodeId,
    to: branchNodeId,
    pathType: "branch",
    bidirectional: true,
    accessible,
    branchDestinationIds: branchNode.branchDestinationIds,
    instruction,
  };
}

function transitionEdge({
  fromPointId,
  toPointId,
  type,
  walkingSeconds,
  accessible,
  instruction,
}: {
  fromPointId: string;
  toPointId: string;
  type: "elevator" | "escalator" | "stairs";
  walkingSeconds: number;
  accessible: boolean;
  instruction: string;
}): EdgeDraft {
  const from = findNode(pointNodeId(fromPointId));
  const to = findNode(pointNodeId(toPointId));

  return {
    from: from.id,
    to: to.id,
    pathType: "main",
    walkingSeconds,
    bidirectional: true,
    accessible,
    instruction,
    transition: {
      type,
      fromFloor: from.floor,
      toFloor: to.floor,
    },
  };
}

function mainSequence(nodeIds: string[], instruction: string): EdgeDraft[] {
  return nodeIds.slice(0, -1).map((nodeId, index) =>
    mainEdge(nodeId, nodeIds[index + 1], instruction),
  );
}

const EDGE_DRAFTS: EdgeDraft[] = [
  ...mainSequence(
    [
      "u-main-parking-connector",
      "u-main-ticketing-south",
      "u-main-ticketing-center",
      "u-main-security-entry",
      "u-main-security-exit",
      "u-main-concourse-split",
    ],
    "Follow the upper-level main corridor toward the concourse.",
  ),
  ...mainSequence(
    [
      "u-main-concourse-split",
      "u-main-left-spine-inner",
      "u-main-left-spine-mid",
      "u-main-left-spine-outer",
      "u-main-left-spine-end",
    ],
    "Follow the central spine of the left concourse.",
  ),
  ...mainSequence(
    [
      "u-main-concourse-split",
      "u-main-right-spine-inner",
      "u-main-right-spine-mid",
      "u-main-right-spine-outer",
      "u-main-right-spine-end",
    ],
    "Follow the central spine of the right concourse.",
  ),
  ...mainSequence(
    [
      "l-main-west-curb",
      "l-main-baggage-west",
      "l-main-baggage-center",
      "l-main-baggage-east",
      "l-main-east-curb",
    ],
    "Follow the lower-level baggage claim main corridor.",
  ),
  branchConnectorEdge(
    "u-main-parking-connector",
    "u-branch-parking",
    "Leave the main corridor toward the parking garage entrance.",
  ),
  branchConnectorEdge(
    "u-main-ticketing-south",
    "u-branch-stairs-upper",
    "Leave the main corridor toward the upper stairs and escalators.",
    false,
  ),
  branchConnectorEdge(
    "u-main-ticketing-center",
    "u-branch-ticket-counter",
    "Leave the main corridor toward the ticket counter area.",
  ),
  branchConnectorEdge(
    "u-main-ticketing-center",
    "u-branch-elevator-upper",
    "Leave the main corridor toward the upper elevator.",
  ),
  branchConnectorEdge(
    "u-main-ticketing-center",
    "u-branch-restroom-ticketing",
    "Leave the main corridor toward the ticketing restrooms.",
  ),
  branchConnectorEdge(
    "u-main-ticketing-center",
    "u-branch-smoky",
    "Leave the main corridor toward Smoky Mountain Travel Mart.",
  ),
  branchConnectorEdge(
    "u-main-security-entry",
    "u-branch-tsa-security",
    "Leave the main corridor toward the TSA security checkpoint.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-inner",
    "u-branch-ruby",
    "Leave the left concourse spine toward Ruby Tuesday.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-mid",
    "u-branch-tennessee",
    "Leave the left concourse spine toward Tennessee Marketplace.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-mid",
    "u-branch-restroom-g2",
    "Leave the left concourse spine toward the Gate 2 restrooms.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-mid",
    "u-branch-gate2",
    "Leave the left concourse spine toward Gate 2.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-outer",
    "u-branch-gate4",
    "Leave the left concourse spine toward Gate 4.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-end",
    "u-branch-gate6",
    "Leave the left concourse spine toward Gate 6.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-end",
    "u-branch-gate5",
    "Leave the left concourse spine toward Gate 5.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-mid",
    "u-branch-restroom-g1",
    "Leave the left concourse spine toward the Gate 1 restrooms.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-mid",
    "u-branch-gate1",
    "Leave the left concourse spine toward Gate 1.",
  ),
  branchConnectorEdge(
    "u-main-left-spine-outer",
    "u-branch-gate3",
    "Leave the left concourse spine toward Gate 3.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-inner",
    "u-branch-service-animal-upper",
    "Leave the right concourse spine toward the service animal relief area.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-inner",
    "u-branch-food-court",
    "Leave the right concourse spine toward the food court.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-mid",
    "u-branch-mamava",
    "Leave the right concourse spine toward the Mamava pod.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-mid",
    "u-branch-restroom-g8",
    "Leave the right concourse spine toward the Gate 8 restrooms.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-mid",
    "u-branch-gate8",
    "Leave the right concourse spine toward Gate 8.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-outer",
    "u-branch-gate10",
    "Leave the right concourse spine toward Gate 10.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-mid",
    "u-branch-restroom-g7",
    "Leave the right concourse spine toward the Gate 7 restrooms.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-mid",
    "u-branch-gate7",
    "Leave the right concourse spine toward Gate 7.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-outer",
    "u-branch-gate9",
    "Leave the right concourse spine toward Gate 9.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-end",
    "u-branch-gate11",
    "Leave the right concourse spine toward Gate 11.",
  ),
  branchConnectorEdge(
    "u-main-right-spine-end",
    "u-branch-gate12",
    "Leave the right concourse spine toward Gate 12.",
  ),
  branchConnectorEdge(
    "l-main-west-curb",
    "l-branch-pickup-west",
    "Leave the lower main corridor toward the west pickup and drop-off doors.",
  ),
  branchConnectorEdge(
    "l-main-west-curb",
    "l-branch-service-animal-lower",
    "Leave the lower main corridor toward the service animal relief area.",
  ),
  branchConnectorEdge(
    "l-main-baggage-west",
    "l-branch-baggage-west",
    "Leave the lower main corridor toward the west baggage carousel.",
  ),
  branchConnectorEdge(
    "l-main-baggage-west",
    "l-branch-stairs-lower-west",
    "Leave the lower main corridor toward the west lower stairs and escalators.",
    false,
  ),
  branchConnectorEdge(
    "l-main-baggage-center",
    "l-branch-baggage-east",
    "Leave the lower main corridor toward the east baggage carousel.",
  ),
  branchConnectorEdge(
    "l-main-baggage-center",
    "l-branch-information",
    "Leave the lower main corridor toward the information booth.",
  ),
  branchConnectorEdge(
    "l-main-baggage-center",
    "l-branch-elevator-lower",
    "Leave the lower main corridor toward the lower elevator.",
  ),
  branchConnectorEdge(
    "l-main-baggage-center",
    "l-branch-pickup-south",
    "Leave the lower main corridor toward the center pickup and drop-off doors.",
  ),
  branchConnectorEdge(
    "l-main-baggage-east",
    "l-branch-rental",
    "Leave the lower main corridor toward the rental car counter.",
  ),
  branchConnectorEdge(
    "l-main-baggage-east",
    "l-branch-stairs-lower-east",
    "Leave the lower main corridor toward the east lower stairs and escalators.",
    false,
  ),
  branchConnectorEdge(
    "l-main-east-curb",
    "l-branch-pickup-east",
    "Leave the lower main corridor toward the east pickup and drop-off doors.",
  ),
  branchEdge(
    "u-branch-parking",
    "entrance-to-parking-garage-upper",
    "Turn off the main path toward the parking garage entrance.",
  ),
  branchEdge(
    "u-branch-stairs-upper",
    "stairs-escalators-upper-center",
    "Turn off the main path toward the upper stairs and escalators.",
    false,
  ),
  branchEdge(
    "u-branch-ticket-counter",
    "ticket-counter-west",
    "Turn off the main path toward the west ticket counter.",
  ),
  branchEdge(
    "u-branch-ticket-counter",
    "ticket-counter-east",
    "Turn off the main path toward the east ticket counter.",
  ),
  branchEdge(
    "u-branch-elevator-upper",
    "elevator-upper-ticketing",
    "Turn off the main path toward the upper elevator.",
  ),
  branchEdge(
    "u-branch-restroom-ticketing",
    "restroom-ticketing-lower-edge",
    "Turn off the main path toward the ticketing restrooms.",
  ),
  branchEdge(
    "u-branch-smoky",
    "store-smoky-mountain-travel-mart",
    "Turn off the main path toward Smoky Mountain Travel Mart.",
  ),
  branchEdge(
    "u-branch-tsa-security",
    "tsa-security-checkpoint-upper",
    "Proceed from the main path to the TSA security checkpoint.",
  ),
  branchEdge(
    "u-branch-ruby",
    "restaurant-ruby-tuesday",
    "Turn off the main path toward Ruby Tuesday.",
  ),
  branchEdge(
    "u-branch-tennessee",
    "store-tennessee-marketplace",
    "Turn off the main path toward Tennessee Marketplace.",
  ),
  branchEdge(
    "u-branch-restroom-g2",
    "restroom-near-gate-2",
    "Turn off the main path toward the Gate 2 restrooms.",
  ),
  branchEdge(
    "u-branch-gate2",
    "gate-2-door",
    "Turn off the main path toward Gate 2.",
  ),
  branchEdge(
    "u-branch-gate4",
    "gate-4-door",
    "Turn off the main path toward Gate 4.",
  ),
  branchEdge(
    "u-branch-gate6",
    "gate-6-door",
    "Turn off the main path toward Gate 6.",
  ),
  branchEdge(
    "u-branch-gate5",
    "gate-5-door",
    "Turn off the main path toward Gate 5.",
  ),
  branchEdge(
    "u-branch-restroom-g1",
    "restroom-near-gate-1",
    "Turn off the main path toward the Gate 1 restrooms.",
  ),
  branchEdge(
    "u-branch-gate1",
    "gate-1-door",
    "Turn off the main path toward Gate 1.",
  ),
  branchEdge(
    "u-branch-gate3",
    "gate-3-door",
    "Turn off the main path toward Gate 3.",
  ),
  branchEdge(
    "u-branch-service-animal-upper",
    "service-animal-relief-upper",
    "Turn off the main path toward the upper service animal relief area.",
  ),
  branchEdge(
    "u-branch-food-court",
    "restaurant-food-court",
    "Turn off the main path toward Starbucks, Quiznos, Cinnabon, and Uno.",
  ),
  branchEdge(
    "u-branch-mamava",
    "mamava-lactation-pod-upper",
    "Turn off the main path toward the Mamava lactation pod.",
  ),
  branchEdge(
    "u-branch-restroom-g8",
    "restroom-near-gate-8",
    "Turn off the main path toward the Gate 8 restrooms.",
  ),
  branchEdge(
    "u-branch-gate8",
    "gate-8-door",
    "Turn off the main path toward Gate 8.",
  ),
  branchEdge(
    "u-branch-gate10",
    "gate-10-door",
    "Turn off the main path toward Gate 10.",
  ),
  branchEdge(
    "u-branch-restroom-g7",
    "restroom-near-gate-7",
    "Turn off the main path toward the Gate 7 restrooms.",
  ),
  branchEdge(
    "u-branch-gate7",
    "gate-7-door",
    "Turn off the main path toward Gate 7.",
  ),
  branchEdge(
    "u-branch-gate9",
    "gate-9-door",
    "Turn off the main path toward Gate 9.",
  ),
  branchEdge(
    "u-branch-gate11",
    "gate-11-door",
    "Turn off the main path toward Gate 11.",
  ),
  branchEdge(
    "u-branch-gate12",
    "gate-12-door",
    "Turn off the main path toward Gate 12.",
  ),
  branchEdge(
    "l-branch-pickup-west",
    "pick-up-drop-off-west-entrance",
    "Turn off the main path toward the west pickup and drop-off doors.",
  ),
  branchEdge(
    "l-branch-service-animal-lower",
    "service-animal-relief-lower",
    "Turn off the main path toward the lower service animal relief area.",
  ),
  branchEdge(
    "l-branch-baggage-west",
    "baggage-claim-west-carousel",
    "Turn off the main path toward the west baggage claim carousel.",
  ),
  branchEdge(
    "l-branch-stairs-lower-west",
    "stairs-escalators-lower-west",
    "Turn off the main path toward the west lower stairs and escalators.",
    false,
  ),
  branchEdge(
    "l-branch-baggage-east",
    "baggage-claim-east-carousel",
    "Turn off the main path toward the east baggage claim carousel.",
  ),
  branchEdge(
    "l-branch-information",
    "information-booth-lower",
    "Turn off the main path toward the information booth.",
  ),
  branchEdge(
    "l-branch-elevator-lower",
    "elevator-lower-baggage",
    "Turn off the main path toward the lower elevator.",
  ),
  branchEdge(
    "l-branch-pickup-south",
    "pick-up-drop-off-south-entrance",
    "Turn off the main path toward the center pickup and drop-off doors.",
  ),
  branchEdge(
    "l-branch-rental",
    "rental-car-counter-lower",
    "Turn off the main path toward the rental car counter.",
  ),
  branchEdge(
    "l-branch-stairs-lower-east",
    "stairs-escalators-lower-east",
    "Turn off the main path toward the east lower stairs and escalators.",
    false,
  ),
  branchEdge(
    "l-branch-pickup-east",
    "pick-up-drop-off-east-entrance",
    "Turn off the main path toward the east pickup and drop-off doors.",
  ),
  transitionEdge({
    fromPointId: "elevator-upper-ticketing",
    toPointId: "elevator-lower-baggage",
    type: "elevator",
    walkingSeconds: 90,
    accessible: true,
    instruction: "Take the elevator between the upper and lower levels.",
  }),
  transitionEdge({
    fromPointId: "stairs-escalators-upper-center",
    toPointId: "stairs-escalators-lower-west",
    type: "stairs",
    walkingSeconds: 75,
    accessible: false,
    instruction: "Use the west stairs between the upper and lower levels.",
  }),
  transitionEdge({
    fromPointId: "stairs-escalators-upper-center",
    toPointId: "stairs-escalators-lower-east",
    type: "stairs",
    walkingSeconds: 90,
    accessible: false,
    instruction: "Use the east stairs between the upper and lower levels.",
  }),
];

export const MCGHEE_TYSON_ROUTING_GRAPH: RoutingGraph = {
  nodes: ROUTING_NODES,
  edges: EDGE_DRAFTS.map(makeEdge),
};
