export type ReachSection =
  | "dashboard"
  | "radar"
  | "campaigns"
  | "content"
  | "distribution"
  | "leads"
  | "analytics"
  | "settings";

export type ReachCommunity = {
  id: string;
  name: string;
  url: string;
  platform: string;
  city_region: string | null;
  language: string | null;
  category: string | null;
  relevance_score: number;
  promotion_permission: boolean | null;
  distribution_method: "manual" | "official_api" | "unavailable";
  status: "discovered" | "pending_review" | "approved" | "rejected" | "paused";
  last_distributed_at: string | null;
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
