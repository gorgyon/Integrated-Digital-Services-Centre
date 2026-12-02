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
      career_document_readings: {
        Row: {
          customer_id: string
          error_code: string | null
          extracted_text: string
          file_id: string
          id: string
          method: string | null
          run_token: string
          status: string
          suggestions: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          customer_id: string
          error_code?: string | null
          extracted_text?: string
          file_id: string
          id?: string
          method?: string | null
          run_token?: string
          status?: string
          suggestions?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          customer_id?: string
          error_code?: string | null
          extracted_text?: string
          file_id?: string
          id?: string
          method?: string | null
          run_token?: string
          status?: string
          suggestions?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_document_readings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_document_readings_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: true
            referencedRelation: "files"
            referencedColumns: ["id"]
          },
        ]
      }
      career_profile_entries: {
        Row: {
          confirmed_at: string | null
          confirmed_data: Json | null
          confirmed_file_id: string | null
          confirmed_source_page: number | null
          created_at: string
          customer_id: string
          draft_data: Json | null
          draft_file_id: string | null
          draft_remove: boolean
          draft_source_page: number | null
          draft_updated_at: string | null
          id: string
          kind: Database["public"]["Enums"]["career_entry_kind"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          confirmed_data?: Json | null
          confirmed_file_id?: string | null
          confirmed_source_page?: number | null
          created_at?: string
          customer_id: string
          draft_data?: Json | null
          draft_file_id?: string | null
          draft_remove?: boolean
          draft_source_page?: number | null
          draft_updated_at?: string | null
          id?: string
          kind: Database["public"]["Enums"]["career_entry_kind"]
          updated_at?: string
        }
        Update: {
          confirmed_at?: string | null
          confirmed_data?: Json | null
          confirmed_file_id?: string | null
          confirmed_source_page?: number | null
          created_at?: string
          customer_id?: string
          draft_data?: Json | null
          draft_file_id?: string | null
          draft_remove?: boolean
          draft_source_page?: number | null
          draft_updated_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["career_entry_kind"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_profile_entries_confirmed_file_id_fkey"
            columns: ["confirmed_file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_profile_entries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_profile_entries_draft_file_id_fkey"
            columns: ["draft_file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_profiles: {
        Row: {
          consent_recorded_at: string | null
          consent_to_store: boolean
          created_at: string
          created_by: string | null
          email: string | null
          full_name: string
          id: string
          is_guest: boolean
          phone: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_recorded_at?: string | null
          consent_to_store?: boolean
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name: string
          id?: string
          is_guest?: boolean
          phone: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          consent_recorded_at?: string | null
          consent_to_store?: boolean
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_guest?: boolean
          phone?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      employment_applications: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          employer_name: string | null
          id: string
          job_title: string
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          employer_name?: string | null
          id?: string
          job_title: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          employer_name?: string | null
          id?: string
          job_title?: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employment_applications_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      file_access_grants: {
        Row: {
          approved_at: string
          approved_by: string
          expires_at: string
          file_id: string
          id: string
          purpose: string
          recipient_id: string
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string
          approved_by: string
          expires_at: string
          file_id: string
          id?: string
          purpose: string
          recipient_id: string
          revoked_at?: string | null
        }
        Update: {
          approved_at?: string
          approved_by?: string
          expires_at?: string
          file_id?: string
          id?: string
          purpose?: string
          recipient_id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "file_access_grants_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          category: Database["public"]["Enums"]["file_category"]
          created_at: string
          customer_id: string
          id: string
          mime_type: string | null
          original_name: string
          purpose: string
          size_bytes: number | null
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["file_category"]
          created_at?: string
          customer_id: string
          id?: string
          mime_type?: string | null
          original_name: string
          purpose: string
          size_bytes?: number | null
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["file_category"]
          created_at?: string
          customer_id?: string
          id?: string
          mime_type?: string | null
          original_name?: string
          purpose?: string
          size_bytes?: number | null
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "files_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          application_requirements: string | null
          application_url: string | null
          attribution_name: string | null
          attribution_url: string | null
          category: Database["public"]["Enums"]["opportunity_category"] | null
          closes_at: string | null
          collected_at: string
          content_hash: string
          dedupe_key: string
          description: string | null
          eligibility_criteria: string | null
          employment_type: string | null
          id: string
          last_seen_at: string
          last_updated_at: string
          location: string | null
          location_restrictions: string[] | null
          opens_at: string | null
          opportunity_scope: string | null
          provider_name: string | null
          remote: boolean | null
          removed_at_source_at: string | null
          salary_text: string | null
          source_url: string
          south_africa_eligibility: string
          title: string
        }
        ComputedFields: never
        Insert: {
          application_requirements?: string | null
          application_url?: string | null
          attribution_name?: string | null
          attribution_url?: string | null
          category?: Database["public"]["Enums"]["opportunity_category"] | null
          closes_at?: string | null
          collected_at?: string
          content_hash: string
          dedupe_key: string
          description?: string | null
          eligibility_criteria?: string | null
          employment_type?: string | null
          id?: string
          last_seen_at?: string
          last_updated_at?: string
          location?: string | null
          location_restrictions?: string[] | null
          opens_at?: string | null
          opportunity_scope?: string | null
          provider_name?: string | null
          remote?: boolean | null
          removed_at_source_at?: string | null
          salary_text?: string | null
          source_url: string
          south_africa_eligibility?: string
          title: string
        }
        Update: {
          application_requirements?: string | null
          application_url?: string | null
          attribution_name?: string | null
          attribution_url?: string | null
          category?: Database["public"]["Enums"]["opportunity_category"] | null
          closes_at?: string | null
          collected_at?: string
          content_hash?: string
          dedupe_key?: string
          description?: string | null
          eligibility_criteria?: string | null
          employment_type?: string | null
          id?: string
          last_seen_at?: string
          last_updated_at?: string
          location?: string | null
          location_restrictions?: string[] | null
          opens_at?: string | null
          opportunity_scope?: string | null
          provider_name?: string | null
          remote?: boolean | null
          removed_at_source_at?: string | null
          salary_text?: string | null
          source_url?: string
          south_africa_eligibility?: string
          title?: string
        }
        Relationships: []
      }
      opportunity_collection_runs: {
        Row: {
          errors: NonNullable<Json>
          finished_at: string | null
          id: string
          items_created: number
          items_found: number
          items_skipped: number
          items_unchanged: number
          items_updated: number
          source_id: string
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          errors?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          items_created?: number
          items_found?: number
          items_skipped?: number
          items_unchanged?: number
          items_updated?: number
          source_id: string
          started_at?: string
          status?: string
        }
        Update: {
          errors?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          items_created?: number
          items_found?: number
          items_skipped?: number
          items_unchanged?: number
          items_updated?: number
          source_id?: string
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_collection_runs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "opportunity_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_source_links: {
        Row: {
          external_id: string
          first_seen_at: string
          id: string
          last_seen_at: string
          opportunity_id: string
          original_url: string
          source_id: string
        }
        ComputedFields: never
        Insert: {
          external_id: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          opportunity_id: string
          original_url: string
          source_id: string
        }
        Update: {
          external_id?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          opportunity_id?: string
          original_url?: string
          source_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_source_links_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunity_source_links_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "opportunity_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_sources: {
        Row: {
          attribution_name: string | null
          attribution_url: string | null
          cache_etag: string | null
          cache_marker: string | null
          created_at: string
          default_category:
            | Database["public"]["Enums"]["opportunity_category"]
            | null
          enabled: boolean
          endpoint_url: string
          fetch_interval_hours: number
          id: string
          kind: Database["public"]["Enums"]["opportunity_source_kind"]
          last_run_at: string | null
          name: string
          permission_basis: string | null
          permission_evidence_url: string | null
          permission_reviewed_at: string | null
          requires_credentials: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attribution_name?: string | null
          attribution_url?: string | null
          cache_etag?: string | null
          cache_marker?: string | null
          created_at?: string
          default_category?:
            | Database["public"]["Enums"]["opportunity_category"]
            | null
          enabled?: boolean
          endpoint_url: string
          fetch_interval_hours?: number
          id?: string
          kind: Database["public"]["Enums"]["opportunity_source_kind"]
          last_run_at?: string | null
          name: string
          permission_basis?: string | null
          permission_evidence_url?: string | null
          permission_reviewed_at?: string | null
          requires_credentials?: boolean
          updated_at?: string
        }
        Update: {
          attribution_name?: string | null
          attribution_url?: string | null
          cache_etag?: string | null
          cache_marker?: string | null
          created_at?: string
          default_category?:
            | Database["public"]["Enums"]["opportunity_category"]
            | null
          enabled?: boolean
          endpoint_url?: string
          fetch_interval_hours?: number
          id?: string
          kind?: Database["public"]["Enums"]["opportunity_source_kind"]
          last_run_at?: string | null
          name?: string
          permission_basis?: string | null
          permission_evidence_url?: string | null
          permission_reviewed_at?: string | null
          requires_credentials?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          collected_at_centre: boolean
          created_at: string
          created_by: string | null
          customer_id: string
          id: string
          order_number: string
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          service_type: string
          status: Database["public"]["Enums"]["order_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collected_at_centre?: boolean
          created_at?: string
          created_by?: string | null
          customer_id: string
          id?: string
          order_number: string
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          service_type: string
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
        }
        Update: {
          collected_at_centre?: boolean
          created_at?: string
          created_by?: string | null
          customer_id?: string
          id?: string
          order_number?: string
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          service_type?: string
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_opportunities: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          opportunity_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          opportunity_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          opportunity_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_opportunities_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_opportunities_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit: {
        Row: {
          action: string
          actor_id: string | null
          details: NonNullable<Json>
          id: string
          occurred_at: string
          purpose: string | null
          resource_id: string | null
          resource_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          details?: NonNullable<Json>
          id?: string
          occurred_at?: string
          purpose?: string | null
          resource_id?: string | null
          resource_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          details?: NonNullable<Json>
          id?: string
          occurred_at?: string
          purpose?: string | null
          resource_id?: string | null
          resource_type?: string
        }
        Relationships: []
      }
      staff_customer_access: {
        Row: {
          customer_id: string
          granted_at: string
          granted_by: string
          id: string
          revoked_at: string | null
          role: Database["public"]["Enums"]["app_role"]
          staff_id: string
        }
        ComputedFields: never
        Insert: {
          customer_id: string
          granted_at?: string
          granted_by: string
          id?: string
          revoked_at?: string | null
          role: Database["public"]["Enums"]["app_role"]
          staff_id: string
        }
        Update: {
          customer_id?: string
          granted_at?: string
          granted_by?: string
          id?: string
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_customer_access_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      admin_assign_customer: {
        Args: {
          _customer: string
          _revoke?: boolean
          _role: Database["public"]["Enums"]["app_role"]
          _staff: string
        }
        Returns: undefined
      }
      admin_set_staff_role: {
        Args: {
          _remove?: boolean
          _role: Database["public"]["Enums"]["app_role"]
          _user: string
        }
        Returns: undefined
      }
      approve_file_access: {
        Args: {
          _expires: string
          _file: string
          _purpose: string
          _recipient: string
        }
        Returns: string
      }
      assigned_customer: {
        Args: {
          _customer: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      begin_document_reading: { Args: { _file: string }; Returns: Json }
      begin_page_retry: { Args: { _file: string }; Returns: Json }
      career_entry_duplicate: {
        Args: {
          _data: Json
          _kind: Database["public"]["Enums"]["career_entry_kind"]
          _pid: string
          _skip: string
        }
        Returns: string
      }
      complete_document_review: { Args: { _file: string }; Returns: undefined }
      confirm_career_profile: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      create_guest_customer: {
        Args: {
          _email: string
          _full_name: string
          _phone: string
          _reviewed_duplicates?: string[]
        }
        Returns: string
      }
      create_my_customer_profile: {
        Args: { _full_name: string; _phone: string }
        Returns: string
      }
      delete_my_career_document: { Args: { _file: string }; Returns: string }
      discard_career_draft: { Args: { _entry: string }; Returns: undefined }
      file_role_allowed: {
        Args: { _category: Database["public"]["Enums"]["file_category"] }
        Returns: boolean
      }
      find_possible_duplicate_customers: {
        Args: { _email: string; _phone: string }
        Returns: {
          email: string
          full_name: string
          id: string
          is_guest: boolean
          matched_on: string
          phone: string
        }[]
      }
      finish_document_reading: {
        Args: {
          _error?: string
          _file: string
          _method: string
          _suggestions: Json
          _text: string
          _token: string
        }
        Returns: undefined
      }
      finish_page_retry: {
        Args: {
          _file: string
          _method: string
          _suggestions: Json
          _text: string
          _token: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_my_career_documents: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          mime_type: string
          original_name: string
          size_bytes: number
        }[]
      }
      normalise_phone: { Args: { _phone: string }; Returns: string }
      owns_customer: { Args: { _customer: string }; Returns: boolean }
      read_authorised_file: {
        Args: { _file: string; _purpose: string }
        Returns: {
          category: Database["public"]["Enums"]["file_category"]
          created_at: string
          customer_id: string
          id: string
          mime_type: string | null
          original_name: string
          purpose: string
          size_bytes: number | null
          storage_path: string
          uploaded_by: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "files"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      register_career_document: {
        Args: { _original_name: string; _path: string }
        Returns: string
      }
      request_career_entry_removal: {
        Args: { _entry: string }
        Returns: undefined
      }
      restart_document_reading: { Args: { _file: string }; Returns: Json }
      review_document_suggestion: {
        Args: { _accept: boolean; _data: Json; _file: string; _index: number }
        Returns: string
      }
      revoke_file_access: { Args: { _grant: string }; Returns: undefined }
      save_career_draft: {
        Args: {
          _data: Json
          _entry: string
          _file: string
          _kind: Database["public"]["Enums"]["career_entry_kind"]
        }
        Returns: string
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "front_desk"
        | "designer"
        | "print_operator"
        | "career_support"
        | "finance"
        | "employer"
        | "customer"
      application_status:
        | "draft"
        | "preparing"
        | "submitted"
        | "interview"
        | "outcome_received"
        | "withdrawn"
      career_entry_kind:
        | "education"
        | "qualification"
        | "result"
        | "skill"
        | "experience"
        | "personal"
      file_category:
        | "personal"
        | "career"
        | "design_asset"
        | "approved_artwork"
        | "deliverable"
        | "internal"
      opportunity_category:
        | "job"
        | "bursary"
        | "scholarship"
        | "internship"
        | "learnership"
        | "apprenticeship"
        | "grant"
        | "other"
      opportunity_source_kind: "rss" | "api"
      order_status:
        | "received"
        | "quoted"
        | "approved"
        | "in_production"
        | "ready_for_collection"
        | "completed"
        | "cancelled"
      payment_method: "online" | "cash_on_collection" | "cash" | "eft"
      payment_status:
        | "unpaid"
        | "pending_cash_on_collection"
        | "paid"
        | "refunded"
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
      app_role: [
        "admin",
        "front_desk",
        "designer",
        "print_operator",
        "career_support",
        "finance",
        "employer",
        "customer",
      ],
      application_status: [
        "draft",
        "preparing",
        "submitted",
        "interview",
        "outcome_received",
        "withdrawn",
      ],
      career_entry_kind: [
        "education",
        "qualification",
        "result",
        "skill",
        "experience",
        "personal",
      ],
      file_category: [
        "personal",
        "career",
        "design_asset",
        "approved_artwork",
        "deliverable",
        "internal",
      ],
      opportunity_category: [
        "job",
        "bursary",
        "scholarship",
        "internship",
        "learnership",
        "apprenticeship",
        "grant",
        "other",
      ],
      opportunity_source_kind: ["rss", "api"],
      order_status: [
        "received",
        "quoted",
        "approved",
        "in_production",
        "ready_for_collection",
        "completed",
        "cancelled",
      ],
      payment_method: ["online", "cash_on_collection", "cash", "eft"],
      payment_status: [
        "unpaid",
        "pending_cash_on_collection",
        "paid",
        "refunded",
      ],
    },
  },
} as const
