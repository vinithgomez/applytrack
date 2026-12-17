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
      applications: {
        Row: {
          application_url: string | null
          applied_on: string | null
          archived: boolean
          backlogs_allowed: number | null
          bond_details: string | null
          cgpa_cutoff: number | null
          comp_max: number | null
          comp_min: number | null
          comp_type: Database["public"]["Enums"]["comp_type"]
          company_name: string
          created_at: string
          currency: string
          deadline: string | null
          eligible_branches: string[] | null
          exp_max_years: number | null
          exp_min_years: number | null
          follow_up_on: string | null
          id: string
          jd_text: string | null
          job_post_url: string | null
          job_ref_id: string | null
          job_type: Database["public"]["Enums"]["job_type"]
          location: string | null
          notes: string | null
          portal_email: string | null
          ppo_ctc: number | null
          referral_contact: string | null
          referral_name: string | null
          resume_id: string | null
          role_title: string
          skills: string[]
          source: Database["public"]["Enums"]["job_source"] | null
          status: Database["public"]["Enums"]["application_status"]
          status_updated_at: string
          updated_at: string | null
          user_id: string
          work_mode: Database["public"]["Enums"]["work_mode"] | null
        }
        ComputedFields: never
        Insert: {
          application_url?: string | null
          applied_on?: string | null
          archived?: boolean
          backlogs_allowed?: number | null
          bond_details?: string | null
          cgpa_cutoff?: number | null
          comp_max?: number | null
          comp_min?: number | null
          comp_type?: Database["public"]["Enums"]["comp_type"]
          company_name: string
          created_at?: string
          currency?: string
          deadline?: string | null
          eligible_branches?: string[] | null
          exp_max_years?: number | null
          exp_min_years?: number | null
          follow_up_on?: string | null
          id?: string
          jd_text?: string | null
          job_post_url?: string | null
          job_ref_id?: string | null
          job_type: Database["public"]["Enums"]["job_type"]
          location?: string | null
          notes?: string | null
          portal_email?: string | null
          ppo_ctc?: number | null
          referral_contact?: string | null
          referral_name?: string | null
          resume_id?: string | null
          role_title: string
          skills?: string[]
          source?: Database["public"]["Enums"]["job_source"] | null
          status?: Database["public"]["Enums"]["application_status"]
          status_updated_at?: string
          updated_at?: string | null
          user_id?: string
          work_mode?: Database["public"]["Enums"]["work_mode"] | null
        }
        Update: {
          application_url?: string | null
          applied_on?: string | null
          archived?: boolean
          backlogs_allowed?: number | null
          bond_details?: string | null
          cgpa_cutoff?: number | null
          comp_max?: number | null
          comp_min?: number | null
          comp_type?: Database["public"]["Enums"]["comp_type"]
          company_name?: string
          created_at?: string
          currency?: string
          deadline?: string | null
          eligible_branches?: string[] | null
          exp_max_years?: number | null
          exp_min_years?: number | null
          follow_up_on?: string | null
          id?: string
          jd_text?: string | null
          job_post_url?: string | null
          job_ref_id?: string | null
          job_type?: Database["public"]["Enums"]["job_type"]
          location?: string | null
          notes?: string | null
          portal_email?: string | null
          ppo_ctc?: number | null
          referral_contact?: string | null
          referral_name?: string | null
          resume_id?: string | null
          role_title?: string
          skills?: string[]
          source?: Database["public"]["Enums"]["job_source"] | null
          status?: Database["public"]["Enums"]["application_status"]
          status_updated_at?: string
          updated_at?: string | null
          user_id?: string
          work_mode?: Database["public"]["Enums"]["work_mode"] | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          college: string | null
          created_at: string
          full_name: string | null
          graduation_year: number | null
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          college?: string | null
          created_at?: string
          full_name?: string | null
          graduation_year?: number | null
          id: string
          updated_at?: string | null
        }
        Update: {
          college?: string | null
          created_at?: string
          full_name?: string | null
          graduation_year?: number | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      resumes: {
        Row: {
          created_at: string
          file_name: string | null
          file_path: string
          file_size: number | null
          id: string
          is_default: boolean
          label: string
          notes: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string | null
          file_path: string
          file_size?: number | null
          id?: string
          is_default?: boolean
          label: string
          notes?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          file_name?: string | null
          file_path?: string
          file_size?: number | null
          id?: string
          is_default?: boolean
          label?: string
          notes?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      status_history: {
        Row: {
          application_id: string
          changed_at: string
          from_status: Database["public"]["Enums"]["application_status"] | null
          id: string
          to_status: Database["public"]["Enums"]["application_status"]
        }
        ComputedFields: never
        Insert: {
          application_id: string
          changed_at?: string
          from_status?: Database["public"]["Enums"]["application_status"] | null
          id?: string
          to_status: Database["public"]["Enums"]["application_status"]
        }
        Update: {
          application_id?: string
          changed_at?: string
          from_status?: Database["public"]["Enums"]["application_status"] | null
          id?: string
          to_status?: Database["public"]["Enums"]["application_status"]
        }
        Relationships: [
          {
            foreignKeyName: "status_history_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      application_status:
        | "saved"
        | "applied"
        | "oa"
        | "interview"
        | "offer"
        | "rejected"
        | "ghosted"
        | "withdrawn"
      comp_type: "ctc_annual" | "stipend_monthly" | "unpaid" | "not_disclosed"
      job_source:
        | "linkedin"
        | "naukri"
        | "internshala"
        | "wellfound"
        | "indeed"
        | "company_site"
        | "campus_drive"
        | "referral"
        | "other"
      job_type: "internship" | "full_time" | "intern_ppo"
      work_mode: "onsite" | "hybrid" | "remote"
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
      application_status: [
        "saved",
        "applied",
        "oa",
        "interview",
        "offer",
        "rejected",
        "ghosted",
        "withdrawn",
      ],
      comp_type: ["ctc_annual", "stipend_monthly", "unpaid", "not_disclosed"],
      job_source: [
        "linkedin",
        "naukri",
        "internshala",
        "wellfound",
        "indeed",
        "company_site",
        "campus_drive",
        "referral",
        "other",
      ],
      job_type: ["internship", "full_time", "intern_ppo"],
      work_mode: ["onsite", "hybrid", "remote"],
    },
  },
} as const
