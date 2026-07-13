import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import type {
  FloorMapBounds,
  RoutingEdge,
  RoutingNode,
  RoutingNodeKind,
} from "@/types/landmark";
import type { RouteSegment } from "@/types/route";

const GRID_STEP = 250;
const DEFAULT_MAX_WIDTH = 720;

type RoutingCanvasProps = {
  bounds: FloorMapBounds;
  nodes: RoutingNode[];
  edges?: RoutingEdge[];
  routeSegments?: RouteSegment[];
  selectedNodeId?: string;
  selectedEdgeId?: string;
  showInvisibleNodeLabels?: boolean;
  showPublicLandmarkLabels?: boolean;
  showBranchDestinationLabels?: boolean;
  showMainPaths?: boolean;
  showBranchPaths?: boolean;
  onCanvasPress?: (x: number, y: number) => void;
  onNodePress?: (node: RoutingNode) => void;
  onEdgePress?: (edge: RoutingEdge) => void;
};

function buildTicks(max: number) {
  const ticks: number[] = [];

  for (let tick = 0; tick < max; tick += GRID_STEP) {
    ticks.push(tick);
  }

  if (ticks[ticks.length - 1] !== max) {
    ticks.push(max);
  }

  return ticks;
}

function getNodeStyle(kind: RoutingNodeKind) {
  if (kind === "branch-entrance") {
    return styles.branchEntranceNode;
  }

  if (kind === "junction") {
    return styles.junctionNode;
  }

  if (kind === "elevator") {
    return styles.elevatorNode;
  }

  if (kind === "stairs") {
    return styles.stairsNode;
  }

  if (kind === "escalator") {
    return styles.escalatorNode;
  }

  if (kind === "security-boundary") {
    return styles.securityNode;
  }

  return styles.landmarkNode;
}

function getNodeSize(kind: RoutingNodeKind) {
  if (kind === "junction" || kind === "security-boundary") {
    return 11;
  }

  if (kind === "branch-entrance") {
    return 13;
  }

  return 15;
}

function getNodeLabel({
  node,
  showBranchDestinationLabels,
  showInvisibleNodeLabels,
  showPublicLandmarkLabels,
}: {
  node: RoutingNode;
  showBranchDestinationLabels: boolean;
  showInvisibleNodeLabels?: boolean;
  showPublicLandmarkLabels: boolean;
}) {
  if (node.kind === "branch-entrance") {
    return showBranchDestinationLabels ? node.checkpointName ?? node.name : "";
  }

  if (node.locationPointId) {
    return showPublicLandmarkLabels ? node.name : "";
  }

  if (showInvisibleNodeLabels) {
    return node.name;
  }

  return "";
}

function getEdgeColor(edge: RoutingEdge, selectedEdgeId?: string) {
  if (edge.id === selectedEdgeId) {
    return "#111111";
  }

  return edge.pathType === "main" ? "#94a3b8" : "#c7d2fe";
}

function getEdgeWidth(edge: RoutingEdge, selectedEdgeId?: string) {
  if (edge.id === selectedEdgeId) {
    return 5;
  }

  return edge.pathType === "main" ? 4 : 2;
}

function getRouteSegmentWidth(segment: RouteSegment) {
  if (segment.edge.pathType === "main") {
    return segment.status === "completed" ? 6 : 5;
  }

  return segment.status === "completed" ? 4 : 3;
}

function getScaledPosition(
  node: RoutingNode,
  bounds: FloorMapBounds,
  canvasWidth: number,
  canvasHeight: number,
) {
  return {
    x: (node.x / bounds.width) * canvasWidth,
    y: (node.y / bounds.height) * canvasHeight,
  };
}

function EdgeLine({
  fromNode,
  toNode,
  bounds,
  canvasWidth,
  canvasHeight,
  color,
  width,
  onPress,
}: {
  fromNode: RoutingNode;
  toNode: RoutingNode;
  bounds: FloorMapBounds;
  canvasWidth: number;
  canvasHeight: number;
  color: string;
  width: number;
  onPress?: () => void;
}) {
  const from = getScaledPosition(fromNode, bounds, canvasWidth, canvasHeight);
  const to = getScaledPosition(toNode, bounds, canvasWidth, canvasHeight);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const left = (from.x + to.x) / 2 - length / 2;
  const top = (from.y + to.y) / 2 - width / 2;

  return (
    <Pressable
      style={[
        styles.edgeLine,
        {
          backgroundColor: color,
          height: width,
          left,
          top,
          transform: [{ rotateZ: `${angle}rad` }],
          width: length,
        },
      ]}
      onPress={onPress}
    />
  );
}

