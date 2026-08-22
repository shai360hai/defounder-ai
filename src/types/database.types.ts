// Hand-written to match supabase/migrations/*.sql so the app has types
// from day one. Once the project is running on Supabase, replace this file
// with the real thing:
//
//   npm run types:generate
//
// (reads SUPABASE_PROJECT_ID from your environment — see README).
//
// Note: every table below carries `Relationships: []`. That's required —
// @supabase/postgrest-js's GenericTable type has Relationships as a
// non-optional field, and without it the client silently infers query
// results as `never` instead of erroring, which is a confusing failure
// mode if you hit it. Leaving it empty just means embedded/nested selects
// like `.select('*, skills(name)')` won't be *typed* yet — they still work
// fine at runtime (Postgrest resolves them from the DB's real foreign
// keys), you just won't get autocomplete on the nested shape until you
// run the real codegen above.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserType = "founder" | "builder" | "both";
export type StartupStage =
  | "idea"
  | "research"
  | "prototype"
  | "mvp"
  | "active"
  | "has_customers"
  | "has_revenue";
export type InterestStatus = "interested" | "passed";
export type JoinRequestStatus = "pending" | "accepted" | "rejected";
export type CompensationPref = "equity" | "salary" | "partnership" | "undecided";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          location: string | null;
          linkedin_url: string | null;
          website_url: string | null;
          github_url: string | null;
          portfolio_url: string | null;
          user_type: UserType;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          location?: string | null;
          linkedin_url?: string | null;
          website_url?: string | null;
          github_url?: string | null;
          portfolio_url?: string | null;
          user_type?: UserType;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      skills: {
        Row: {
          id: string;
          name: string;
          is_custom: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          is_custom?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["skills"]["Insert"]>;
        Relationships: [];
      };
      profile_skills: {
        Row: {
          profile_id: string;
          skill_id: string;
          level: number | null;
        };
        Insert: {
          profile_id: string;
          skill_id: string;
          level?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["profile_skills"]["Insert"]>;
        Relationships: [];
      };
      startups: {
        Row: {
          id: string;
          founder_id: string;
          slug: string;
          name: string;
          tagline: string | null;
          description: string | null;
          problem: string | null;
          target_audience: string | null;
          solution: string | null;
          stage: StartupStage;
          category: string | null;
          location: string | null;
          is_remote: boolean;
          logo_url: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          founder_id: string;
          slug: string;
          name: string;
          tagline?: string | null;
          description?: string | null;
          problem?: string | null;
          target_audience?: string | null;
          solution?: string | null;
          stage?: StartupStage;
          category?: string | null;
          location?: string | null;
          is_remote?: boolean;
          logo_url?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["startups"]["Insert"]>;
        Relationships: [];
      };
      startup_requirements: {
        Row: {
          id: string;
          startup_id: string;
          role: string;
          skill_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          role: string;
          skill_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["startup_requirements"]["Insert"]>;
        Relationships: [];
      };
      interests: {
        Row: {
          id: string;
          profile_id: string;
          startup_id: string;
          status: InterestStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          startup_id: string;
          status: InterestStatus;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["interests"]["Insert"]>;
        Relationships: [];
      };
      join_requests: {
        Row: {
          id: string;
          startup_id: string;
          builder_id: string;
          motivation: string | null;
          contribution: string | null;
          time_commitment: string | null;
          compensation_pref: CompensationPref;
          status: JoinRequestStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          builder_id: string;
          motivation?: string | null;
          contribution?: string | null;
          time_commitment?: string | null;
          compensation_pref?: CompensationPref;
          status?: JoinRequestStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["join_requests"]["Insert"]>;
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          startup_id: string;
          builder_id: string;
          founder_id: string;
          score: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          builder_id: string;
          founder_id: string;
          score?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["matches"]["Insert"]>;
        Relationships: [];
      };
      conversations: {
        Row: {
          id: string;
          startup_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          startup_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversations"]["Insert"]>;
        Relationships: [];
      };
      conversation_participants: {
        Row: {
          conversation_id: string;
          profile_id: string;
        };
        Insert: {
          conversation_id: string;
          profile_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversation_participants"]["Insert"]>;
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          profile_id: string;
          type: string;
          content: string;
          link: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          type: string;
          content: string;
          link?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_notification: {
        Args: {
          p_profile_id: string;
          p_type: string;
          p_content: string;
          p_link?: string | null;
        };
        Returns: undefined;
      };
    };
    Enums: {
      user_type: UserType;
      startup_stage: StartupStage;
      interest_status: InterestStatus;
      join_request_status: JoinRequestStatus;
      compensation_pref: CompensationPref;
    };
  };
}
