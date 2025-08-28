import type { Servicio, CreateServiceRequest } from './definitions/create-personas';

export async function updateServicio(id: number, servicioData: CreateServiceRequest): Promise<Servicio> {
  try {
    console.log('📝 Actualizando servicio con ID:', id, 'con datos:', servicioData);
    
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";
    const url = `${API_BASE_URL}/services/${id}`;
    
    console.log('🔗 URL de actualización:', url);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      body: JSON.stringify(servicioData),
    });

    console.log('📡 Respuesta de la API:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error de la API:', errorText);
      
      if (response.status === 404) {
        throw new Error('Servicio no encontrado');
      }
      
      if (response.status === 409) {
        throw new Error('Ya existe un servicio con ese nombre');
      }
      
      throw new Error(`Error en la API: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Respuesta completa de la API:', result);

    console.log('✅ Servicio actualizado exitosamente:', result);
    return result;
  } catch (error) {
    console.error('❌ Error al actualizar servicio:', error);
    throw error instanceof Error ? error : new Error('Error desconocido al actualizar servicio');
  }
}
