import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { RoutingCanvas } from "@/components/RoutingCanvas";
import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { MCGHEE_TYSON_ROUTING_GRAPH } from "@/data/mcgheeTysonRouting";
import type { FloorLevel } from "@/types/landmark";
import { calculateRoute, getRouteFloorSummaries } from "@/utils/routing";

const BRAND_NAME = "GateGuide";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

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

export default function RoutePreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const startPointId = readParam(params.startPointId);
  const destinationPointId = readParam(params.destinationPointId);

  const route =
    startPointId && destinationPointId
      ? calculateRoute(
          MCGHEE_TYSON_AIRPORT,
          MCGHEE_TYSON_ROUTING_GRAPH,
          startPointId,
          destinationPointId,
        )
      : null;

  const handleStartWalking = () => {
    if (!startPointId || !destinationPointId) {
      return;
    }

    router.push({
      pathname: "/navigation",
      params: {
        startPointId,
        destinationPointId,
      },
    });
  };

  if (!route) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color="#111111" />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <View style={styles.emptyState}>
            <Text style={styles.title}>Route unavailable</Text>
            <Text style={styles.subtitle}>
              Return home and choose a valid starting point and destination.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const floorSummaries = getRouteFloorSummaries(route);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#111111" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Ionicons name="airplane" size={28} color="#007aff" />
          </View>
          <Text style={styles.brand}>{BRAND_NAME}</Text>
        </View>

        <View style={styles.warningCard}>
          <Text style={styles.warningTitle}>Prototype routing data</Text>
          <Text style={styles.warningText}>
            Connections are draft hallway data and require manual verification.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.eyebrow}>Route Preview</Text>
          <Text style={styles.title}>{route.startNode.name}</Text>
          <Ionicons name="arrow-down" size={24} color="#007aff" />
          <Text style={styles.destination}>{route.destinationNode.name}</Text>
          <Text style={styles.routeMeta}>Prototype route preview</Text>
        </View>

        {floorSummaries.map((summary) => (
          <View key={summary.floor} style={styles.section}>
            <Text style={styles.sectionTitle}>{formatFloor(summary.floor)}</Text>
            <RoutingCanvas
              bounds={getBounds(summary.floor)}
              nodes={summary.nodes}
              routeSegments={summary.segments}
              showBranchDestinationLabels={false}
            />
          </View>
        ))}

        {route.floorTransitions.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Floor Transitions</Text>
            {route.floorTransitions.map((transition) => (
              <Text key={transition.edgeId} style={styles.instructionText}>
                {transition.type}: {formatFloor(transition.fromFloor)} to{" "}
                {formatFloor(transition.toFloor)}
              </Text>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route Checkpoints</Text>
          {route.checkpoints.map((checkpoint, index) => (
            <View key={checkpoint.id} style={styles.listItem}>
              <Text style={styles.listNumber}>{index + 1}</Text>
              <Text style={styles.listText}>{checkpoint.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {route.instructions.map((instruction, index) => (
            <Text key={`${instruction}-${index}`} style={styles.instructionText}>
              {index + 1}. {instruction}
            </Text>
          ))}
        </View>

        <Pressable style={styles.primaryButton} onPress={handleStartWalking}>
          <Text style={styles.primaryButtonText}>Start Walking</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f7f8fb",
  },
  container: {
    flex: 1,
    padding: 24,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 36,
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
  brandRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
    marginTop: 12,
  },
  logo: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 20,
    borderWidth: 1,
    height: 56,
    justifyContent: "center",
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    width: 56,
    elevation: 2,
  },
  brand: {
    color: "#111111",
    fontSize: 28,
    fontWeight: "800",
  },
  warningCard: {
    backgroundColor: "#fff7ed",
    borderColor: "#fed7aa",
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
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
  summaryCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
    marginBottom: 24,
    padding: 24,
  },
  eyebrow: {
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  title: {
    color: "#111111",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  destination: {
    color: "#007aff",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  routeMeta: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "800",
  },
  subtitle: {
    color: "#6b7280",
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 24,
    marginTop: 10,
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  section: {
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 20,
    padding: 20,
  },
  sectionTitle: {
    color: "#111111",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 18,
  },
  listItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 38,
  },
  listNumber: {
    color: "#007aff",
    fontSize: 15,
    fontWeight: "800",
    width: 24,
  },
  listText: {
    color: "#111111",
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
  },
  instructionText: {
    color: "#374151",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 23,
    marginBottom: 8,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#007aff",
    borderRadius: 18,
    justifyContent: "center",
    minHeight: 60,
    shadowColor: "#007aff",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 3,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
  },
});
