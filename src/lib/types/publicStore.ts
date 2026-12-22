import type {
  VehicleModel,
  HeroActionCard,
  CampaignSettings,
  BranchLocation,
  RegionalRTOConfig,
  SocialLink,
  SiteContentConfig,
} from '@/lib/types/admin';

export interface PublicStoreData {
  version: string;
  lastUpdated: string;
  vehicles: VehicleModel[];
  heroCards: HeroActionCard[];
  campaigns: CampaignSettings;
  branches: BranchLocation[];
  rtoConfig: RegionalRTOConfig;
  socialLinks: SocialLink[];
  siteContent: SiteContentConfig;
}
