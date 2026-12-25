export type Profile = {
  id: string;
  display_name: string | null;
  role: 'user' | 'owner';
  created_at: string;
};

export type StudyRow = {
  id: string;
  user_id: string;
  title: string;
  company_name: string;
  sector: string;
  city: string;
  description: string;
  weights: Record<string, number>;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

export type StudyCompanyRow = {
  id?: string;
  study_id?: string;
  position: number;
  name: string;
  scores: Record<string, number>;
  comments: Record<string, string>;
  sources: Record<string, string>;
};

export type GeoObjectRow = {
  id: string;
  user_id: string;
  name: string;
  category: string;
  address: string;
  description: string;
  site: string;
  source_name: string;
  source_url: string;
  checked_at: string | null;
  lat: number;
  lon: number;
  status: 'unverified' | 'verified' | 'demo';
  visibility: 'private' | 'public';
  created_at: string;
  updated_at: string;
};

export type LeadRow = {
  id: string;
  name: string;
  company: string;
  email: string;
  topic: string;
  message: string;
  created_at: string;
};

export type DemoStudyRow = {
  id: string;
  slug: string;
  title: string;
  payload: {
    meta: { name: string; sector: string; city: string; description: string };
    companies: StudyCompanyRow[];
    weights: Record<string, number>;
  };
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile };
      studies: { Row: StudyRow };
      study_companies: { Row: StudyCompanyRow & { id: string; study_id: string } };
      geo_objects: { Row: GeoObjectRow };
      leads: { Row: LeadRow };
      demo_studies: { Row: DemoStudyRow };
    };
  };
}
