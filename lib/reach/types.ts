export type ReachSection =
  | "dashboard"
  | "radar"
  | "campaigns"
  | "content"
  | "distribution"
  | "leads"
  | "analytics"
  | "intelligence"
  | "settings";

export type ReachCommunity = {
  id: string;
  name: string;
  url: string;
  normalized_url?: string | null;
  platform: string;
  description?: string | null;
  city_region: string | null;
  language: string | null;
  category: string | null;
  target_audience?: string | null;
  relevance_score: number;
  relevance_component?: number | null;
  audience_component?: number | null;
  activity_component?: number | null;
  score_confidence?: number | null;
  community_rules?: string | null;
  promotion_permission: boolean | null;
  distribution_method: "manual" | "official_api" | "unavailable";
  status: "discovered" | "pending_review" | "approved" | "rejected" | "paused";
  last_distributed_at: string | null;
  archived_at?: string | null;
  discovery_source?: string | null;
  notes?: string | null;
};

export type ReachCampaign = {
  id: string;
  title: string;
  objective: string | null;
  target_audience: string | null;
  status: string;
  publish_at: string | null;
  created_at: string;
};
