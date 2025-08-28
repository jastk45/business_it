import { Cliente } from "@/lib/definitions/create-personas"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";

export async function getClientes(): Promise<Cliente[]> {
  try {
    console.log('Obteniendo clientes...'); 
    
    const url = `${API_BASE_URL}/clients`;
    console.log('URL:', url); 
    
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Datos recibidos:', data);
    
    // El backend devuelve directamente un array de ClientDto
    if (Array.isArray(data)) {
      return data;
    }
    
    throw new Error('Formato de respuesta inesperado');
  } catch (error) {
    console.error('Error en getClientes:', error);
    throw error;
  }
}
