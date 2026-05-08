import { AuthContext } from "@/src/context/AuthContext";
import { ReportsContext } from "@/src/context/ReportsContext";
import { useRouter, useFocusEffect } from "expo-router";
import { useContext, useState, useCallback } from "react";
import { FlatList, Pressable, StyleSheet, Text, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";

const categorias = ["Todas", "Baches", "Alumbrado", "Basura", "Vandalismo", "Drenaje"];
export default function AdminHome() {
  const { logout } = useContext(AuthContext);
  const { reports, fetchReports, isLoading } = useContext(ReportsContext);
  const router = useRouter();
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");

  useFocusEffect(
    useCallback(() => {
      fetchReports();
    }, [])
  );

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  const filteredReports = filtroCategoria === "Todas"
    ? reports
    : reports.filter((report) => report.categoria === filtroCategoria);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Panel de Administrador</Text>
        <Pressable onPress={handleLogout}>
          <Text style={styles.logout}>Cerrar sesión</Text>
        </Pressable>
      </View>

      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filtrar por categoría:</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={filtroCategoria}
            onValueChange={(itemValue) => setFiltroCategoria(itemValue)}
            style={styles.picker}
          >
            {categorias.map((cat) => (
              <Picker.Item key={cat} label={cat} value={cat} />
            ))}
          </Picker>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      ) : filteredReports.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay reportes registrados.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.userText}>
                Enviado por: {item.userNombre}
              </Text>
              <Text style={styles.emailText}>
                Correo: {item.userEmail || "No disponible"}
              </Text>

              <Text style={styles.cardTitle}>{item.categoria}</Text>
              <Text style={styles.cardStatus}>Estado: {item.estado}</Text>

              <Pressable
                style={({ pressed }) => [
                  styles.detailsButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() =>
                  router.push(`/admin/report-details?id=${item.id}`)
                }
              >
                <Text style={styles.detailsText}>Ver más detalles</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F2F2F7",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    flexShrink: 1,
    marginRight: 10,
  },
  logout: {
    color: "#FF3B30",
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#6B6B6B",
  },
  card: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  cardStatus: {
    fontSize: 14,
    color: "#6B6B6B",
    marginBottom: 8,
  },
  userText: {
    fontSize: 13,
    color: "#8E8E93",
    marginTop: 8,
  },
  emailText: {
    fontSize: 13,
    color: "#8E8E93",
    marginBottom: 8,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  pickerWrapper: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 50,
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
  detailsText: {
    color: "#FFF",
    fontWeight: "600",
  },
});
