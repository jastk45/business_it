const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";

export async function deleteServicio(id: number): Promise<void> {
  try {
    console.log('Eliminando servicio con ID:', id); 

    const url = `${API_BASE_URL}/services/${id}`;
    console.log('URL:', url);
    
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      mode: 'cors',
      credentials: 'omit',
    });

    console.log('Response status:', response.status); 

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Servicio no encontrado');
      }
      
      const errorText = await response.text();
      console.log('Error response:', errorText);
      
      let errorMessage = "Error al eliminar el servicio";
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.title || errorData.message || errorMessage;
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
      }
      
      throw new Error(errorMessage);
    }

    // El backend devuelve NoContent (204) en caso de éxito
    console.log('Servicio eliminado exitosamente');
  } catch (error) {
    console.error('Error en deleteServicio:', error);
    throw error;
  }
}
