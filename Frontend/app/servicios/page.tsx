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
import { PencilIcon, TrashIcon, PlusIcon, SearchIcon, ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

// Importa las interfaces y funciones de API desde el archivo centralizado
import { type Servicio, type CreateServiceRequest, getServicios } from "@/lib/api-servicios"
// Importa el componente de formulario
import { ServicioForm } from "@/components/ui/dashboard/servicio-form"

/**
 * `ServicioAdminPage` es el componente principal de la página de administración de servicios.
 * Actúa como la "capa de presentación", manejando la UI y los datos localmente.
 */
export default function ServicioAdminPage() {
  // Estados para manejar los servicios y la UI
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Estados para manejar funcionalidades no disponibles en la API
  const [apiLimitations, setApiLimitations] = useState({
    updateNotAvailable: false,
    deleteNotAvailable: false
  })

  // Función para cargar los servicios existentes usando la función de la biblioteca
  const loadServicios = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getServicios()
      setServicios(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar los servicios")
    } finally {
      setLoading(false)
    }
  }, [])

  // Cargar servicios al montar el componente
  useEffect(() => {
    loadServicios()
  }, [loadServicios])

  // Filtrar servicios basado en el término de búsqueda
  const filteredServicios = servicios.filter(servicio =>
    servicio.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    servicio.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Función para manejar la búsqueda
  const handleSearch = (term: string) => {
    setSearchTerm(term)
  }

  // Función para agregar un nuevo servicio
  const addServicio = async (servicioData: CreateServiceRequest) => {
    console.log('🔄 addServicio llamado con:', servicioData)
    setLoading(true)
    setError(null)
    try {
      // Importar la función createServicio
      const { createServicio } = await import('@/lib/create-servicio')
      const nuevoServicio = await createServicio(servicioData)
      
      // Actualizar la lista local con el nuevo servicio
      setServicios(prev => [...prev, nuevoServicio])
      console.log('✅ Servicio creado exitosamente:', nuevoServicio)
      return nuevoServicio
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al crear el servicio"
      setError(errorMessage)
      console.error('❌ Error al crear servicio:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Función para actualizar un servicio
  const updateServicio = async (servicio: Servicio) => {
    console.log("🔄 updateServicio llamado con:", servicio)
    setLoading(true)
    setError(null)
    try {
      // Importar la función updateServicio
      const { updateServicio: updateServicioApi } = await import('@/lib/update-servicio')
      
      // Llamar a la API con el ID y los datos del servicio
      const servicioActualizado = await updateServicioApi(servicio.id!, {
        serviceName: servicio.serviceName,
        description: servicio.description
      })
      
      // Actualizar la lista local con el servicio actualizado
      setServicios(prev => prev.map(s => s.id === servicio.id ? servicioActualizado : s))
      console.log('✅ Servicio actualizado exitosamente:', servicioActualizado)
      return servicioActualizado
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al actualizar el servicio"
      
      // Detectar si la API no tiene implementado el endpoint PUT
      if (errorMessage.includes('no está disponible') || errorMessage.includes('no está implementado')) {
        setApiLimitations(prev => ({ ...prev, updateNotAvailable: true }))
      }
      
      setError(errorMessage)
      console.error('❌ Error al actualizar servicio:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Función para eliminar un servicio
  const deleteServicioLocal = async (id: number) => {
    setLoading(true)
    setError(null)
    try {
      // Importar la función deleteServicio
      const { deleteServicio } = await import('@/lib/delete-servicio')
      await deleteServicio(id)
      
      console.log('✅ Servicio eliminado exitosamente con ID:', id)
      // Actualizar la lista local después de la eliminación exitosa
      setServicios(prev => prev.filter(s => s.id !== id))
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al eliminar el servicio"
      
      // Detectar si la API no tiene implementado el endpoint DELETE
      if (errorMessage.includes('no está disponible') || errorMessage.includes('no está implementado')) {
        setApiLimitations(prev => ({ ...prev, deleteNotAvailable: true }))
      }
      
      setError(errorMessage)
      console.error('❌ Error al eliminar servicio:', err)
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
  const [editingServicio, setEditingServicio] = useState<Servicio | null>(null) // Servicio actualmente en edición
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [servicioToDelete, setServicioToDelete] = useState<Servicio | null>(null) // Servicio a eliminar

  /**
   * Abre el diálogo del formulario para agregar un nuevo servicio.
   * Reinicia `editingServicio` a null.
   */
  const handleAddServicio = () => {
    setEditingServicio(null)
    setIsFormOpen(true)
  }

  /**
   * Abre el diálogo del formulario para editar un servicio existente.
   * Establece el servicio a editar.
   */
  const handleEditServicio = (servicio: Servicio) => {
    setEditingServicio(servicio)
    setIsFormOpen(true)
  }

  /**
   * Prepara la eliminación de un servicio y abre el diálogo de confirmación.
   */
  const handleDeleteServicio = (servicio: Servicio) => {
    setServicioToDelete(servicio)
    setIsDeleteDialogOpen(true)
  }

  /**
   * Confirma y ejecuta la eliminación de un servicio llamando al servicio.
   */
  const confirmDelete = async () => {
    if (servicioToDelete) {
      try {
        await deleteServicioLocal(servicioToDelete.id!) // Usar la función local que llama a la biblioteca
        setServicioToDelete(null)
        setIsDeleteDialogOpen(false)
      } catch (error) {
        console.error('Error al eliminar servicio:', error)
        // El error ya se maneja en la función, aquí solo cerramos el diálogo
        setServicioToDelete(null)
        setIsDeleteDialogOpen(false)
      }
    }
  }

  /**
   * Maneja el guardado de un servicio (nuevo o editado).
   * Delega la operación al servicio (`addServicio` o `updateServicio`).
   */
  const handleSaveServicio = async (servicio: Servicio | CreateServiceRequest) => {
    try {
      if (editingServicio) {
        // Si hay un servicio en edición, se actualiza
        await updateServicio(servicio as Servicio) // Delega la actualización al servicio
      } else {
        // Si no hay servicio en edición, se agrega uno nuevo
        await addServicio(servicio as CreateServiceRequest) // Delega la adición al servicio
      }
      // Solo cerrar el formulario si la operación fue exitosa
      setIsFormOpen(false)
      setEditingServicio(null) // Limpia el estado de edición
    } catch (error) {
      console.error('Error al guardar servicio:', error)
      // El error ya se maneja en las funciones, aquí el formulario permanece abierto
      // para que el usuario pueda ver el error y corregir los datos si es necesario
    }
  }

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      {/* Header con botón de navegación */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/">
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <ArrowLeftIcon className="h-4 w-4" />
            Volver a Clientes
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Administración de Servicios</h1>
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
              <div>• La función de <strong>actualizar servicios</strong> no está disponible en la API</div>
            )}
            {apiLimitations.deleteNotAvailable && (
              <div>• La función de <strong>eliminar servicios</strong> no está disponible en la API</div>
            )}
            <div className="mt-2 text-xs opacity-75">
              Solo están disponibles las funciones de crear y consultar servicios.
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
            placeholder="Buscar por nombre o descripción..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)} // Delega la búsqueda al servicio
            className="pl-9 pr-4 py-2 w-full"
            aria-label="Buscar servicios"
            disabled={loading}
          />
        </div>
        <Button 
          onClick={handleAddServicio} 
          className="flex items-center gap-2"
          disabled={loading}
        >
          <PlusIcon className="h-4 w-4" />
          Agregar Servicio
        </Button>
      </div>

      {/* Indicador de carga - Posicionado de forma fija para evitar desplazamiento */}
      {loading && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span className="text-sm font-medium">Procesando...</span>
        </div>
      )}

      {/* Tabla de Servicios */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nombre del Servicio</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="w-[120px] text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && servicios.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  <div className="flex justify-center items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                    <span>Cargando servicios...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredServicios.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No se encontraron servicios.
                </TableCell>
              </TableRow>
            ) : (
              filteredServicios.map((servicio: Servicio) => (
                <TableRow key={servicio.id}>
                  <TableCell className="font-medium">{servicio.id}</TableCell>
                  <TableCell className="font-medium">{servicio.serviceName}</TableCell>
                  <TableCell className="max-w-xs truncate" title={servicio.description}>
                    {servicio.description}
                  </TableCell>
                  <TableCell className="flex justify-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditServicio(servicio)}
                      aria-label={`Editar ${servicio.serviceName}`}
                      disabled={apiLimitations.updateNotAvailable || loading}
                      title={apiLimitations.updateNotAvailable ? "Funcionalidad no disponible en la API" : `Editar ${servicio.serviceName}`}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDeleteServicio(servicio)}
                      aria-label={`Eliminar ${servicio.serviceName}`}
                      disabled={apiLimitations.deleteNotAvailable || loading}
                      title={apiLimitations.deleteNotAvailable ? "Funcionalidad no disponible en la API" : `Eliminar ${servicio.serviceName}`}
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

      {/* Diálogo del Formulario de Servicio (Agregar/Editar) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingServicio ? "Editar Servicio" : "Agregar Nuevo Servicio"}</DialogTitle>
          </DialogHeader>
          <ServicioForm
            initialData={editingServicio}
            onSave={handleSaveServicio}
            onCancel={() => {
              setIsFormOpen(false)
              setEditingServicio(null) // Asegura que se limpie el estado de edición al cerrar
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
              Esta acción no se puede deshacer. Esto eliminará permanentemente el servicio{" "}
              <span className="font-semibold">
                {servicioToDelete?.serviceName}
              </span>{" "}
              de la lista.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setServicioToDelete(null) // Limpia el servicio a eliminar al cancelar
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
