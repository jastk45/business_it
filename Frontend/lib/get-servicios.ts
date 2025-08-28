import { Servicio } from "@/lib/definitions/create-personas"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";

export async function getServicios(): Promise<Servicio[]> {
  try {
    console.log('Obteniendo servicios...'); 
    
    const url = `${API_BASE_URL}/services`;
    console.log('URL:', url); 
    
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      mode: 'cors',
      credentials: 'omit',
    });

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log('Datos recibidos:', data);
    
    // El backend devuelve directamente un array de ServiceDto
    if (Array.isArray(data)) {
      return data;
    }
    
    throw new Error('Formato de respuesta inesperado');
  } catch (error) {
    console.error('Error en getServicios:', error);
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw new Error('No se puede conectar al servidor. Verifica que el backend esté ejecutándose en http://localhost:5215');
    }
    throw error;
  }
}
