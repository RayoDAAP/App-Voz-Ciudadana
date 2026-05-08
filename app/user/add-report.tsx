import { AuthContext } from "@/src/context/AuthContext";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ReportsContext } from "../../src/context/ReportsContext";

export default function AddReport() {
  const router = useRouter();
  const { addReport } = useContext(ReportsContext);
  const { user } = useContext(AuthContext);

  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [calle, setCalle] = useState("");
  const [numero, setNumero] = useState("");
  const [colonia, setColonia] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [estadoDireccion, setEstadoDireccion] = useState("");
  const [coloniasPosibles, setColoniasPosibles] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [isLoadingCopomex, setIsLoadingCopomex] = useState(false);

  const categorias = ["Baches", "Alumbrado", "Basura", "Vandalismo", "Drenaje"];

  const isDisabled =
    !categoria ||
    !descripcion ||
    !calle ||
    !numero ||
    !colonia ||
    !codigoPostal ||
    !municipio ||
    !estadoDireccion;

  const handleSave = async () => {
    if (!user) return;

    const newReport = {
      id: Date.now().toString(),
      userNombre: user.nombre,
      userEmail: user.email,
      categoria,
      descripcion,
      fotos: images,
      estado: "enviado" as const,
      ubicacion: {
        calle,
        numero,
        colonia,
        codigoPostal,
        municipio,
        estado_direccion: estadoDireccion,
      },
      fechaCreacion: new Date().toISOString(),
      userId: user.id,
    };

    const success = await addReport(newReport);

    if (success) {
      Alert.alert("Reporte enviado", "Tu reporte fue agregado correctamente.", [
        {
          text: "OK",
          onPress: () => router.replace("/user"),
        },
      ]);
    } else {
      Alert.alert("Error", "Hubo un problema al enviar tu reporte. Asegúrate de tener conexión a internet o de que el servidor esté activo.");
    }
  };

  const fetchCopomex = async (cp: string) => {
    setCodigoPostal(cp);
    if (cp.length === 5) {
      setIsLoadingCopomex(true);
      try {
        // TOKEN requerido de COPOMEX, agregar en .env
        const token = process.env.EXPO_PUBLIC_COPOMEX_TOKEN || "pruebas"; 
        const res = await fetch(`https://api.copomex.com/query/info_cp/${cp}?token=${token}`);
        const data = await res.json();
        
        if (Array.isArray(data) && data.length > 0 && !data[0].error) {
          const asentamientos = data.map((item: any) => item.response.asentamiento);
          setColoniasPosibles(asentamientos);
          setColonia(asentamientos[0]);
          setMunicipio(data[0].response.municipio);
          setEstadoDireccion(data[0].response.estado);
        } else {
          Alert.alert("Aviso", "No se encontró información para este Código Postal.");
        }
      } catch (error) {
        console.error("Error fetching COPOMEX", error);
        Alert.alert("Error", "Ocurrió un error al consultar el Código Postal.");
      } finally {
        setIsLoadingCopomex(false);
      }
    } else {
      setColoniasPosibles([]);
      setMunicipio("");
      setEstadoDireccion("");
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permiso requerido", "Debes permitir acceso a la galería.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages((prev) => [...prev, result.assets[0].uri]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>Nuevo Reporte</Text>

            <Text style={styles.section}>Categoría</Text>

            <View
              style={{
                backgroundColor: "#FFF",
                borderRadius: 10,
                marginBottom: 12,
              }}
            >
              <Picker
                selectedValue={categoria}
                onValueChange={(itemValue) => setCategoria(itemValue)}
              >
                <Picker.Item label="Selecciona una categoría" value="" />
                {categorias.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descripción"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
            />

            <Text style={styles.section}>Ubicación</Text>

            <TextInput
              style={styles.input}
              placeholder="Calle"
              value={calle}
              onChangeText={setCalle}
            />

            <TextInput
              style={styles.input}
              placeholder="Número"
              value={numero}
              onChangeText={setNumero}
            />

            <TextInput
              style={styles.input}
              placeholder="Código Postal (5 dígitos)"
              value={codigoPostal}
              onChangeText={fetchCopomex}
              keyboardType="numeric"
              maxLength={5}
            />

            {coloniasPosibles.length > 1 ? (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={colonia}
                  onValueChange={(itemValue) => setColonia(itemValue)}
                >
                  {coloniasPosibles.map((col) => (
                    <Picker.Item key={col} label={col} value={col} />
                  ))}
                </Picker>
              </View>
            ) : (
              <TextInput
                style={styles.input}
                placeholder="Colonia"
                value={colonia}
                onChangeText={setColonia}
              />
            )}

            <TextInput
              style={[styles.input, { backgroundColor: "#EAEAEA" }]}
              placeholder="Municipio / Ciudad"
              value={municipio}
              editable={false}
            />

            <TextInput
              style={[styles.input, { backgroundColor: "#EAEAEA" }]}
              placeholder="Estado"
              value={estadoDireccion}
              editable={false}
            />

            <Pressable style={styles.secondaryButton} onPress={pickImage}>
              <Text style={styles.secondaryButtonText}>Agregar Imagen</Text>
            </Pressable>

            <View style={styles.imageContainer}>
              {images.map((uri, index) => (
                <Image
                  key={index}
                  source={{ uri }}
                  style={styles.imagePreview}
                />
              ))}
            </View>

            <Pressable
              style={[styles.button, isDisabled && styles.buttonDisabled]}
              disabled={isDisabled}
              onPress={handleSave}
            >
              <Text style={styles.buttonText}>Guardar Reporte</Text>
            </Pressable>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  scroll: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 20,
  },
  section: {
    marginTop: 20,
    marginBottom: 10,
    fontWeight: "600",
    fontSize: 16,
  },
  pickerContainer: {
    backgroundColor: "#FFF",
    borderRadius: 10,
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  secondaryButton: {
    backgroundColor: "#4A90E2",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  secondaryButtonText: {
    color: "#FFF",
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 16,
  },
  imageContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 8,
    marginTop: 8,
  },
});
