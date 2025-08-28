"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DialogFooter } from "@/components/ui/dialog"
import type { Cliente, CreateClienteRequest } from "@/lib/api-personas"

/**
 * @interface ClienteFormProps
 * Define las props para el componente ClienteForm.
 */
interface ClienteFormProps {
  initialData: Cliente | null // Datos iniciales para pre-llenar el formulario (para edición)
  onSave: (cliente: Cliente | CreateClienteRequest) => void // Callback para guardar el cliente
  onCancel: () => void // Callback para cancelar el formulario
  onSuccess?: () => void // Callback opcional para cuando se crea exitosamente
}

/**
 * `ClienteForm` es un componente presentacional que maneja la entrada de datos
 * para crear o editar un cliente.
 */
export function ClienteForm({ initialData, onSave, onCancel, onSuccess }: ClienteFormProps) {
  // Estado local para cada campo del formulario
  const [clientName, setClientName] = useState(initialData?.clientName || "")
  const [email, setEmail] = useState(initialData?.email || "")
  const [isLoading, setIsLoading] = useState(false) // Estado para manejar la carga
  const [error, setError] = useState<string | null>(null) // Estado para manejar errores

  /**
   * `useEffect` para sincronizar el estado del formulario cuando `initialData` cambia.
   * Esto es crucial cuando el mismo formulario se usa para "Agregar" y "Editar".
   */
  useEffect(() => {
    setClientName(initialData?.clientName || "")
    setEmail(initialData?.email || "")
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
      if (!clientName.trim()) {
        setError("El nombre del cliente es requerido")
        return
      }
      
      if (!email.trim()) {
        setError("El email es requerido")
        return
      }

      if (initialData) {
        // Modo edición: incluye el ID
        const clienteToSave: Cliente = {
          id: initialData.id,
          clientName: clientName.trim(),
          email: email.trim(),
        }
        onSave(clienteToSave)
      } else {
        // Modo creación: sin ID, preparar datos para enviar
        const clienteToSave: CreateClienteRequest = {
          clientName: clientName.trim(),
          email: email.trim(),
        }
        
        // Enviar los datos al componente padre para que los maneje
        onSave(clienteToSave)
        onSuccess?.() // Llamamos al callback de éxito si está definido
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar el cliente")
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

      {/* Campo Nombre del Cliente */}
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="clientName" className="text-right">
          Nombre
        </Label>
        <Input
          id="clientName"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          className="col-span-3"
          maxLength={255}
          required
          aria-required="true"
          placeholder="Nombre del cliente"
        />
      </div>

      {/* Campo Email */}
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="email" className="text-right">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="col-span-3"
          maxLength={255}
          required
          aria-required="true"
          placeholder="email@ejemplo.com"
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
