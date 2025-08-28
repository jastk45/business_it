import type { Cliente, CreateClienteRequest } from './definitions/create-personas';

export async function updateCliente(id: number, clienteData: CreateClienteRequest): Promise<Cliente> {
  try {
    console.log('📝 Actualizando cliente con ID:', id, 'con datos:', clienteData);
    
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5215/api";
    const url = `${API_BASE_URL}/clients/${id}`;
    
    console.log('🔗 URL de actualización:', url);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(clienteData),
    });

    console.log('📡 Respuesta de la API:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error de la API:', errorText);
      
      if (response.status === 404) {
        throw new Error('Cliente no encontrado');
      }
      
      if (response.status === 409) {
        throw new Error('Ya existe un cliente con ese email');
      }
      
      throw new Error(`Error en la API: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Respuesta completa de la API:', result);

    console.log('✅ Cliente actualizado exitosamente:', result);
    return result;
  } catch (error) {
    console.error('❌ Error al actualizar cliente:', error);
    throw error instanceof Error ? error : new Error('Error desconocido al actualizar cliente');
  }
}
