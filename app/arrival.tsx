import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

import { MCGHEE_TYSON_AIRPORT } from "@/data/mcgheeTyson";
import { findLocationPointById } from "@/utils/routeBuilder";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function ArrivalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const destinationPointId = readParam(params.destinationPointId);
  const destination = destinationPointId
    ? findLocationPointById(MCGHEE_TYSON_AIRPORT, destinationPointId)
    : undefined;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark" size={48} color="#ffffff" />
        </View>
        <Text style={styles.title}>{"You've arrived"}</Text>
        <Text style={styles.destination}>
          {destination?.label ?? "Your destination"}
        </Text>

        <Pressable style={styles.primaryButton} onPress={() => router.replace("/")}>
          <Text style={styles.primaryButtonText}>Return Home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f7f8fb",
  },
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  successIcon: {
    alignItems: "center",
    backgroundColor: "#34c759",
    borderRadius: 42,
    height: 84,
    justifyContent: "center",
    marginBottom: 28,
    shadowColor: "#34c759",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    width: 84,
    elevation: 3,
  },
  title: {
    color: "#111111",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
    textAlign: "center",
  },
  destination: {
    color: "#6b7280",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 44,
    marginTop: 12,
    textAlign: "center",
  },
  primaryButton: {
    alignItems: "center",
    alignSelf: "stretch",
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
