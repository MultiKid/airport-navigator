import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { RoutingCanvas } from "@/components/RoutingCanvas";
import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { MCGHEE_TYSON_ROUTING_GRAPH } from "@/data/mcgheeTysonRouting";
import type {
  FloorLevel,
  PathType,
  RoutingEdge,
  RoutingEdgeTransition,
  RoutingNode,
  RoutingNodeKind,
} from "@/types/landmark";
import { getEdgesByFloor, getNodesByFloor } from "@/utils/routing";

function formatFloor(floor: FloorLevel) {
  return floor === "upper" ? "Upper Level" : "Lower Level";
}

function getBounds(floor: FloorLevel) {
  return (
    MCGHEE_TYSON_AIRPORT.floorMapBounds.find(
      (bounds) => bounds.floor === floor,
    ) ?? MCGHEE_TYSON_AIRPORT.floorMapBounds[0]
  );
}

function getVisualDistance(from: RoutingNode, to: RoutingNode) {
  if (from.floor !== to.floor) {
    return 0;
  }

  return Math.round(Math.hypot(from.x - to.x, from.y - to.y));
}

function getTransition(
  from: RoutingNode,
  to: RoutingNode,
): RoutingEdgeTransition | undefined {
  if (from.floor === to.floor) {
    return undefined;
  }

  const transitionKind = [from.kind, to.kind].find(
    (kind) => kind === "elevator" || kind === "escalator" || kind === "stairs",
  );

  if (!transitionKind) {
    return undefined;
  }

  return {
    type: transitionKind,
    fromFloor: from.floor,
    toFloor: to.floor,
  };
}

function getDefaultPathType(from: RoutingNode, to: RoutingNode): PathType {
  if (from.floor !== to.floor) {
    return "main";
  }

  if (from.locationPointId || to.locationPointId) {
    return "branch";
  }

  return "main";
}

function getKindLabel(kind: RoutingNodeKind) {
  if (kind === "security-boundary") {
    return "Security boundary";
  }

  if (kind === "branch-entrance") {
    return "Branch entrance";
  }

  return kind[0].toUpperCase() + kind.slice(1);
}

