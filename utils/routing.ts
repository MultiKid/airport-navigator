import type {
  Airport,
  FloorLevel,
  RoutingEdge,
  RoutingGraph,
  RoutingNode,
} from "@/types/landmark";
import type {
  CalculatedRoute,
  FloorTransition,
  RouteCheckpoint,
  RouteCheckpointKind,
  RouteFloorSummary,
  RouteSegment,
} from "@/types/route";

type QueueItem = {
  nodeId: string;
  distance: number;
};

type PreviousStep = {
  nodeId: string;
  edge: RoutingEdge;
};

type TraversalEdge = {
  edge: RoutingEdge;
  from: string;
  to: string;
};

export type RouteOptions = {
  requireAccessible?: boolean;
};

function findNodeForLocationPoint(graph: RoutingGraph, locationPointId: string) {
  return graph.nodes.find((node) => node.locationPointId === locationPointId);
}

function createTraversalEdges(
  graph: RoutingGraph,
  requireAccessible: boolean,
): TraversalEdge[] {
  return graph.edges.flatMap((edge) => {
    if (requireAccessible && !edge.accessible) {
      return [];
    }

    const traversalEdges: TraversalEdge[] = [
      {
        edge,
        from: edge.from,
        to: edge.to,
      },
    ];

    if (edge.bidirectional) {
      traversalEdges.push({
        edge,
        from: edge.to,
        to: edge.from,
      });
    }

    return traversalEdges;
  });
}

function getLowestDistanceItem(queue: QueueItem[]) {
  let lowestIndex = 0;

  for (let index = 1; index < queue.length; index += 1) {
    if (queue[index].distance < queue[lowestIndex].distance) {
      lowestIndex = index;
    }
  }

  return queue.splice(lowestIndex, 1)[0];
}

function getFloorTransitions(
  nodes: RoutingNode[],
  edges: RoutingEdge[],
): FloorTransition[] {
  return edges.flatMap((edge, index) => {
    if (!edge.transition) {
      return [];
    }

    const fromNode = nodes[index];
    const toNode = nodes[index + 1];

    return [
      {
        edgeId: edge.id,
        type: edge.transition.type,
        fromFloor: fromNode.floor,
        toFloor: toNode.floor,
        instruction: edge.instruction,
      },
    ];
  });
}

function getNodeCheckpointKind({
  node,
  isBranchCheckpoint,
  isMainCheckpoint,
  isTransitionCheckpoint,
}: {
  node: RoutingNode;
  isBranchCheckpoint: boolean;
  isMainCheckpoint: boolean;
  isTransitionCheckpoint: boolean;
}): RouteCheckpointKind {
  if (isTransitionCheckpoint) {
    return "transition";
  }

  if (isBranchCheckpoint || node.kind === "branch-entrance") {
    return "branch-entrance";
  }

  if (isMainCheckpoint) {
    return "main-checkpoint";
  }

  return "location";
}

function getRouteCheckpoints(
  nodes: RoutingNode[],
  edges: RoutingEdge[],
  startNode: RoutingNode,
  destinationNode: RoutingNode,
): RouteCheckpoint[] {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const branchCheckpointNodeIds = new Set<string>();
  const transitionCheckpointNodeIds = new Set<string>();

  edges.forEach((edge) => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);

    if (edge.pathType === "branch") {
      [fromNode, toNode].forEach((node) => {
        if (node?.kind === "branch-entrance") {
          branchCheckpointNodeIds.add(node.id);
        }
      });
    }

    if (edge.transition) {
      [fromNode, toNode].forEach((node) => {
        if (node) {
          transitionCheckpointNodeIds.add(node.id);
        }
      });
    }
  });

  const seenCheckpointIds = new Set<string>();

  return nodes.flatMap((node, index) => {
    const isStartOrDestination =
      node.id === startNode.id || node.id === destinationNode.id;
    const isBranchCheckpoint = branchCheckpointNodeIds.has(node.id);
    const isTransitionCheckpoint = transitionCheckpointNodeIds.has(node.id);
    const isMainCheckpoint =
      node.kind === "security-boundary" ||
      Boolean(node.checkpointName && node.kind === "junction");

    if (
      !isStartOrDestination &&
      !isBranchCheckpoint &&
      !isTransitionCheckpoint &&
      !isMainCheckpoint
    ) {
      return [];
    }

    if (seenCheckpointIds.has(node.id)) {
      return [];
    }

    seenCheckpointIds.add(node.id);

    return [
      {
        id: `checkpoint-${node.id}-${index}`,
        label: node.checkpointName ?? node.name,
        nodeId: node.id,
        floor: node.floor,
        kind: getNodeCheckpointKind({
          node,
          isBranchCheckpoint,
          isMainCheckpoint,
          isTransitionCheckpoint,
        }),
        locationPointId: node.locationPointId,
        branchDestinationIds: node.branchDestinationIds,
      },
    ];
  });
}

function getUserFacingNodesFromCheckpoints(
  nodes: RoutingNode[],
  checkpoints: RouteCheckpoint[],
) {
  return checkpoints
    .map((checkpoint) => nodes.find((node) => node.id === checkpoint.nodeId))
    .filter((node): node is RoutingNode => Boolean(node));
}

