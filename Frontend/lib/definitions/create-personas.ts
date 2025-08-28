// Definición para Clientes
export interface Cliente {
    id ?: number;
    clientName: string;
    email: string;
}

// Definición para Servicios  
export interface Servicio {
    id ?: number;
    serviceName: string;
    description: string;
}

// Tipos para formularios
export type CreateClienteRequest = Omit<Cliente, 'id'>;
export type CreateServiceRequest = Omit<Servicio, 'id'>;