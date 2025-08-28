"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { PencilIcon, TrashIcon, PlusIcon, SearchIcon, SettingsIcon } from "lucide-react"
import Link from "next/link"

// Importa las interfaces y funciones de API desde el archivo centralizado
import { type Cliente, type CreateClienteRequest, getClientes } from "@/lib/api-personas"
// Importa el componente de formulario
import { ClienteForm } from "@/components/ui/dashboard/cliente-form"

/**
 * `ClienteAdminPage` es el componente principal de la página de administración.
 * Actúa como la "capa de presentación", manejando la UI y los datos localmente.
 */
export default function ClienteAdminPage() {
  // Estados para manejar los clientes y la UI
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Estados para manejar funcionalidades no disponibles en la API
  const [apiLimitations, setApiLimitations] = useState({
    updateNotAvailable: false,
    deleteNotAvailable: false
  })

  // Función para cargar los clientes existentes usando la función de la biblioteca
  const loadClientes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getClientes()
      setClientes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar los clientes")
    } finally {
      setLoading(false)
    }
  }, [])

  // Cargar clientes al montar el componente
  useEffect(() => {
    loadClientes()
  }, [loadClientes])

  // Filtrar clientes basado en el término de búsqueda
  const filteredClientes = clientes.filter(cliente =>
    cliente.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Función para manejar la búsqueda
  const handleSearch = (term: string) => {
    setSearchTerm(term)
  }

  // Función para agregar un nuevo cliente
  const addCliente = async (clienteData: CreateClienteRequest) => {
    console.log('🔄 addCliente llamado con:', clienteData)
    setLoading(true)
    setError(null)
    try {
      // Importar la función createCliente
      const { createCliente } = await import('@/lib/create-persona')
      const nuevoCliente = await createCliente(clienteData)
      
      // Actualizar la lista local con el nuevo cliente
      setClientes(prev => [...prev, nuevoCliente])
      console.log('✅ Cliente creado exitosamente:', nuevoCliente)
      return nuevoCliente
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al crear el cliente"
      setError(errorMessage)
      console.error('❌ Error al crear cliente:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Función para actualizar un cliente
  const updateCliente = async (cliente: Cliente) => {
    console.log("🔄 updateCliente llamado con:", cliente)
    setLoading(true)
    setError(null)
    try {
      // Importar la función updateCliente
      const { updateCliente: updateClienteApi } = await import('@/lib/update-persona')
      
      // Llamar a la API con el ID y los datos del cliente
      const clienteActualizado = await updateClienteApi(cliente.id!, {
        clientName: cliente.clientName,
        email: cliente.email
      })
      
      // Actualizar la lista local con el cliente actualizado
      setClientes(prev => prev.map(c => c.id === cliente.id ? clienteActualizado : c))
      console.log('✅ Cliente actualizado exitosamente:', clienteActualizado)
      return clienteActualizado
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al actualizar el cliente"
      
      // Detectar si la API no tiene implementado el endpoint PUT
      if (errorMessage.includes('no está disponible') || errorMessage.includes('no está implementado')) {
        setApiLimitations(prev => ({ ...prev, updateNotAvailable: true }))
      }
      
      setError(errorMessage)
      console.error('❌ Error al actualizar cliente:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Función para eliminar un cliente
  const deleteClienteLocal = async (id: number) => {
    setLoading(true)
    setError(null)
    try {
      // Importar la función deleteCliente
      const { deleteCliente } = await import('@/lib/delete-persona')
      await deleteCliente(id)
      
      console.log('✅ Cliente eliminado exitosamente con ID:', id)
      // Actualizar la lista local después de la eliminación exitosa
      setClientes(prev => prev.filter(c => c.id !== id))
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al eliminar el cliente"
      
      // Detectar si la API no tiene implementado el endpoint DELETE
      if (errorMessage.includes('no está disponible') || errorMessage.includes('no está implementado')) {
        setApiLimitations(prev => ({ ...prev, deleteNotAvailable: true }))
      }
      
      setError(errorMessage)
      console.error('❌ Error al eliminar cliente:', err)
      throw err // Re-lanzar para que el componente maneje el error
    } finally {
      setLoading(false)
    }
  }

  // Función para limpiar errores
  const clearError = () => {
    setError(null)
  }

  // Estados UI-específicos, no relacionados con la lógica de negocio de datos
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null) // Cliente actualmente en edición
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [clienteToDelete, setClienteToDelete] = useState<Cliente | null>(null) // Cliente a eliminar

  /**
   * Abre el diálogo del formulario para agregar un nuevo cliente.
   * Reinicia `editingCliente` a null.
   */
  const handleAddCliente = () => {
    setEditingCliente(null)
    setIsFormOpen(true)
  }

  /**
   * Abre el diálogo del formulario para editar un cliente existente.
   * Establece el cliente a editar.
   */
  const handleEditCliente = (cliente: Cliente) => {
    setEditingCliente(cliente)
    setIsFormOpen(true)
  }

  /**
   * Prepara la eliminación de un cliente y abre el diálogo de confirmación.
   */
  const handleDeleteCliente = (cliente: Cliente) => {
    setClienteToDelete(cliente)
    setIsDeleteDialogOpen(true)
  }

  /**
   * Confirma y ejecuta la eliminación de un cliente llamando al servicio.
   */
  const confirmDelete = async () => {
    if (clienteToDelete) {
      try {
        await deleteClienteLocal(clienteToDelete.id!) // Usar la función local que llama a la biblioteca
        setClienteToDelete(null)
        setIsDeleteDialogOpen(false)
      } catch (error) {
        console.error('Error al eliminar cliente:', error)
        // El error ya se maneja en la función, aquí solo cerramos el diálogo
        setClienteToDelete(null)
        setIsDeleteDialogOpen(false)
      }
    }
  }

  /**
   * Maneja el guardado de un cliente (nuevo o editado).
   * Delega la operación al servicio (`addCliente` o `updateCliente`).
   */
  const handleSaveCliente = async (cliente: Cliente | CreateClienteRequest) => {
    try {
      if (editingCliente) {
        // Si hay un cliente en edición, se actualiza
        await updateCliente(cliente as Cliente) // Delega la actualización al servicio
      } else {
        // Si no hay cliente en edición, se agrega uno nuevo
        await addCliente(cliente as CreateClienteRequest) // Delega la adición al servicio
      }
      // Solo cerrar el formulario si la operación fue exitosa
      setIsFormOpen(false)
      setEditingCliente(null) // Limpia el estado de edición
    } catch (error) {
      console.error('Error al guardar cliente:', error)
      // El error ya se maneja en las funciones, aquí el formulario permanece abierto
      // para que el usuario pueda ver el error y corregir los datos si es necesario
    }
  }

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      {/* Header con navegación */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold">Administración de Clientes</h1>
        <Link href="/servicios">
          <Button variant="outline" className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            Administrar Servicios
          </Button>
        </Link>
      </div>

      {/* Mostrar error si existe */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex justify-between items-center">
          <span>{error}</span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearError}
            className="text-red-700 hover:text-red-900"
          >
            ✕
          </Button>
        </div>
      )}

      {/* Mostrar advertencias sobre limitaciones de la API */}
      {(apiLimitations.updateNotAvailable || apiLimitations.deleteNotAvailable) && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded mb-4">
          <div className="font-semibold mb-2">⚠️ Funcionalidades Limitadas</div>
          <div className="text-sm space-y-1">
            {apiLimitations.updateNotAvailable && (
              <div>• La función de <strong>actualizar clientes</strong> no está disponible en la API</div>
            )}
            {apiLimitations.deleteNotAvailable && (
              <div>• La función de <strong>eliminar clientes</strong> no está disponible en la API</div>
            )}
            <div className="mt-2 text-xs opacity-75">
              Solo están disponibles las funciones de crear y consultar clientes.
            </div>
          </div>
        </div>
      )}

      {/* Sección de búsqueda y botón de agregar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)} // Delega la búsqueda al servicio
            className="pl-9 pr-4 py-2 w-full"
            aria-label="Buscar clientes"
            disabled={loading}
          />
        </div>
        <Button 
          onClick={handleAddCliente} 
          className="flex items-center gap-2"
          disabled={loading}
        >
          <PlusIcon className="h-4 w-4" />
          Agregar Cliente
        </Button>
      </div>

      {/* Indicador de carga - Posicionado de forma fija para evitar desplazamiento */}
      {loading && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span className="text-sm font-medium">Procesando...</span>
        </div>
      )}

      {/* Tabla de Clientes */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nombre del Cliente</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="w-[120px] text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && clientes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  <div className="flex justify-center items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                    <span>Cargando clientes...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredClientes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No se encontraron clientes.
                </TableCell>
              </TableRow>
            ) : (
              filteredClientes.map((cliente: Cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell className="font-medium">{cliente.id}</TableCell>
                  <TableCell>{cliente.clientName}</TableCell>
                  <TableCell>{cliente.email}</TableCell>
                  <TableCell className="flex justify-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditCliente(cliente)}
                      aria-label={`Editar ${cliente.clientName}`}
                      disabled={apiLimitations.updateNotAvailable || loading}
                      title={apiLimitations.updateNotAvailable ? "Funcionalidad no disponible en la API" : `Editar ${cliente.clientName}`}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDeleteCliente(cliente)}
                      aria-label={`Eliminar ${cliente.clientName}`}
                      disabled={apiLimitations.deleteNotAvailable || loading}
                      title={apiLimitations.deleteNotAvailable ? "Funcionalidad no disponible en la API" : `Eliminar ${cliente.clientName}`}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Diálogo del Formulario de Cliente (Agregar/Editar) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingCliente ? "Editar Cliente" : "Agregar Nuevo Cliente"}</DialogTitle>
          </DialogHeader>
          <ClienteForm
            initialData={editingCliente}
            onSave={handleSaveCliente}
            onCancel={() => {
              setIsFormOpen(false)
              setEditingCliente(null) // Asegura que se limpie el estado de edición al cerrar
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Diálogo de Confirmación de Eliminación */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto eliminará permanentemente al cliente{" "}
              <span className="font-semibold">
                {clienteToDelete?.clientName}
              </span>{" "}
              de la lista.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setClienteToDelete(null) // Limpia el cliente a eliminar al cancelar
              }}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
