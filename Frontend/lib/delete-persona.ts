const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";

export async function deleteCliente(id: number): Promise<void> {
  try {
    console.log('Eliminando cliente con ID:', id); 

    const url = `${API_BASE_URL}/clients/${id}`;
    console.log('URL:', url);
    
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log('Response status:', response.status); 

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Cliente no encontrado');
      }
      
      const errorText = await response.text();
      console.log('Error response:', errorText);
      
      let errorMessage = "Error al eliminar el cliente";
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.title || errorData.message || errorMessage;
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
      }
      
      throw new Error(errorMessage);
    }

    // El backend devuelve NoContent (204) en caso de éxito
    console.log('Cliente eliminado exitosamente');
  } catch (error) {
    console.error('Error en deleteCliente:', error);
    throw error;
  }
}
