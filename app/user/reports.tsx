import { AuthContext } from "@/src/context/AuthContext";
import { useRouter, useFocusEffect } from "expo-router";
import { useContext, useCallback } from "react";
import { FlatList, Pressable, StyleSheet, Text, ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ReportsContext } from "../../src/context/ReportsContext";

export default function UserReports() {
  const { reports, fetchReports, isLoading } = useContext(ReportsContext);
  const { user } = useContext(AuthContext);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      fetchReports();
    }, [])
  );

  const userReports = reports.filter((report) => report.userId === user?.id);

  const renderStatus = (estado: string) => {
    switch (estado) {
      case "enviado":
        return "🟡 Enviado";
      case "aceptado":
        return "🔵 Aceptado";
      case "en_proceso":
        return "🟠 En proceso";
      case "finalizado":
        return "🟢 Finalizado";
      default:
        return estado;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mis Reportes</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color="#000" style={{ marginTop: 50 }} />
      ) : userReports.length === 0 ? (
        <Text style={styles.empty}>No tienes reportes aún.</Text>
      ) : (
        <FlatList
          data={userReports}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/user/reports-details",
                  params: { id: item.id },
                })
              }
            >
              <Text style={styles.cardTitle}>{item.categoria}</Text>
              <Text style={styles.cardDescription}>{item.descripcion}</Text>

              <Text style={styles.status}>{renderStatus(item.estado)}</Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 20,
  },
  empty: {
    fontSize: 16,
    color: "#6B6B6B",
  },
  card: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    marginBottom: 10,
    color: "#4A4A4A",
  },
  status: {
    fontWeight: "600",
  },
  detailsButton: {
    backgroundColor: "#000",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
});
