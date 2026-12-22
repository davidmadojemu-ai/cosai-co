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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_sessions: {
        Row: {
          created_at: string
          expires_at: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          token_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          token_hash?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
        }
        Relationships: []
      }
      cosai_audit_events: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          event_key: string
          id: string
          outcome: string
          subject_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          event_key: string
          id?: string
          outcome: string
          subject_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          event_key?: string
          id?: string
          outcome?: string
          subject_id?: string | null
        }
        Relationships: []
      }
      cosai_creator_profiles: {
        Row: {
          checklist_dismissed_at: string | null
          content_type: string | null
          created_at: string
          display_name: string | null
          has_photo: boolean
          niches: string[]
          onboarding_completed_at: string | null
          platforms: string[]
          tour_completed_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checklist_dismissed_at?: string | null
          content_type?: string | null
          created_at?: string
          display_name?: string | null
          has_photo?: boolean
          niches?: string[]
          onboarding_completed_at?: string | null
          platforms?: string[]
          tour_completed_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          checklist_dismissed_at?: string | null
          content_type?: string | null
          created_at?: string
          display_name?: string | null
          has_photo?: boolean
          niches?: string[]
          onboarding_completed_at?: string | null
          platforms?: string[]
          tour_completed_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cosai_credit_ledger: {
        Row: {
          actor_id: string
          created_at: string
          delta: number
          event_key: string
          id: string
          payment_reference: string | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          delta: number
          event_key: string
          id?: string
          payment_reference?: string | null
          reason: string
          user_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          delta?: number
          event_key?: string
          id?: string
          payment_reference?: string | null
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cosai_credit_ledger_payment_reference_fkey"
            columns: ["payment_reference"]
            isOneToOne: false
            referencedRelation: "cosai_payment_records"
            referencedColumns: ["reference"]
          },
        ]
      }
      cosai_credit_packages: {
        Row: {
          amount_cents: number
          credits: number
          currency: string
          enabled: boolean
          id: string
          kind: string
          name: string
          price_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          credits: number
          currency?: string
          enabled?: boolean
          id: string
          kind?: string
          name: string
          price_id?: string | null
        }
        Update: {
          amount_cents?: number
          credits?: number
          currency?: string
          enabled?: boolean
          id?: string
          kind?: string
          name?: string
          price_id?: string | null
        }
        Relationships: []
      }
      cosai_credit_wallets: {
        Row: {
          balance: number
          reserved: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          reserved?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          reserved?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cosai_payment_records: {
        Row: {
          access_code: string | null
          amount_cents: number
          authorization_url: string | null
          created_at: string
          credits: number
          currency: string
          environment: string
          package_id: string
          provider_transaction_id: string | null
          reference: string
          status: string
          subscription_id: string | null
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          amount_cents: number
          authorization_url?: string | null
          created_at?: string
          credits: number
          currency: string
          environment?: string
          package_id: string
          provider_transaction_id?: string | null
          reference: string
          status?: string
          subscription_id?: string | null
          user_id: string
          verified_at?: string | null
        }
        Update: {
          access_code?: string | null
          amount_cents?: number
          authorization_url?: string | null
          created_at?: string
          credits?: number
          currency?: string
          environment?: string
          package_id?: string
          provider_transaction_id?: string | null
          reference?: string
          status?: string
          subscription_id?: string | null
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cosai_payment_records_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "cosai_credit_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      cosai_projects: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cosai_refund_records: {
        Row: {
          amount_cents: number
          created_at: string
          payment_reference: string
          provider_refund_id: string
          recovered_credits: number
          recovery_applied_at: string | null
          spent_credits_for_review: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          payment_reference: string
          provider_refund_id: string
          recovered_credits?: number
          recovery_applied_at?: string | null
          spent_credits_for_review?: number
          status: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          payment_reference?: string
          provider_refund_id?: string
          recovered_credits?: number
          recovery_applied_at?: string | null
          spent_credits_for_review?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cosai_refund_records_payment_reference_fkey"
            columns: ["payment_reference"]
            isOneToOne: false
            referencedRelation: "cosai_payment_records"
            referencedColumns: ["reference"]
          },
        ]
      }
      cosai_script_generations: {
        Row: {
          created_at: string
          expires_at: string
          funded_by: string
          id: string
          script_id: string | null
          status: string
          usage_month: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          funded_by?: string
          id?: string
          script_id?: string | null
          status?: string
          usage_month: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          funded_by?: string
          id?: string
          script_id?: string | null
          status?: string
          usage_month?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cosai_script_generations_script_id_fkey"
            columns: ["script_id"]
            isOneToOne: false
            referencedRelation: "cosai_scripts"
            referencedColumns: ["id"]
          },
        ]
      }
      cosai_scripts: {
        Row: {
          created_at: string
          document: NonNullable<Json>
          id: string
          project_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document: NonNullable<Json>
          id?: string
          project_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document?: NonNullable<Json>
          id?: string
          project_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cosai_scripts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "cosai_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      cosai_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          environment: string
          package_id: string | null
          status: string
          subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          environment: string
          package_id?: string | null
          status: string
          subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          environment?: string
          package_id?: string | null
          status?: string
          subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cosai_subscriptions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "cosai_credit_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      cosai_support_tickets: {
        Row: {
          category: string
          created_at: string
          email: string | null
          id: string
          message: string
          status: string
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          email?: string | null
          id?: string
          message: string
          status?: string
          subject: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          status?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      waitlist_signups: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cosai_apply_verified_payment: {
        Args: {
          p_amount: number
          p_currency: string
          p_reference: string
          p_transaction_id: string
        }
        Returns: boolean
      }
      cosai_begin_script_generation: {
        Args: { p_user_id: string }
        Returns: Json
      }
      cosai_fail_script_generation: {
        Args: { p_reservation_id: string; p_user_id: string }
        Returns: undefined
      }
      cosai_finish_script_generation: {
        Args: { p_document: Json; p_reservation_id: string; p_user_id: string }
        Returns: Json
      }
      cosai_read_script_usage: { Args: { p_user_id: string }; Returns: Json }
      cosai_record_verified_purchase: {
        Args: {
          p_amount: number
          p_currency: string
          p_environment: string
          p_price_id: string
          p_subscription_id: string
          p_transaction_id: string
          p_user_id: string
        }
        Returns: Json
      }
      cosai_refund_spent_credits: {
        Args: { p_event_key: string; p_reason: string; p_user_id: string }
        Returns: boolean
      }
      cosai_spend_credits: {
        Args: {
          p_actor: string
          p_amount: number
          p_event_key: string
          p_reason: string
          p_user_id: string
        }
        Returns: boolean
      }
      join_waitlist: {
        Args: { _email: string; _source?: string }
        Returns: string
      }
      submit_contact_message: {
        Args: { _email: string; _message: string; _name: string }
        Returns: string
      }
      waitlist_count: { Args: Record<PropertyKey, never>; Returns: number }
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
