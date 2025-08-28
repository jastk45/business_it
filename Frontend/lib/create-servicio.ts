import { Servicio, CreateServiceRequest } from "@/lib/definitions/create-personas"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";

export async function createServicio(formData: CreateServiceRequest): Promise<Servicio> {
  try {
    console.log('Enviando datos del servicio:', formData);
    
    if (!formData.serviceName || !formData.description) {
      throw new Error('Faltan campos requeridos en el servicio');
    }
    
    const url = `${API_BASE_URL}/services`;
    console.log('URL:', url);
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      mode: 'cors',
      credentials: 'omit',
      body: JSON.stringify(formData),
    });

    console.log('Response status:', response.status); 
    
    const responseText = await response.text();
    console.log('Response text:', responseText); 

    if (!response.ok) {
      let errorMessage = "Error al crear el servicio";
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.title || errorData.message || errorMessage;
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}. Response: ${responseText}`;
      }
      throw new Error(errorMessage);
    }

    const result = JSON.parse(responseText);
    console.log('Respuesta completa:', result); 
    
    return result;
  } catch (error) {
    console.error('Error en createServicio:', error);
    throw error;
  }
}
