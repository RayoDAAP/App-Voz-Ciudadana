import { AuthContext } from "@/src/context/AuthContext";
import { useRouter } from "expo-router";
import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UserHome() {
  const router = useRouter();
  const { logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inicio</Text>
        <Pressable onPress={handleLogout}>
          <Text style={styles.logout}>Cerrar sesión</Text>
        </Pressable>
      </View>
      <Pressable
        style={styles.card}
        onPress={() => router.push("/user/reports")}
      >
        <Text style={styles.cardTitle}>📄 Ver reportes</Text>
        <Text style={styles.cardDescription}>
          Consulta el estado de tus reportes
        </Text>
      </Pressable>
      <Pressable
        style={styles.card}
        onPress={() => router.push("/user/add-report")}
      >
        <Text style={styles.cardTitle}>➕ Agregar reporte</Text>
        <Text style={styles.cardDescription}>
          Crea un nuevo reporte fácilmente
        </Text>
      </Pressable>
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
    fontSize: 28,
    fontWeight: "600",
  },
  logout: {
    color: "#FF3B30",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    color: "#6B6B6B",
  },
});
