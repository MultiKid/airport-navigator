import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { MCGHEE_TYSON_ROUTING_GRAPH } from "@/data/mcgheeTysonRouting";
import type { Airport, RoutingGraph } from "@/types/landmark";
import { calculateRoute } from "@/utils/routing";

describe("calculateRoute", () => {
  it("routes between two points on the same concourse", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "gate-11-door",
      "gate-12-door",
    );

    assert.ok(route);
    assert.equal(route.startNode.locationPointId, "gate-11-door");
    assert.equal(route.destinationNode.locationPointId, "gate-12-door");
    assert.ok(route.totalWalkingSeconds > 0);
    assert.equal(route.floorTransitions.length, 0);
  });

  it("routes between opposite concourses", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "gate-5-door",
      "gate-10-door",
    );

    assert.ok(route);
    assert.ok(route.nodes.some((node) => node.id === "u-main-concourse-split"));
    assert.equal(route.floorTransitions.length, 0);
  });

  it("uses branch entrances as traveler checkpoints", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "gate-5-door",
      "gate-10-door",
    );

    assert.ok(route);
    assert.ok(
      route.checkpoints.some(
        (checkpoint) => checkpoint.nodeId === "u-branch-gate5",
      ),
    );
    assert.ok(
      route.checkpoints.some(
        (checkpoint) => checkpoint.nodeId === "u-branch-gate10",
      ),
    );
    assert.equal(
      route.nodes.some((node) => node.locationPointId === "gate-6-door"),
      false,
    );
    assert.equal(
      route.nodes.some((node) => node.id === "u-branch-gate6"),
      false,
    );
    assert.equal(
      route.nodes.some((node) => node.id === "u-branch-gate4"),
      false,
    );
  });

  it("classifies every routing edge as a main or branch path", () => {
    assert.ok(MCGHEE_TYSON_ROUTING_GRAPH.edges.length > 0);
    assert.ok(
      MCGHEE_TYSON_ROUTING_GRAPH.edges.every(
        (edge) => edge.pathType === "main" || edge.pathType === "branch",
      ),
    );
  });

  it("keeps same-floor main paths on corridor spine nodes only", () => {
    const nodeMap = new Map(
      MCGHEE_TYSON_ROUTING_GRAPH.nodes.map((node) => [node.id, node]),
    );
    const invalidMainEdges = MCGHEE_TYSON_ROUTING_GRAPH.edges.filter((edge) => {
      const fromNode = nodeMap.get(edge.from);
      const toNode = nodeMap.get(edge.to);

      if (
        edge.pathType !== "main" ||
        !fromNode ||
        !toNode ||
        fromNode.floor !== toNode.floor
      ) {
        return false;
      }

      return (
        fromNode.kind === "branch-entrance" ||
        toNode.kind === "branch-entrance" ||
        Boolean(fromNode.locationPointId) ||
        Boolean(toNode.locationPointId)
      );
    });

    assert.deepEqual(invalidMainEdges, []);
  });

  it("routes from upper level to lower level", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "ticket-counter-west",
      "baggage-claim-west-carousel",
    );

    assert.ok(route);
    assert.ok(route.floorTransitions.length > 0);
  });

  it("uses an elevator for accessible upper-to-lower routing", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "ticket-counter-west",
      "baggage-claim-west-carousel",
      {
        requireAccessible: true,
      },
    );

    assert.ok(route);
    assert.ok(route.edges.every((edge) => edge.accessible));
    assert.ok(
      route.floorTransitions.some((transition) => transition.type === "elevator"),
    );
  });

  it("avoids stairs when accessible routing is required", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "ticket-counter-west",
      "baggage-claim-east-carousel",
      {
        requireAccessible: true,
      },
    );

    assert.ok(route);
    assert.equal(
      route.floorTransitions.some((transition) => transition.type === "stairs"),
      false,
    );
  });

  it("returns null when no route is available", () => {
    const airport: Airport = {
      id: "test-airport",
      name: "Test Airport",
      floorMapBounds: [{ floor: "upper", width: 1000, height: 500 }],
      locationGroups: [],
    };
    const graph: RoutingGraph = {
      nodes: [
        {
          id: "a",
          name: "A",
          floor: "upper",
          x: 0,
          y: 0,
          kind: "landmark",
          locationPointId: "a-point",
          visibleOnMap: true,
        },
        {
          id: "b",
          name: "B",
          floor: "upper",
          x: 100,
          y: 100,
          kind: "landmark",
          locationPointId: "b-point",
          visibleOnMap: true,
        },
      ],
      edges: [],
    };

    assert.equal(calculateRoute(airport, graph, "a-point", "b-point"), null);
  });

  it("returns a zero-length route for the same start and destination", () => {
    const route = calculateRoute(
      MCGHEE_TYSON_AIRPORT,
      MCGHEE_TYSON_ROUTING_GRAPH,
      "gate-1-door",
      "gate-1-door",
    );

    assert.ok(route);
    assert.equal(route.totalWalkingSeconds, 0);
    assert.equal(route.edges.length, 0);
    assert.equal(route.nodes.length, 1);
  });
});
