import { createContext, ReactNode, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { API_URL } from "../config/api";
import { uploadImageToSupabase } from "../lib/supabase";

export type ReportStatus = "enviado" | "aceptado" | "en_proceso" | "finalizado";

export type Report = {
  id: string;
  userId: string;
  userNombre: string;
  userEmail: string;
  categoria: string;
  descripcion: string;
  estado: ReportStatus;
  ubicacion: {
    calle: string;
    numero: string;
    colonia: string;
    codigoPostal: string;
    municipio: string;
    estado_direccion: string;
  };
  fotos: string[];
  fotos_completado?: string[];
  fechaCreacion: string;
};

type ReportsContextType = {
  reports: Report[];
  isLoading: boolean;
  fetchReports: () => Promise<void>;
  addReport: (report: any) => Promise<boolean>;
  updateReportStatus: (id: string, status: ReportStatus, fotosCompletado?: string[]) => Promise<boolean>;
};

export const ReportsContext = createContext<ReportsContextType>({
  reports: [],
  isLoading: false,
  fetchReports: async () => {},
  addReport: async () => false,
  updateReportStatus: async () => false,
});

export const ReportsProvider = ({ children }: { children: ReactNode }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const response = await fetch(`${API_URL}/reports`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const rawData = await response.json();
        // Evitar duplicados por ID (si hay usuarios duplicados en la BD)
        const data = Array.from(new Map(rawData.map((r: any) => [r.id, r])).values());
        
        const formattedReports: Report[] = data.map((r: any) => ({
          id: String(r.id),
          userId: r.userId,
          userNombre: r.userNombre,
          userEmail: r.userEmail,
          categoria: r.categoria,
          descripcion: r.descripcion,
          estado: r.estado as ReportStatus,
          ubicacion: {
            calle: r.calle,
            numero: r.numero,
            colonia: r.colonia,
            codigoPostal: r.codigoPostal,
            municipio: r.municipio,
            estado_direccion: r.estado_direccion,
          },
          fotos: r.fotos || [],
          fotos_completado: r.fotos_completado || [],
          fechaCreacion: r.fechaCreacion,
        }));
        setReports(formattedReports);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addReport = async (reportData: any) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return false;

      // Subir fotos a Supabase primero
      let uploadedFotos: string[] = [];
      if (reportData.fotos && reportData.fotos.length > 0) {
        const uploadPromises = reportData.fotos.map((uri: string) => uploadImageToSupabase(uri));
        const results = await Promise.all(uploadPromises);
        uploadedFotos = results.filter((url) => url !== null) as string[];
        
        if (uploadedFotos.length !== reportData.fotos.length) {
          Alert.alert("Error de subida", "Algunas fotos no se pudieron subir a Supabase. Revisa tu conexión a internet o los permisos de almacenamiento.");
          return false; 
        }
      }
      
      const payload = {
        ...reportData,
        fotos: uploadedFotos,
      };

      const response = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await fetchReports();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error adding report:", error);
      return false;
    }
  };

  const updateReportStatus = async (id: string, status: ReportStatus, fotosCompletado?: string[]) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return false;

      // Subir fotos de completado a Supabase si existen
      let uploadedFotosCompletado: string[] = [];
      if (fotosCompletado && fotosCompletado.length > 0) {
        const uploadPromises = fotosCompletado.map((uri: string) => uploadImageToSupabase(uri));
        const results = await Promise.all(uploadPromises);
        uploadedFotosCompletado = results.filter((url) => url !== null) as string[];

        if (uploadedFotosCompletado.length !== fotosCompletado.length) {
          Alert.alert("Error de subida", "No se pudo subir la foto de evidencia a Supabase. Revisa tu conexión o los permisos.");
          return false; // Evitamos actualizar a finalizado si la evidencia falló
        }
      }

      const payload = {
        estado: status,
        ...(uploadedFotosCompletado.length > 0 ? { fotosCompletado: uploadedFotosCompletado } : {}),
      };

      const response = await fetch(`${API_URL}/reports/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await fetchReports();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error updating report:", error);
      return false;
    }
  };

  return (
    <ReportsContext.Provider value={{ reports, isLoading, fetchReports, addReport, updateReportStatus }}>
      {children}
    </ReportsContext.Provider>
  );
};
