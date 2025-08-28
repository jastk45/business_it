"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DialogFooter } from "@/components/ui/dialog"
import type { Servicio, CreateServiceRequest } from "@/lib/api-servicios"

/**
 * @interface ServicioFormProps
 * Define las props para el componente ServicioForm.
 */
interface ServicioFormProps {
  initialData: Servicio | null // Datos iniciales para pre-llenar el formulario (para edición)
  onSave: (servicio: Servicio | CreateServiceRequest) => void // Callback para guardar el servicio
  onCancel: () => void // Callback para cancelar el formulario
  onSuccess?: () => void // Callback opcional para cuando se crea exitosamente
}

/**
 * `ServicioForm` es un componente presentacional que maneja la entrada de datos
 * para crear o editar un servicio.
 */
export function ServicioForm({ initialData, onSave, onCancel, onSuccess }: ServicioFormProps) {
  // Estado local para cada campo del formulario
  const [serviceName, setServiceName] = useState(initialData?.serviceName || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [isLoading, setIsLoading] = useState(false) // Estado para manejar la carga
  const [error, setError] = useState<string | null>(null) // Estado para manejar errores

  /**
   * `useEffect` para sincronizar el estado del formulario cuando `initialData` cambia.
   * Esto es crucial cuando el mismo formulario se usa para "Agregar" y "Editar".
   */
  useEffect(() => {
    setServiceName(initialData?.serviceName || "")
    setDescription(initialData?.description || "")
  }, [initialData])

  /**
   * Maneja el envío del formulario.
   * Construye el objeto según si es edición o creación nueva.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    
    try {
      // Validación básica
      if (!serviceName.trim()) {
        setError("El nombre del servicio es requerido")
        return
      }
      
      if (!description.trim()) {
        setError("La descripción es requerida")
        return
      }

      if (initialData) {
        // Modo edición: incluye el ID
        const servicioToSave: Servicio = {
          id: initialData.id,
          serviceName: serviceName.trim(),
          description: description.trim(),
        }
        onSave(servicioToSave)
      } else {
        // Modo creación: sin ID, preparar datos para enviar
        const servicioToSave: CreateServiceRequest = {
          serviceName: serviceName.trim(),
          description: description.trim(),
        }
        
        // Enviar los datos al componente padre para que los maneje
        onSave(servicioToSave)
        onSuccess?.() // Llamamos al callback de éxito si está definido
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar el servicio")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      {/* Mostrar error si existe */}
      {error && (
        <div className="text-red-500 text-sm bg-red-50 p-3 rounded-md border border-red-200">
          {error}
        </div>
      )}

      {/* Campo Nombre del Servicio */}
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="serviceName" className="text-right">
          Nombre
        </Label>
        <Input
          id="serviceName"
          value={serviceName}
          onChange={(e) => setServiceName(e.target.value)}
          className="col-span-3"
          maxLength={255}
          required
          aria-required="true"
          placeholder="Nombre del servicio"
        />
      </div>

      {/* Campo Descripción */}
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="description" className="text-right">
          Descripción
        </Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="col-span-3"
          maxLength={500}
          required
          aria-required="true"
          placeholder="Descripción del servicio"
        />
      </div>

      {/* Botones de acción del formulario */}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}
