import activity from "@/assets/icon-activity.webp.asset.json";
import badgeCheck from "@/assets/icon-badge-check.webp.asset.json";
import brainCircuit from "@/assets/icon-brain-circuit.webp.asset.json";
import building from "@/assets/icon-building.webp.asset.json";
import database from "@/assets/icon-database.webp.asset.json";
import fileText from "@/assets/icon-file-text.webp.asset.json";
import globe from "@/assets/icon-globe.webp.asset.json";
import keyRound from "@/assets/icon-key-round.webp.asset.json";
import languages from "@/assets/icon-languages.webp.asset.json";
import radar from "@/assets/icon-radar.webp.asset.json";
import scanSearch from "@/assets/icon-scan-search.webp.asset.json";
import sparkles from "@/assets/icon-sparkles.webp.asset.json";
import swords from "@/assets/icon-swords.webp.asset.json";
import target from "@/assets/icon-target.webp.asset.json";
import trendingUp from "@/assets/icon-trending-up.webp.asset.json";
import userSearch from "@/assets/icon-user-search.webp.asset.json";
import wrench from "@/assets/icon-wrench.webp.asset.json";

/** The 3D icon of each submodule, keyed by the icon name in nav.ts. */
const ICONS: Record<string, string> = {
  Globe: globe.url,
  KeyRound: keyRound.url,
  Swords: swords.url,
  Wrench: wrench.url,
  FileText: fileText.url,
  Languages: languages.url,
  Sparkles: sparkles.url,
  TrendingUp: trendingUp.url,
  BrainCircuit: brainCircuit.url,
  Building2: building.url,
  Radar: radar.url,
  ScanSearch: scanSearch.url,
  UserRoundSearch: userSearch.url,
  BadgeCheck: badgeCheck.url,
  Target: target.url,
  Database: database.url,
  Activity: activity.url,
};

export const iconOf = (name: string) => ICONS[name] ?? globe.url;
