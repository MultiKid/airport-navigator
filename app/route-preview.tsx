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

import { RouteProgress } from "@/components/RouteProgress";
import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { buildTemporaryRoute } from "@/utils/routeBuilder";

const BRAND_NAME = "GateGuide";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function RoutePreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const startPointId = readParam(params.startPointId);
  const destinationPointId = readParam(params.destinationPointId);

  const route =
    startPointId && destinationPointId
      ? buildTemporaryRoute(
          MCGHEE_TYSON_AIRPORT,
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

        <View style={styles.summaryCard}>
          <Text style={styles.eyebrow}>Route Preview</Text>
          <Text style={styles.title}>{route.start.label}</Text>
          <Ionicons name="arrow-down" size={24} color="#007aff" />
          <Text style={styles.destination}>{route.destination.label}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Route</Text>
          <RouteProgress points={route.points} currentIndex={0} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Landmarks</Text>
          {route.points.map((point, index) => (
            <View key={point.id} style={styles.listItem}>
              <Text style={styles.listNumber}>{index + 1}</Text>
              <Text style={styles.listText}>{point.label}</Text>
            </View>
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
    marginBottom: 26,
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
  summaryCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#eef1f6",
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
    marginBottom: 24,
    padding: 24,
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.07,
    shadowRadius: 18,
    elevation: 2,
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
