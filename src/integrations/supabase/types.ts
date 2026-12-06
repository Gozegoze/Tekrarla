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
      custom_cards: {
        Row: {
          category_id: string
          created_at: string
          emoji: string
          fr: string
          hidden: boolean
          id: string
          image_path: string | null
          kind: string
          sound: string
          tr: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          emoji?: string
          fr?: string
          hidden?: boolean
          id: string
          image_path?: string | null
          kind?: string
          sound?: string
          tr: string
        }
        Update: {
          category_id?: string
          created_at?: string
          emoji?: string
          fr?: string
          hidden?: boolean
          id?: string
          image_path?: string | null
          kind?: string
          sound?: string
          tr?: string
        }
        Relationships: []
      }
      family_cards: {
        Row: {
          created_at: string
          display_name: string
          hidden: boolean
          id: string
          intro_tr: string
          photo_path: string | null
          recorder_name: string
          relation_fr: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          hidden?: boolean
          id: string
          intro_tr?: string
          photo_path?: string | null
          recorder_name?: string
          relation_fr?: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          hidden?: boolean
          id?: string
          intro_tr?: string
          photo_path?: string | null
          recorder_name?: string
          relation_fr?: string
          sort_order?: number
        }
        Relationships: []
      }
      recorder_events: {
        Row: {
          by_parent: boolean
          card_id: string
          country: string
          created_at: string
          error: string
          event: string
          id: string
          mime: string
          recorder_name: string | null
          size: number
          user_agent: string
        }
        ComputedFields: never
        Insert: {
          by_parent?: boolean
          card_id?: string
          country?: string
          created_at?: string
          error?: string
          event: string
          id?: string
          mime?: string
          recorder_name?: string | null
          size?: number
          user_agent?: string
        }
        Update: {
          by_parent?: boolean
          card_id?: string
          country?: string
          created_at?: string
          error?: string
          event?: string
          id?: string
          mime?: string
          recorder_name?: string | null
          size?: number
          user_agent?: string
        }
        Relationships: []
      }
      recordings: {
        Row: {
          card_id: string
          created_at: string
          file_path: string
          id: string
          recorder_name: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          file_path: string
          id?: string
          recorder_name?: string
        }
        Update: {
          card_id?: string
          created_at?: string
          file_path?: string
          id?: string
          recorder_name?: string
        }
        Relationships: []
      }
      upload_errors: {
        Row: {
          card_id: string
          created_at: string
          id: string
          message: string
          mime: string
          recorder_name: string
          size_bytes: number
          source: string
          user_agent: string
        }
        ComputedFields: never
        Insert: {
          card_id?: string
          created_at?: string
          id?: string
          message?: string
          mime?: string
          recorder_name?: string
          size_bytes?: number
          source?: string
          user_agent?: string
        }
        Update: {
          card_id?: string
          created_at?: string
          id?: string
          message?: string
          mime?: string
          recorder_name?: string
          size_bytes?: number
          source?: string
          user_agent?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
