// Generado con `supabase gen types typescript`. No editar a mano.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      compra_items: {
        Row: {
          cantidad: number
          compra_id: string
          comprado: boolean
          creado_en: string
          id: string
          nota: string | null
          producto_id: string | null
          proveedor_id: string | null
          registrado_por: string
          texto_libre: string | null
          unidad: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          compra_id: string
          comprado?: boolean
          creado_en?: string
          id?: string
          nota?: string | null
          producto_id?: string | null
          proveedor_id?: string | null
          registrado_por?: string
          texto_libre?: string | null
          unidad?: string | null
        }
        Update: {
          cantidad?: number
          compra_id?: string
          comprado?: boolean
          creado_en?: string
          id?: string
          nota?: string | null
          producto_id?: string | null
          proveedor_id?: string | null
          registrado_por?: string
          texto_libre?: string | null
          unidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compra_items_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      compras: {
        Row: {
          cerrada_en: string | null
          cerrada_por: string | null
          creada_en: string
          estado: Database["public"]["Enums"]["estado_compra"]
          id: string
        }
        ComputedFields: never
        Insert: {
          cerrada_en?: string | null
          cerrada_por?: string | null
          creada_en?: string
          estado?: Database["public"]["Enums"]["estado_compra"]
          id?: string
        }
        Update: {
          cerrada_en?: string | null
          cerrada_por?: string | null
          creada_en?: string
          estado?: Database["public"]["Enums"]["estado_compra"]
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_cerrada_por_fkey"
            columns: ["cerrada_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credenciales_pin: {
        Row: {
          actualizado_en: string
          bloqueado_hasta: string | null
          intentos_fallidos: number
          pin_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          bloqueado_hasta?: string | null
          intentos_fallidos?: number
          pin_hash: string
          user_id: string
        }
        Update: {
          actualizado_en?: string
          bloqueado_hasta?: string | null
          intentos_fallidos?: number
          pin_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credenciales_pin_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      productos: {
        Row: {
          activo: boolean
          actualizado_en: string
          categoria: string | null
          creado_en: string
          id: string
          nombre: string
          proveedor_id: string | null
          unidad: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          categoria?: string | null
          creado_en?: string
          id?: string
          nombre: string
          proveedor_id?: string | null
          unidad: string
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          categoria?: string | null
          creado_en?: string
          id?: string
          nombre?: string
          proveedor_id?: string | null
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "productos_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activo: boolean
          actualizado_en: string
          creado_en: string
          id: string
          nombre: string
          rol: Database["public"]["Enums"]["rol_usuario"]
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          id: string
          nombre: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          id?: string
          nombre?: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
        }
        Relationships: []
      }
      proveedores: {
        Row: {
          activo: boolean
          actualizado_en: string
          creado_en: string
          id: string
          nombre: string
          notas: string | null
          telefono_whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          id?: string
          nombre: string
          notas?: string | null
          telefono_whatsapp?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          id?: string
          nombre?: string
          notas?: string | null
          telefono_whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cerrar_compra: {
        Args: { p_compra_id: string }
        Returns: {
          cerrada_en: string | null
          cerrada_por: string | null
          creada_en: string
          estado: Database["public"]["Enums"]["estado_compra"]
          id: string
        }
        SetofOptions: {
          from: "*"
          to: "compras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      empleados_para_login: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nombre: string
        }[]
      }
      establecer_pin: {
        Args: { p_pin: string; p_user_id: string }
        Returns: undefined
      }
      obtener_o_crear_compra_abierta: {
        Args: Record<PropertyKey, never>
        Returns: {
          cerrada_en: string | null
          cerrada_por: string | null
          creada_en: string
          estado: Database["public"]["Enums"]["estado_compra"]
          id: string
        }
        SetofOptions: {
          from: "*"
          to: "compras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ping: { Args: Record<PropertyKey, never>; Returns: string }
      verificar_pin: {
        Args: { p_pin: string; p_user_id: string }
        Returns: Json
      }
    }
    Enums: {
      estado_compra: "abierta" | "cerrada"
      rol_usuario: "admin" | "empleado" | "comprador"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_compra: ["abierta", "cerrada"],
      rol_usuario: ["admin", "empleado", "comprador"],
    },
  },
} as const
