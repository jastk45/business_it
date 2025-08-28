import { Cliente, CreateClienteRequest } from "@/lib/definitions/create-personas"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";

export async function createCliente(formData: CreateClienteRequest): Promise<Cliente> {
  try {
    console.log('Enviando datos:', formData);
    
    if (!formData.clientName || !formData.email) {
      throw new Error('Faltan campos requeridos en el cliente');
    }
    
    const url = `${API_BASE_URL}/clients`;
    console.log('URL:', url);
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    console.log('Response status:', response.status); 
    
    const responseText = await response.text();
    console.log('Response text:', responseText); 

    if (!response.ok) {
      let errorMessage = "Error al crear el cliente";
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
    console.error('Error en createCliente:', error);
    throw error;
  }
}