export function RoutingCanvas({
  bounds,
  nodes,
  edges = [],
  routeSegments = [],
  selectedNodeId,
  selectedEdgeId,
  showInvisibleNodeLabels,
  showPublicLandmarkLabels = true,
  showBranchDestinationLabels = true,
  showMainPaths = true,
  showBranchPaths = true,
  onCanvasPress,
  onNodePress,
  onEdgePress,
}: RoutingCanvasProps) {
  const windowDimensions = useWindowDimensions();
  const canvasWidth = Math.min(windowDimensions.width - 48, DEFAULT_MAX_WIDTH);
  const canvasHeight = Math.round((canvasWidth * bounds.height) / bounds.width);
  const xTicks = buildTicks(bounds.width);
  const yTicks = buildTicks(bounds.height);
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  return (
    <Pressable
      style={[
        styles.canvas,
        {
          height: canvasHeight,
          width: canvasWidth,
        },
      ]}
      onPress={(event) => {
        if (!onCanvasPress) {
          return;
        }

        const x = Math.round(
          (event.nativeEvent.locationX / canvasWidth) * bounds.width,
        );
        const y = Math.round(
          (event.nativeEvent.locationY / canvasHeight) * bounds.height,
        );

        onCanvasPress(x, y);
      }}
    >
      {xTicks.map((tick) => {
        const left = (tick / bounds.width) * canvasWidth;

        return (
          <View key={`x-${tick}`}>
            <View style={[styles.verticalGridLine, { left }]} />
            <Text style={[styles.xTickLabel, { left }]}>{tick}</Text>
          </View>
        );
      })}

      {yTicks.map((tick) => {
        const top = (tick / bounds.height) * canvasHeight;

        return (
          <View key={`y-${tick}`}>
            <View style={[styles.horizontalGridLine, { top }]} />
            <Text style={[styles.yTickLabel, { top }]}>{tick}</Text>
          </View>
        );
      })}

      {edges.map((edge) => {
        if (
          (edge.pathType === "main" && !showMainPaths) ||
          (edge.pathType === "branch" && !showBranchPaths)
        ) {
          return null;
        }

        const fromNode = nodeMap.get(edge.from);
        const toNode = nodeMap.get(edge.to);

        if (!fromNode || !toNode || fromNode.floor !== toNode.floor) {
          return null;
        }

        return (
          <EdgeLine
            key={edge.id}
            fromNode={fromNode}
            toNode={toNode}
            bounds={bounds}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            color={getEdgeColor(edge, selectedEdgeId)}
            width={getEdgeWidth(edge, selectedEdgeId)}
            onPress={() => onEdgePress?.(edge)}
          />
        );
      })}

      {routeSegments.map((segment) => (
        <EdgeLine
          key={`${segment.edge.id}-${segment.status}`}
          fromNode={segment.fromNode}
          toNode={segment.toNode}
          bounds={bounds}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          color={segment.status === "completed" ? "#34c759" : "#007aff"}
          width={getRouteSegmentWidth(segment)}
        />
      ))}

      {nodes.map((node) => {
        const position = getScaledPosition(node, bounds, canvasWidth, canvasHeight);
        const size = getNodeSize(node.kind);
        const label = getNodeLabel({
          node,
          showBranchDestinationLabels,
          showInvisibleNodeLabels,
          showPublicLandmarkLabels,
        });
        const isSelected = selectedNodeId === node.id;

        return (
          <Pressable
            key={node.id}
            style={[
              styles.nodeHitbox,
              {
                left: position.x,
                top: position.y,
              },
            ]}
            onPress={() => onNodePress?.(node)}
          >
            <View
              style={[
                styles.node,
                getNodeStyle(node.kind),
                {
                  borderRadius: size / 2,
                  height: size,
                  width: size,
                },
                isSelected && styles.selectedNode,
              ]}
            />
            {label ? (
              <Text
                numberOfLines={2}
                style={[styles.nodeLabel, isSelected && styles.selectedNodeLabel]}
              >
                {label}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  canvas: {
    alignSelf: "center",
    backgroundColor: "#ffffff",
    borderColor: "#d8dee8",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  verticalGridLine: {
    backgroundColor: "#eef2f7",
    bottom: 0,
    position: "absolute",
    top: 0,
    width: 1,
  },
  horizontalGridLine: {
    backgroundColor: "#eef2f7",
    height: 1,
    left: 0,
    position: "absolute",
    right: 0,
  },
  xTickLabel: {
    color: "#9ca3af",
    fontSize: 10,
    fontWeight: "700",
    position: "absolute",
    top: 4,
  },
  yTickLabel: {
    color: "#9ca3af",
    fontSize: 10,
    fontWeight: "700",
    left: 4,
    position: "absolute",
  },
  edgeLine: {
    borderRadius: 3,
    position: "absolute",
  },
  nodeHitbox: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 28,
    minWidth: 112,
    padding: 4,
    position: "absolute",
    transform: [
      {
        translateX: -7,
      },
      {
        translateY: -7,
      },
    ],
  },
  node: {
    borderWidth: 1,
    marginRight: 5,
  },
  landmarkNode: {
    backgroundColor: "#007aff",
    borderColor: "#007aff",
  },
  branchEntranceNode: {
    backgroundColor: "#ffffff",
    borderColor: "#5856d6",
    borderWidth: 2,
  },
  junctionNode: {
    backgroundColor: "#64748b",
    borderColor: "#64748b",
  },
  elevatorNode: {
    backgroundColor: "#34c759",
    borderColor: "#34c759",
  },
  escalatorNode: {
    backgroundColor: "#af52de",
    borderColor: "#af52de",
  },
  stairsNode: {
    backgroundColor: "#ff9500",
    borderColor: "#ff9500",
  },
  securityNode: {
    backgroundColor: "#ff3b30",
    borderColor: "#ff3b30",
  },
  selectedNode: {
    borderColor: "#111111",
    borderWidth: 2,
  },
  nodeLabel: {
    color: "#374151",
    fontSize: 10,
    fontWeight: "800",
    maxWidth: 105,
  },
  selectedNodeLabel: {
    color: "#111111",
    fontSize: 11,
  },
});
