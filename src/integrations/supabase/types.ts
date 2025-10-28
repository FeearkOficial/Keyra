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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          company_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: Json | null
          new_data: Json | null
          old_data: Json | null
          user_id: string
        }
        Insert: {
          action: string
          company_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          user_id: string
        }
        Update: {
          action?: string
          company_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          address: string | null
          city: string | null
          client_type: string
          company_id: string
          cpf_cnpj: string | null
          created_at: string
          created_by: string | null
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string
          state: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          client_type?: string
          company_id: string
          cpf_cnpj?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone: string
          state?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          client_type?: string
          company_id?: string
          cpf_cnpj?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string
          state?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          active: boolean | null
          address: string | null
          city: string | null
          cnpj: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          owner_user_id: string | null
          phone: string | null
          plan_id: string | null
          state: string | null
          tax_rate_percentage: number | null
          updated_at: string
          zip_code: string | null
        }
        Insert: {
          active?: boolean | null
          address?: string | null
          city?: string | null
          cnpj?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          owner_user_id?: string | null
          phone?: string | null
          plan_id?: string | null
          state?: string | null
          tax_rate_percentage?: number | null
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          active?: boolean | null
          address?: string | null
          city?: string | null
          cnpj?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          owner_user_id?: string | null
          phone?: string | null
          plan_id?: string | null
          state?: string | null
          tax_rate_percentage?: number | null
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          broker_id: string | null
          client_id: string
          commission_amount_cents: number | null
          commission_percentage: number | null
          company_id: string
          contract_number: string
          contract_type: string
          created_at: string
          created_by: string | null
          documents: Json | null
          end_date: string | null
          id: string
          payment_method: string | null
          property_id: string
          signed_at: string | null
          start_date: string
          status: string
          terms: string | null
          updated_at: string
          value_cents: number
        }
        Insert: {
          broker_id?: string | null
          client_id: string
          commission_amount_cents?: number | null
          commission_percentage?: number | null
          company_id: string
          contract_number: string
          contract_type: string
          created_at?: string
          created_by?: string | null
          documents?: Json | null
          end_date?: string | null
          id?: string
          payment_method?: string | null
          property_id: string
          signed_at?: string | null
          start_date: string
          status?: string
          terms?: string | null
          updated_at?: string
          value_cents: number
        }
        Update: {
          broker_id?: string | null
          client_id?: string
          commission_amount_cents?: number | null
          commission_percentage?: number | null
          company_id?: string
          contract_number?: string
          contract_type?: string
          created_at?: string
          created_by?: string | null
          documents?: Json | null
          end_date?: string | null
          id?: string
          payment_method?: string | null
          property_id?: string
          signed_at?: string | null
          start_date?: string
          status?: string
          terms?: string | null
          updated_at?: string
          value_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "contracts_broker_id_fkey"
            columns: ["broker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "contracts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_benefits: {
        Row: {
          amount_cents: number
          benefit_type: string
          company_id: string
          created_at: string
          description: string | null
          id: string
          payment_date: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_cents: number
          benefit_type: string
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          payment_date: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          benefit_type?: string
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          payment_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_benefits_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_transactions: {
        Row: {
          amount_cents: number
          broker_id: string | null
          category: string
          client_id: string | null
          company_id: string
          contract_id: string | null
          created_at: string
          created_by: string | null
          description: string
          due_date: string
          gross_amount_cents: number
          id: string
          net_amount_cents: number
          notes: string | null
          payment_date: string | null
          payment_method: string | null
          receipt_url: string | null
          status: string
          tax_amount_cents: number
          transaction_type: string
          updated_at: string
        }
        Insert: {
          amount_cents?: number
          broker_id?: string | null
          category: string
          client_id?: string | null
          company_id: string
          contract_id?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          due_date: string
          gross_amount_cents?: number
          id?: string
          net_amount_cents?: number
          notes?: string | null
          payment_date?: string | null
          payment_method?: string | null
          receipt_url?: string | null
          status?: string
          tax_amount_cents?: number
          transaction_type: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          broker_id?: string | null
          category?: string
          client_id?: string | null
          company_id?: string
          contract_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          due_date?: string
          gross_amount_cents?: number
          id?: string
          net_amount_cents?: number
          notes?: string | null
          payment_date?: string | null
          payment_method?: string | null
          receipt_url?: string | null
          status?: string
          tax_amount_cents?: number
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_broker_id_fkey"
            columns: ["broker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "financial_transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_features: {
        Row: {
          created_at: string
          enabled: boolean
          feature: Database["public"]["Enums"]["plan_feature"]
          id: string
          metadata: Json | null
          plan_id: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          feature: Database["public"]["Enums"]["plan_feature"]
          id?: string
          metadata?: Json | null
          plan_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          feature?: Database["public"]["Enums"]["plan_feature"]
          id?: string
          metadata?: Json | null
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_features_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          active: boolean | null
          ai_credits_monthly: number | null
          created_at: string
          features: Json | null
          id: string
          interval: string
          max_properties: number
          max_users: number
          name: string
          price_cents: number
          priority_support: boolean | null
          stripe_price_id: string | null
          stripe_product_id: string | null
        }
        Insert: {
          active?: boolean | null
          ai_credits_monthly?: number | null
          created_at?: string
          features?: Json | null
          id?: string
          interval: string
          max_properties: number
          max_users: number
          name: string
          price_cents: number
          priority_support?: boolean | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
        }
        Update: {
          active?: boolean | null
          ai_credits_monthly?: number | null
          created_at?: string
          features?: Json | null
          id?: string
          interval?: string
          max_properties?: number
          max_users?: number
          name?: string
          price_cents?: number
          priority_support?: boolean | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          admission_date: string | null
          avatar_url: string | null
          company_id: string | null
          created_at: string
          default_commission_percentage: number | null
          dismissal_date: string | null
          fixed_salary_cents: number | null
          full_name: string | null
          is_active: boolean
          phone: string | null
          role: string | null
          role_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admission_date?: string | null
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string
          default_commission_percentage?: number | null
          dismissal_date?: string | null
          fixed_salary_cents?: number | null
          full_name?: string | null
          is_active?: boolean
          phone?: string | null
          role?: string | null
          role_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admission_date?: string | null
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string
          default_commission_percentage?: number | null
          dismissal_date?: string | null
          fixed_salary_cents?: number | null
          full_name?: string | null
          is_active?: boolean
          phone?: string | null
          role?: string | null
          role_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string
          area_sqm: number | null
          bathrooms: number | null
          bedrooms: number | null
          city: string
          client_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          description: string | null
          features: Json | null
          id: string
          images: Json | null
          parking_spaces: number | null
          price_cents: number
          rental_price_cents: number | null
          state: string
          status: string
          title: string
          type: string
          updated_at: string
          zip_code: string | null
        }
        Insert: {
          address: string
          area_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          city: string
          client_id?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          images?: Json | null
          parking_spaces?: number | null
          price_cents: number
          rental_price_cents?: number | null
          state: string
          status?: string
          title: string
          type: string
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          address?: string
          area_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string
          client_id?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          images?: Json | null
          parking_spaces?: number | null
          price_cents?: number
          rental_price_cents?: number | null
          state?: string
          status?: string
          title?: string
          type?: string
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          module: string
          permissions: Json
          role_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          module: string
          permissions?: Json
          role_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          module?: string
          permissions?: Json
          role_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          id: string
          is_system_role: boolean | null
          name: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_system_role?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_system_role?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_customers: {
        Row: {
          company_id: string
          created_at: string | null
          id: string
          stripe_customer_id: string
          stripe_subscription_id: string | null
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          id?: string
          stripe_customer_id: string
          stripe_subscription_id?: string | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stripe_customers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          company_id: string
          created_at: string
          expires_at: string | null
          id: string
          plan_id: string
          started_at: string
          status: string
          trial_ends_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id: string
          started_at?: string
          status: string
          trial_ends_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id?: string
          started_at?: string
          status?: string
          trial_ends_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          created_at: string
          id: string
          module: string
          permissions: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          module: string
          permissions?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          module?: string
          permissions?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_role_to_user: {
        Args: { _role_id: string; _user_id: string }
        Returns: undefined
      }
      calculate_broker_payment: {
        Args: { _end_date: string; _start_date: string; _user_id: string }
        Returns: {
          benefits_total_cents: number
          commission_total_cents: number
          contract_details: Json
          fixed_salary_cents: number
          gross_total_cents: number
        }[]
      }
      check_user_limit: { Args: { _company_id: string }; Returns: boolean }
      create_custom_role: {
        Args: { _company_id: string; _description: string; _name: string }
        Returns: string
      }
      create_system_roles_for_company: {
        Args: { _company_id: string }
        Returns: undefined
      }
      get_active_brokers: {
        Args: { _company_id: string }
        Returns: {
          full_name: string
          role_name: string
          user_id: string
        }[]
      }
      get_company_roles: {
        Args: { _company_id: string }
        Returns: {
          created_at: string
          description: string
          id: string
          is_system_role: boolean
          name: string
          user_count: number
        }[]
      }
      get_current_plan_limits: {
        Args: { _company_id: string }
        Returns: {
          ai_credits_monthly: number
          is_trial: boolean
          max_properties: number
          max_users: number
          plan_name: string
        }[]
      }
      get_team_members: {
        Args: { _company_id: string }
        Returns: {
          admission_date: string
          avatar_url: string
          created_at: string
          dismissal_date: string
          email: string
          fixed_salary_cents: number
          full_name: string
          is_active: boolean
          role: string
          role_id: string
          user_id: string
        }[]
      }
      get_team_performance: {
        Args: { _company_id: string; _date_from: string; _date_to: string }
        Returns: {
          broker_id: string
          broker_name: string
          contracts_count: number
          gross_commission_cents: number
          net_commission_cents: number
          tax_amount_cents: number
          total_sales_volume_cents: number
        }[]
      }
      get_user_company_id: { Args: { _user_id: string }; Returns: string }
      get_user_effective_permissions: {
        Args: { _module: string; _user_id: string }
        Returns: Json
      }
      get_user_permissions: {
        Args: { _module: string; _user_id: string }
        Returns: Json
      }
      has_plan_feature: {
        Args: {
          _company_id: string
          _feature: Database["public"]["Enums"]["plan_feature"]
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_subscription_active: {
        Args: { _company_id: string }
        Returns: boolean
      }
      setup_admin_role_for_company: {
        Args: { _company_id: string; _user_id: string }
        Returns: string
      }
      toggle_user_status: {
        Args: { _is_active: boolean; _user_id: string }
        Returns: Json
      }
      update_role_permissions: {
        Args: { _module: string; _permissions: Json; _role_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "super_admin" | "company_admin" | "company_user"
      plan_feature:
        | "properties_management"
        | "clients_management"
        | "contracts_management"
        | "financial_full"
        | "reports_basic"
        | "reports_advanced"
        | "reports_export"
        | "client_portal"
        | "bi_advanced"
        | "team_management"
        | "api_access"
        | "white_label"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["super_admin", "company_admin", "company_user"],
      plan_feature: [
        "properties_management",
        "clients_management",
        "contracts_management",
        "financial_full",
        "reports_basic",
        "reports_advanced",
        "reports_export",
        "client_portal",
        "bi_advanced",
        "team_management",
        "api_access",
        "white_label",
      ],
    },
  },
} as const