export function calculateRoute(
  airport: Airport,
  graph: RoutingGraph,
  startLocationPointId: string,
  destinationLocationPointId: string,
  options: RouteOptions = {},
): CalculatedRoute | null {
  const startNode = findNodeForLocationPoint(graph, startLocationPointId);
  const destinationNode = findNodeForLocationPoint(
    graph,
    destinationLocationPointId,
  );

  if (!startNode || !destinationNode) {
    return null;
  }

  if (startNode.id === destinationNode.id) {
    return {
      startNode,
      destinationNode,
      nodes: [startNode],
      edges: [],
      checkpoints: getRouteCheckpoints(
        [startNode],
        [],
        startNode,
        destinationNode,
      ),
      userFacingNodes: [startNode],
      totalWalkingSeconds: 0,
      totalDistance: 0,
      floorTransitions: [],
      instructions: ["You are already at your destination."],
    };
  }

  const nodeIds = new Set(graph.nodes.map((node) => node.id));
  const traversalEdges = createTraversalEdges(
    graph,
    Boolean(options.requireAccessible),
  ).filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to));
  const distances = new Map<string, number>();
  const previous = new Map<string, PreviousStep>();
  const queue: QueueItem[] = [];

  graph.nodes.forEach((node) => {
    const distance = node.id === startNode.id ? 0 : Number.POSITIVE_INFINITY;
    distances.set(node.id, distance);
    queue.push({
      nodeId: node.id,
      distance,
    });
  });

  while (queue.length > 0) {
    const current = getLowestDistanceItem(queue);

    if (!Number.isFinite(current.distance)) {
      break;
    }

    if (current.nodeId === destinationNode.id) {
      break;
    }

    traversalEdges
      .filter((edge) => edge.from === current.nodeId)
      .forEach((traversalEdge) => {
        const nextDistance = current.distance + traversalEdge.edge.walkingSeconds;
        const knownDistance =
          distances.get(traversalEdge.to) ?? Number.POSITIVE_INFINITY;

        if (nextDistance < knownDistance) {
          distances.set(traversalEdge.to, nextDistance);
          previous.set(traversalEdge.to, {
            nodeId: current.nodeId,
            edge: traversalEdge.edge,
          });

          const queuedItem = queue.find(
            (item) => item.nodeId === traversalEdge.to,
          );

          if (queuedItem) {
            queuedItem.distance = nextDistance;
          }
        }
      });
  }

  if (!previous.has(destinationNode.id)) {
    return null;
  }

  const routeNodeIds: string[] = [destinationNode.id];
  const routeEdges: RoutingEdge[] = [];
  let cursor = destinationNode.id;

  while (cursor !== startNode.id) {
    const step = previous.get(cursor);

    if (!step) {
      return null;
    }

    routeEdges.unshift(step.edge);
    routeNodeIds.unshift(step.nodeId);
    cursor = step.nodeId;
  }

  const routeNodes = routeNodeIds
    .map((nodeId) => graph.nodes.find((node) => node.id === nodeId))
    .filter((node): node is RoutingNode => Boolean(node));
  const checkpoints = getRouteCheckpoints(
    routeNodes,
    routeEdges,
    startNode,
    destinationNode,
  );

  return {
    startNode,
    destinationNode,
    nodes: routeNodes,
    edges: routeEdges,
    checkpoints,
    userFacingNodes: getUserFacingNodesFromCheckpoints(
      routeNodes,
      checkpoints,
    ),
    totalWalkingSeconds: routeEdges.reduce(
      (total, edge) => total + edge.walkingSeconds,
      0,
    ),
    totalDistance: routeEdges.reduce((total, edge) => total + edge.distance, 0),
    floorTransitions: getFloorTransitions(routeNodes, routeEdges),
    instructions: routeEdges.map(
      (edge, index) =>
        edge.instruction ??
        `Continue toward ${routeNodes[index + 1]?.name ?? "the next point"}.`,
    ),
  };
}

export function getCurrentRouteNodeIndex(
  route: CalculatedRoute,
  checkpointIndex: number,
) {
  const checkpoint = route.checkpoints[checkpointIndex];

  if (!checkpoint) {
    return 0;
  }

  return Math.max(
    0,
    route.nodes.findIndex((node) => node.id === checkpoint.nodeId),
  );
}

export function getRouteSegments(
  route: CalculatedRoute,
  currentUserFacingIndex = 0,
): RouteSegment[] {
  const currentRouteNodeIndex = getCurrentRouteNodeIndex(
    route,
    currentUserFacingIndex,
  );

  return route.edges.map((edge, index) => ({
    edge,
    fromNode: route.nodes[index],
    toNode: route.nodes[index + 1],
    status: index < currentRouteNodeIndex ? "completed" : "remaining",
  }));
}

export function getRouteFloorSummaries(
  route: CalculatedRoute,
  currentUserFacingIndex = 0,
): RouteFloorSummary[] {
  const segments = getRouteSegments(route, currentUserFacingIndex);
  const floors = Array.from(new Set(route.nodes.map((node) => node.floor)));

  return floors.map((floor) => ({
    floor,
    segments: segments.filter(
      (segment) =>
        segment.fromNode.floor === floor && segment.toNode.floor === floor,
    ),
    nodes: route.nodes.filter((node) => node.floor === floor),
  }));
}

export function getNodesByFloor(nodes: RoutingNode[], floor: FloorLevel) {
  return nodes.filter((node) => node.floor === floor);
}

export function getEdgesByFloor(
  nodes: RoutingNode[],
  edges: RoutingEdge[],
  floor: FloorLevel,
) {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  return edges.filter((edge) => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);

    return fromNode?.floor === floor && toNode?.floor === floor;
  });
}