export default function RouteEditorScreen() {
  const router = useRouter();
  const [selectedFloor, setSelectedFloor] = useState<FloorLevel>("upper");
  const [nodes, setNodes] = useState<RoutingNode[]>(
    MCGHEE_TYSON_ROUTING_GRAPH.nodes,
  );
  const [edges, setEdges] = useState<RoutingEdge[]>(
    MCGHEE_TYSON_ROUTING_GRAPH.edges,
  );
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string>();
  const [showMainPaths, setShowMainPaths] = useState(true);
  const [showBranchPaths, setShowBranchPaths] = useState(true);
  const [showPublicLandmarkLabels, setShowPublicLandmarkLabels] = useState(true);
  const [showBranchDestinationLabels, setShowBranchDestinationLabels] =
    useState(true);
  const [editorMessage, setEditorMessage] = useState("");

  const selectedNodes = selectedNodeIds
    .map((nodeId) => nodes.find((node) => node.id === nodeId))
    .filter((node): node is RoutingNode => Boolean(node));
  const selectedNode = selectedNodes[0];
  const selectedEdge = edges.find((edge) => edge.id === selectedEdgeId);
  const floorNodes = useMemo(
    () => getNodesByFloor(nodes, selectedFloor),
    [nodes, selectedFloor],
  );
  const floorEdges = useMemo(
    () => getEdgesByFloor(nodes, edges, selectedFloor),
    [nodes, edges, selectedFloor],
  );

  const handleCanvasPress = (x: number, y: number) => {
    const newNode: RoutingNode = {
      id: `junction-${Date.now()}`,
      name: `Draft Junction ${nodes.filter((node) => node.kind === "junction").length + 1}`,
      floor: selectedFloor,
      x,
      y,
      kind: "junction",
      visibleOnMap: true,
    };

    setNodes((current) => [...current, newNode]);
    setSelectedNodeIds([newNode.id]);
    setSelectedEdgeId(undefined);
    setEditorMessage("Draft junction added. Add edges only after verifying hallway walkability.");
  };

  const handleNodePress = (node: RoutingNode) => {
    setSelectedEdgeId(undefined);
    setEditorMessage("");
    setSelectedNodeIds((current) => {
      if (current.includes(node.id)) {
        return current.filter((nodeId) => nodeId !== node.id);
      }

      return [...current.slice(-1), node.id];
    });
  };

  const handleCreateEdge = () => {
    if (selectedNodes.length !== 2) {
      setEditorMessage("Select exactly two nodes before creating a connection.");
      return;
    }

    const [from, to] = selectedNodes;
    const transition = getTransition(from, to);

    if (from.floor !== to.floor && !transition) {
      setEditorMessage("Cross-floor edges must use an elevator, escalator, or stairs node.");
      return;
    }

    const distance = getVisualDistance(from, to);
    const pathType = getDefaultPathType(from, to);
    const edge: RoutingEdge = {
      id: `draft-edge-${Date.now()}`,
      from: from.id,
      to: to.id,
      distance,
      pathType,
      walkingSeconds: Math.max(10, Math.round(distance / 3)),
      bidirectional: true,
      accessible: transition?.type === "stairs" ? false : true,
      instruction: `Continue toward ${to.name}.`,
      transition,
      requiresVerification: true,
    };

    setEdges((current) => [...current, edge]);
    setSelectedEdgeId(edge.id);
    setSelectedNodeIds([]);
    setEditorMessage("Draft connection added. Verify it does not cross walls before saving to data.");
  };

  const handleDeleteNode = () => {
    if (!selectedNode || selectedNode.kind !== "junction" || selectedNode.locationPointId) {
      setEditorMessage("Only draft junctions can be deleted from the editor.");
      return;
    }

    setNodes((current) => current.filter((node) => node.id !== selectedNode.id));
    setEdges((current) =>
      current.filter(
        (edge) => edge.from !== selectedNode.id && edge.to !== selectedNode.id,
      ),
    );
    setSelectedNodeIds([]);
    setEditorMessage("Draft junction and connected edges deleted.");
  };

  const handleDeleteEdge = () => {
    if (!selectedEdge) {
      setEditorMessage("Select a connection before deleting.");
      return;
    }

    setEdges((current) => current.filter((edge) => edge.id !== selectedEdge.id));
    setSelectedEdgeId(undefined);
    setEditorMessage("Connection deleted from the current editor session.");
  };

  const handleUpdateNodeName = (name: string) => {
    if (!selectedNode) {
      return;
    }

    setNodes((current) =>
      current.map((node) =>
        node.id === selectedNode.id
          ? {
              ...node,
              name,
            }
          : node,
      ),
    );
  };

  const handleUpdateEdge = (updates: Partial<RoutingEdge>) => {
    if (!selectedEdge) {
      return;
    }

    setEdges((current) =>
      current.map((edge) =>
        edge.id === selectedEdge.id
          ? {
              ...edge,
              ...updates,
            }
          : edge,
      ),
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#111111" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>Routing Graph Editor</Text>
        <Text style={styles.subtitle}>
          Prototype routing data. Edits are local to this development session.
        </Text>

        <View style={styles.warningCard}>
          <Text style={styles.warningTitle}>Prototype routing data</Text>
          <Text style={styles.warningText}>
            Do not create hallway connections through walls. Every draft edge still requires manual verification.
          </Text>
        </View>

        <View style={styles.segmentedControl}>
          {(["upper", "lower"] as FloorLevel[]).map((floor) => {
            const isActive = selectedFloor === floor;

            return (
              <Pressable
                key={floor}
                style={[
                  styles.segmentButton,
                  isActive && styles.activeSegmentButton,
                ]}
                onPress={() => setSelectedFloor(floor)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    isActive && styles.activeSegmentText,
                  ]}
                >
                  {formatFloor(floor)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.boundsRow}>
          <Text style={styles.boundsText}>{floorNodes.length} nodes</Text>
          <Text style={styles.boundsText}>{floorEdges.length} edges</Text>
          <Text style={styles.boundsText}>tap map to add junction</Text>
        </View>

        <View style={styles.filterCard}>
          {[
            {
              label: "Main paths",
              value: showMainPaths,
              onToggle: () => setShowMainPaths((current) => !current),
            },
            {
              label: "Branch paths",
              value: showBranchPaths,
              onToggle: () => setShowBranchPaths((current) => !current),
            },
            {
              label: "Location labels",
              value: showPublicLandmarkLabels,
              onToggle: () =>
                setShowPublicLandmarkLabels((current) => !current),
            },
            {
              label: "Branch labels",
              value: showBranchDestinationLabels,
              onToggle: () =>
                setShowBranchDestinationLabels((current) => !current),
            },
          ].map((filter) => (
            <Pressable
              key={filter.label}
              style={styles.filterToggle}
              onPress={filter.onToggle}
            >
              <Ionicons
                name={filter.value ? "checkbox" : "square-outline"}
                size={21}
                color="#007aff"
              />
              <Text style={styles.filterToggleText}>{filter.label}</Text>
            </Pressable>
          ))}
        </View>

        <RoutingCanvas
          bounds={getBounds(selectedFloor)}
          nodes={floorNodes}
          edges={floorEdges}
          selectedNodeId={selectedNodeIds[0]}
          selectedEdgeId={selectedEdgeId}
          showInvisibleNodeLabels
          showMainPaths={showMainPaths}
          showBranchPaths={showBranchPaths}
          showPublicLandmarkLabels={showPublicLandmarkLabels}
          showBranchDestinationLabels={showBranchDestinationLabels}
          onCanvasPress={handleCanvasPress}
          onNodePress={handleNodePress}
          onEdgePress={(edge) => {
            setSelectedEdgeId(edge.id);
            setSelectedNodeIds([]);
            setEditorMessage("");
          }}
        />

        <View style={styles.legend}>
          {[
            ["landmark", "#007aff"],
            ["branch-entrance", "#5856d6"],
            ["junction", "#64748b"],
            ["elevator", "#34c759"],
            ["stairs", "#ff9500"],
            ["security-boundary", "#ff3b30"],
          ].map(([label, color]) => (
            <View key={label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: color }]} />
              <Text style={styles.legendText}>{label}</Text>
            </View>
          ))}
        </View>

        {editorMessage ? (
          <Text style={styles.editorMessage}>{editorMessage}</Text>
        ) : null}

        <View style={styles.actionRow}>
          <Pressable style={styles.actionButton} onPress={handleCreateEdge}>
            <Text style={styles.actionButtonText}>Create Connection</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={handleDeleteNode}>
            <Text style={styles.dangerButtonText}>Delete Junction</Text>
          </Pressable>
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.sectionTitle}>Selected Node</Text>
          {selectedNode ? (
            <>
              <TextInput
                style={styles.input}
                value={selectedNode.name}
                onChangeText={handleUpdateNodeName}
              />
              <Text style={styles.detailLine}>id: {selectedNode.id}</Text>
              <Text style={styles.detailLine}>kind: {getKindLabel(selectedNode.kind)}</Text>
              <Text style={styles.detailLine}>floor: {formatFloor(selectedNode.floor)}</Text>
              <Text style={styles.detailLine}>x: {selectedNode.x}</Text>
              <Text style={styles.detailLine}>y: {selectedNode.y}</Text>
            </>
          ) : (
            <Text style={styles.detailMuted}>Select a node to inspect or edit it.</Text>
          )}
        </View>

        <View style={styles.detailCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Selected Connection</Text>
            <Pressable onPress={handleDeleteEdge}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
          {selectedEdge ? (
            <>
              <Text style={styles.detailLine}>id: {selectedEdge.id}</Text>
              <Text style={styles.detailLine}>from: {selectedEdge.from}</Text>
              <Text style={styles.detailLine}>to: {selectedEdge.to}</Text>
              <Text style={styles.detailLine}>distance: {selectedEdge.distance}</Text>
              <Text style={styles.inputLabel}>Path type</Text>
              <View style={styles.pathTypeControl}>
                {(["main", "branch"] as PathType[]).map((pathType) => {
                  const isActive = selectedEdge.pathType === pathType;

                  return (
                    <Pressable
                      key={pathType}
                      style={[
                        styles.pathTypeButton,
                        isActive && styles.activePathTypeButton,
                      ]}
                      onPress={() => handleUpdateEdge({ pathType })}
                    >
                      <Text
                        style={[
                          styles.pathTypeButtonText,
                          isActive && styles.activePathTypeButtonText,
                        ]}
                      >
                        {pathType}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.inputLabel}>Walking seconds</Text>
              <TextInput
                keyboardType="number-pad"
                style={styles.input}
                value={String(selectedEdge.walkingSeconds)}
                onChangeText={(value) =>
                  handleUpdateEdge({
                    walkingSeconds: Number.parseInt(value, 10) || 0,
                  })
                }
              />
              <Pressable
                style={styles.toggleRow}
                onPress={() =>
                  handleUpdateEdge({ bidirectional: !selectedEdge.bidirectional })
                }
              >
                <Ionicons
                  name={selectedEdge.bidirectional ? "checkbox" : "square-outline"}
                  size={22}
                  color="#007aff"
                />
                <Text style={styles.toggleText}>Bidirectional</Text>
              </Pressable>
              <Pressable
                style={styles.toggleRow}
                onPress={() =>
                  handleUpdateEdge({ accessible: !selectedEdge.accessible })
                }
              >
                <Ionicons
                  name={selectedEdge.accessible ? "checkbox" : "square-outline"}
                  size={22}
                  color="#007aff"
                />
                <Text style={styles.toggleText}>Accessible</Text>
              </Pressable>
              <Text style={styles.inputLabel}>Instruction</Text>
              <TextInput
                multiline
                style={[styles.input, styles.multilineInput]}
                value={selectedEdge.instruction ?? ""}
                onChangeText={(instruction) => handleUpdateEdge({ instruction })}
              />
            </>
          ) : (
            <Text style={styles.detailMuted}>Select a connection line to edit it.</Text>
          )}
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.sectionTitle}>All Nodes</Text>
          {nodes.map((node) => (
            <Pressable
              key={node.id}
              style={styles.listRow}
              onPress={() => {
                setSelectedFloor(node.floor);
                setSelectedNodeIds([node.id]);
                setSelectedEdgeId(undefined);
              }}
            >
              <Text style={styles.listTitle}>{node.name}</Text>
              <Text style={styles.listMeta}>
                {formatFloor(node.floor)} - {getKindLabel(node.kind)} - x {node.x}, y {node.y}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.sectionTitle}>All Edges</Text>
          {edges.map((edge) => (
            <Pressable
              key={edge.id}
              style={styles.listRow}
              onPress={() => setSelectedEdgeId(edge.id)}
            >
              <Text style={styles.listTitle}>{edge.id}</Text>
              <Text style={styles.listMeta}>
                {edge.from} to {edge.to} - {edge.pathType} -{" "}
                {edge.walkingSeconds}s -{" "}
                {edge.accessible ? "accessible" : "not accessible"}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f7f8fb",
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  backButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 4,
    minHeight: 44,
  },
  backText: {
    color: "#111111",
    fontSize: 17,
    fontWeight: "700",
  },
  title: {
    color: "#111111",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
    marginTop: 12,
  },
  subtitle: {
    color: "#6b7280",
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 24,
    marginTop: 8,
  },
  warningCard: {
    backgroundColor: "#fff7ed",
    borderColor: "#fed7aa",
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 18,
    padding: 16,
  },
  warningTitle: {
    color: "#9a3412",
    fontSize: 15,
    fontWeight: "900",
  },
  warningText: {
    color: "#9a3412",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    marginTop: 4,
  },
  segmentedControl: {
    backgroundColor: "#e9edf3",
    borderRadius: 16,
    flexDirection: "row",
    gap: 4,
    marginTop: 24,
    padding: 4,
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: 13,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
  },
  activeSegmentButton: {
    backgroundColor: "#ffffff",
  },
  segmentText: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "800",
  },
  activeSegmentText: {
    color: "#111111",
  },
  boundsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 14,
    marginTop: 16,
  },
  boundsText: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "800",
  },
  filterCard: {
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
    padding: 12,
  },
  filterToggle: {
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    flexDirection: "row",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 10,
  },
  filterToggleText: {
    color: "#111111",
    fontSize: 13,
    fontWeight: "800",
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginTop: 14,
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  legendDot: {
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  legendText: {
    color: "#6b7280",
    fontSize: 12,
    fontWeight: "800",
  },
  editorMessage: {
    color: "#9a3412",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
    marginTop: 14,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  actionButton: {
    alignItems: "center",
    backgroundColor: "#007aff",
    borderRadius: 16,
    flex: 1,
    justifyContent: "center",
    minHeight: 52,
  },
  actionButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "800",
  },
  dangerButton: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#ff3b30",
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    justifyContent: "center",
    minHeight: 52,
  },
  dangerButtonText: {
    color: "#ff3b30",
    fontSize: 15,
    fontWeight: "800",
  },
  detailCard: {
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
    padding: 18,
  },
  sectionHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: "#111111",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 12,
  },
  inputLabel: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderColor: "#d8dee8",
    borderRadius: 14,
    borderWidth: 1,
    color: "#111111",
    fontSize: 15,
    fontWeight: "700",
    minHeight: 44,
    paddingHorizontal: 12,
  },
  multilineInput: {
    minHeight: 78,
    paddingTop: 10,
    textAlignVertical: "top",
  },
  detailLine: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 22,
  },
  pathTypeControl: {
    backgroundColor: "#e9edf3",
    borderRadius: 14,
    flexDirection: "row",
    gap: 4,
    padding: 4,
  },
  pathTypeButton: {
    alignItems: "center",
    borderRadius: 11,
    flex: 1,
    justifyContent: "center",
    minHeight: 38,
  },
  activePathTypeButton: {
    backgroundColor: "#ffffff",
  },
  pathTypeButtonText: {
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "900",
    textTransform: "capitalize",
  },
  activePathTypeButtonText: {
    color: "#111111",
  },
  detailMuted: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
  },
  toggleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    minHeight: 42,
  },
  toggleText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "800",
  },
  deleteText: {
    color: "#ff3b30",
    fontSize: 15,
    fontWeight: "800",
  },
  listRow: {
    borderBottomColor: "#eef2f7",
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  listTitle: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "800",
  },
  listMeta: {
    color: "#6b7280",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
    marginTop: 4,
  },
});
