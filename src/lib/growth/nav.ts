/**
 * The whole navigation tree: Main Module -> Submodule -> Page -> Sub-page.
 * The sidebar, top bar, breadcrumbs, search and every workspace read from here.
 */
export const BRAND = "SEO & Lead Manager";

/** How a sub-page is laid out. */
export type Kind =
  "overview" | "table" | "queue" | "detail" | "analytics" | "history" | "settings" | "evidence" | "reports";

export type SubPage = { id: string; name: string; kind: Kind; data: string };
export type Page = { id: string; name: string; about: string; data: string; subs: SubPage[] };
export type Submodule = { id: string; code: string; name: string; icon: string; pages: Page[] };
export type Module = {
  id: string;
  name: string;
  short: string;
  about: string;
  shared: boolean;
  subs: Submodule[];
};

const KINDS: Record<string, Kind> = {
  o: "overview",
  t: "table",
  q: "queue",
  d: "detail",
  a: "analytics",
  h: "history",
  s: "settings",
  e: "evidence",
  r: "reports",
};

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** [name, what it is for, dataset, "Sub-page:kind[:dataset] | ..."] */
type RawPage = [string, string, string, string];
type RawSub = [string, string, RawPage[]];

function build(prefix: string, raw: RawSub[]): Submodule[] {
  return raw.map(([name, icon, pages], i) => ({
    id: slug(name),
    code: prefix ? `${prefix}${i + 1}` : "",
    name,
    icon,
    pages: pages.map(([pn, about, data, subs]) => ({
      id: slug(pn),
      name: pn,
      about,
      data,
      subs: subs.split("|").map((s) => {
        const [sn = "", k = "o", d] = s.trim().split(":");
        return { id: slug(sn), name: sn, kind: KINDS[k] ?? "overview", data: d ?? data };
      }),
    })),
  }));
}

const SEO: RawSub[] = [
  ["Global Market & Search Intelligence", "Globe", [
    ["Market Overview", "Search demand and market size across every country you operate in.", "market", "Global Snapshot:o|Regional Breakdown:a|Demand Trends:a|Market Reports:r"],
    ["Country Explorer", "Compare countries by demand, competition and opportunity.", "market", "Country List:t|Country Details:d|Search Demand:a|Competition Landscape:a|Country History:h"],
    ["Language Explorer", "See which languages your buyers search in, country by country.", "language", "Language List:t|Language Details:d|Country Coverage:a|Language History:h"],
    ["Search Trend Monitor", "Rising and falling search topics, watched continuously.", "trend", "Trend Overview:o|Rising Topics:t|Trend Details:d|Seasonality:a|Alert Settings:s"],
    ["Market Opportunity Queue", "Market openings found by the AI, waiting for your decision.", "opportunity", "Pending Opportunities:q|Opportunity Details:d|Scoring Evidence:e|Review History:h"],
  ]],
  ["Buyer Keyword Intelligence", "KeyRound", [
    ["Keyword Discovery", "New keywords your buyers use, found across markets and languages.", "keyword", "Keyword Overview:o|Keyword Results:t|Keyword Details:d|Search Intent Details:a|Country & Language Breakdown:a|Keyword History:h|Related Opportunities:t:opportunity"],
    ["Buyer Intent Analyzer", "Separates people who are ready to buy from people who are only reading.", "keyword", "Intent Overview:o|Intent Classification:t|Intent Details:d|Funnel Stage Analytics:a|Intent Rules:s"],
    ["Keyword Clustering", "Groups related keywords into topics one page can own.", "cluster", "Cluster Overview:o|Cluster List:t|Cluster Details:d|Topic Map:a|Clustering Configuration:s"],
    ["Purchase Keyword Research", "Keywords that signal a purchase decision, with their commercial value.", "keyword", "Purchase Keyword Overview:o|Purchase Keywords:t|Keyword Details:d|Commercial Value Analytics:a|Research History:h"],
    ["Trending Keyword Monitor", "Keywords gaining search volume right now.", "trend", "Trending Overview:o|Rising Keywords:t|Trend Details:d|Trend History:h|Alert Settings:s"],
    ["Keyword Opportunity Score", "One score per keyword: demand, intent, difficulty and value combined.", "keyword", "Score Overview:o|Scored Keywords:t|Score Breakdown:d|Scoring Evidence:e|Scoring Configuration:s"],
  ]],
  ["Competitor & SERP Intelligence", "Swords", [
    ["Competitor Discovery", "Finds who actually competes with you in each market.", "competitor", "Discovery Overview:o|Discovered Competitors:t|Competitor Profile:d|Discovery History:h"],
    ["Domain Intelligence", "Authority, traffic and best pages of any competitor domain.", "competitor", "Domain Overview:o|Domain Details:d|Top Pages:t:landing|Traffic Analytics:a|Domain History:h"],
    ["Keyword Gap Analyzer", "Keywords competitors rank for and you do not.", "gap", "Gap Overview:o|Missing Keywords:t|Shared Keywords:t|Gap Details:d|Gap Reports:r"],
    ["SERP Intelligence", "Who holds each results page, and which features appear on it.", "serp", "SERP Overview:o|Ranking Results:t|SERP Details:d|SERP Feature Analytics:a|Ranking History:h"],
    ["Competitor Change Monitor", "New pages, price changes and ranking moves by competitors.", "change", "Change Overview:o|Detected Changes:t|Change Details:d|Change Evidence:e|Monitoring Settings:s"],
  ]],
  ["Technical SEO & Indexing", "Wrench", [
    ["Crawl Overview", "What the crawler found on your sites, and how healthy it is.", "crawl", "Crawl Summary:o|Crawled URLs:t|URL Details:d|Crawl Analytics:a|Crawl History:h"],
    ["SEO Issue Center", "Every technical problem in one place, ordered by impact.", "issue", "Issue Overview:o|Open Issues:t|Issue Details:d|Affected URL Evidence:e|Resolution History:h"],
    ["Indexing Monitor", "Which pages search engines have indexed, and which they left out.", "indexing", "Indexing Overview:o|Indexed Pages:t|Excluded Pages:t|Coverage Analytics:a|Indexing History:h"],
    ["Performance & Core Web Vitals", "Loading speed and page experience, per page and device.", "vitals", "Performance Overview:o|Page Performance:t|Page Details:d|Vitals Analytics:a|Performance History:h"],
    ["Schema & Structured Data", "Structured data on your pages and whether it is valid.", "schema", "Schema Overview:o|Markup Inventory:t|Validation Details:d|Rich Result Analytics:a"],
    ["Sitemap & Crawl Control", "Sitemaps and the rules that tell crawlers where to go.", "sitemap", "Sitemap Overview:o|Sitemap Files:t|Robots & Crawl Rules:s|Submission History:h"],
    ["Redirect Management", "Redirect rules, chains and loops.", "redirect", "Redirect Overview:o|Redirect Rules:t|Redirect Chains:t|Rule Details:d|Change History:h"],
  ]],
  ["Content & Landing Page Intelligence", "FileText", [
    ["Content Opportunity Finder", "Topics buyers search for that you have no page for yet.", "content", "Opportunity Overview:o|Content Gaps:t|Opportunity Details:d|Supporting Evidence:e"],
    ["AI Content Studio", "Briefs and drafts prepared by the AI for your review.", "content", "Studio Overview:o|Drafts:t|Draft Preview:d|Brief Configuration:s|Generation History:h"],
    ["On-Page SEO Optimizer", "Page-by-page recommendations for titles, headings and copy.", "onpage", "Optimization Overview:o|Page Recommendations:t|Page Details:d|Optimization History:h"],
    ["Landing Page Intelligence", "How each landing page attracts and converts visitors.", "landing", "Landing Page Overview:o|Landing Pages:t|Page Details:d|Conversion Analytics:a"],
    ["Content Refresh Center", "Pages losing traffic that are worth updating.", "content", "Refresh Overview:o|Decaying Content:t|Refresh Details:d|Refresh History:h"],
    ["Publishing & Optimization Queue", "Content and changes waiting for approval before they go live.", "content", "Pending Approval:q|Scheduled:t|Item Preview:d|Publishing History:h|Publishing Settings:s"],
  ]],
  ["Global & Multilingual SEO", "Languages", [
    ["Country Targeting", "Which countries each site and section is aimed at.", "locale", "Targeting Overview:o|Target Countries:t|Country Details:d|Targeting Configuration:s"],
    ["Language Management", "Languages you publish in and how complete each one is.", "locale", "Language Overview:o|Managed Languages:t|Translation Status:a|Language Settings:s"],
    ["Localized Keyword Map", "The right keyword for each page in each language.", "keyword", "Map Overview:o|Localized Keywords:t|Keyword Details:d|Coverage Analytics:a"],
    ["International SEO Validator", "Checks language tags and country signals for mistakes.", "issue", "Validation Overview:o|Hreflang Issues:t|Issue Details:d|Validation Evidence:e|Validation History:h"],
    ["Regional Performance", "Organic results compared region by region.", "market", "Regional Overview:o|Region Comparison:a|Country Details:d|Performance Reports:r"],
  ]],
  ["AI Search & Brand Visibility", "Sparkles", [
    ["AI Search Overview", "How often AI assistants mention and recommend your brand.", "aisearch", "Visibility Summary:o|Engine Breakdown:a|Visibility Trends:a|Visibility Reports:r"],
    ["Prompt & Question Intelligence", "The questions buyers ask AI assistants in your category.", "aisearch", "Prompt Overview:o|Tracked Prompts:t|Prompt Details:d|Answer Evidence:e|Prompt History:h"],
    ["Brand Mentions & Citations", "Where your brand is named and which sources are cited.", "mention", "Mention Overview:o|Mentions:t|Citation Sources:t|Mention Evidence:e|Sentiment Analytics:a"],
    ["AI Competitor Visibility", "Your share of AI answers compared with competitors.", "competitor", "Competitor Overview:o|Share of Voice:a|Competitor Details:d|Visibility History:h"],
    ["AI Referral Intelligence", "Visits and leads arriving from AI assistants.", "referral", "Referral Overview:o|Referral Sessions:t|Landing Page Analytics:a|Referral Reports:r"],
  ]],
  ["SEO Lead & Revenue Attribution", "TrendingUp", [
    ["Organic Lead Overview", "Leads that came from organic search, and where they started.", "attribution", "Lead Summary:o|Lead Sources:a|Organic Leads:t:lead|Lead Reports:r"],
    ["Landing Page Conversion", "Which pages turn visitors into leads.", "landing", "Conversion Overview:o|Page Conversions:t|Page Details:d|Funnel Analytics:a"],
    ["Lead Quality Analysis", "How good organic leads are, not only how many.", "lead", "Quality Overview:o|Quality Segments:a|Lead Details:d|Quality History:h"],
    ["Keyword-to-Lead Attribution", "Traces each lead back to the keyword that brought it.", "attribution", "Attribution Overview:o|Keyword Attribution:t|Attribution Path Details:d|Attribution Evidence:e"],
    ["Client & Revenue Attribution", "Clients and revenue won through organic search.", "attribution", "Revenue Overview:o|Client Attribution:t|Client Details:d|Revenue Analytics:a"],
    ["SEO ROI & Growth Report", "Return on SEO spend and growth over time.", "attribution", "ROI Overview:o|Growth Analytics:a|Reports:r|Report Settings:s"],
  ]],
  ["Advanced SEO Intelligence", "BrainCircuit", [
    ["Keyword Cannibalization & Decay Intelligence", "Pages competing for the same keyword, and rankings that are slipping.", "cannibal", "Cannibalization Overview:o|Conflicting Keywords:t|Decaying Keywords:t|Conflict Details:d|Resolution History:h"],
    ["Backlink Profile Intelligence", "Who links to you, how strong those links are, and what changed.", "backlink", "Backlink Overview:o|Referring Domains:t|Link Details:d|Anchor & Authority Analytics:a|Link History:h"],
    ["Internal Link Opportunity Intelligence", "Links between your own pages that would lift rankings.", "ilink", "Opportunity Overview:o|Link Opportunities:q|Opportunity Details:d|Link Graph Analytics:a"],
  ]],
];

const LEADS: RawSub[] = [
  ["Global Business Discovery", "Building2", [
    ["Business Discovery Overview", "Companies discovered worldwide and how coverage is growing.", "company", "Discovery Summary:o|Regional Coverage:a|Discovery Activity:h|Discovery Reports:r"],
    ["Global Company Search", "Search companies by country, industry, size and technology.", "company", "Search Results:t|Company Preview:d|Saved Filters:s|Search History:h"],
    ["Industry Explorer", "Browse industries and see where each one is concentrated.", "industry", "Industry Overview:o|Industry List:t|Industry Details:d|Regional Analytics:a"],
    ["Company Profile", "Everything known about one company, with its sources.", "company", "Profile Summary:d|Growth Analytics:a|Source Evidence:e|Profile History:h"],
    ["Saved Company Lists", "Lists of companies you have saved for outreach or review.", "list", "Lists:t|List Details:d|Sharing Settings:s|List History:h"],
  ]],
  ["Market Opportunity Intelligence", "Radar", [
    ["Market Opportunity Overview", "Where demand for what you sell is rising.", "opportunity", "Opportunity Summary:o|Regional Analytics:a|Opportunity Reports:r"],
    ["Industry Demand Signals", "Signs that an industry is starting to buy.", "signal", "Demand Overview:o|Demand Signals:t|Signal Details:d|Signal Evidence:e|Signal History:h"],
    ["Business Expansion Signals", "Funding, hiring and new offices that point to growth.", "signal", "Expansion Overview:o|Expansion Signals:t|Signal Details:d|Signal Evidence:e"],
    ["Technology Adoption Signals", "Companies adopting or replacing relevant technology.", "signal", "Adoption Overview:o|Technology Signals:t|Signal Details:d|Adoption Analytics:a"],
    ["Opportunity Scoring", "Ranks every opportunity by how likely it is to become revenue.", "opportunity", "Score Overview:o|Scored Opportunities:t|Score Breakdown:d|Scoring Configuration:s|Scoring History:h"],
  ]],
  ["Automated Prospect Discovery", "ScanSearch", [
    ["Prospect Discovery Overview", "Prospects found automatically, by source and by day.", "prospect", "Discovery Summary:o|Source Performance:a|Discovery Activity:h"],
    ["Source Explorer", "The places prospects are found, and how good each one is.", "source", "Source List:t|Source Details:d|Source Configuration:s|Run History:h"],
    ["Website Prospect Extraction", "Prospects read directly from company websites.", "prospect", "Extraction Overview:o|Extracted Prospects:t|Extraction Details:d|Extraction Evidence:e|Extraction Settings:s"],
    ["Prospect Review Queue", "Prospects waiting for a person to approve or reject them.", "prospect", "Pending Prospects:q|Prospect Details:d|Company Information:d:company|Source Evidence:e|Verification Details:d:contact|Review History:h"],
    ["Source Evidence & History", "Proof of where every record came from, kept over time.", "source", "Evidence Library:e|Evidence Details:d|Source Timeline:h"],
  ]],
  ["Decision Maker Intelligence", "UserRoundSearch", [
    ["Decision Maker Search", "Find the people who decide, by role, seniority and company.", "person", "Search Results:t|Person Details:d|Search History:h"],
    ["Organization Mapping", "How a company is organised and who reports to whom.", "person", "Organization Overview:o|Department Breakdown:a|Reporting Lines:t|Mapping Evidence:e"],
    ["Role Verification", "Confirms that a person still holds the role on record.", "person", "Verification Queue:q|Verification Details:d|Verification Evidence:e|Verification History:h"],
    ["Buying Committee", "The group of people involved in one buying decision.", "person", "Committee Overview:o|Committee Members:t|Member Details:d|Influence Analytics:a"],
  ]],
  ["Contact Verification & Enrichment", "BadgeCheck", [
    ["Contact Verification Overview", "How much of your contact data is verified and usable.", "contact", "Verification Summary:o|Verification Analytics:a|Verification Reports:r"],
    ["Email Verification", "Checks each email address before anyone writes to it.", "contact", "Email Overview:o|Verified Emails:t|Email Details:d|Verification History:h"],
    ["Phone & Company Enrichment", "Adds phone numbers and company facts to each record.", "contact", "Enrichment Overview:o|Enriched Records:t|Record Details:d|Provider Settings:s"],
    ["Data Enrichment", "Fills missing fields from trusted sources.", "contact", "Enrichment Summary:o|Enrichment Jobs:t:job|Field Coverage:a|Enrichment Rules:s"],
    ["Data Freshness & Source History", "How old each record is and where it was last confirmed.", "contact", "Freshness Overview:o|Stale Records:t|Source History:h|Refresh Settings:s"],
  ]],
  ["Buyer Intent & Lead Qualification", "Target", [
    ["Buyer Intent Overview", "Accounts showing buying behaviour right now.", "signal", "Intent Summary:o|Intent Analytics:a|Intent Reports:r"],
    ["Intent Signal Monitor", "A live feed of buying signals as they are detected.", "signal", "Live Signals:t|Signal Details:d|Signal Evidence:e|Monitor Settings:s"],
    ["Signal Timeline", "Every signal for an account, in order.", "signal", "Signal Timeline:h|Account Activity:t|Signal Details:d"],
    ["ICP Fit Scoring", "How closely each account matches your ideal customer.", "lead", "Fit Overview:o|Scored Accounts:t|Fit Breakdown:d|ICP Configuration:s"],
    ["Buying Readiness", "Which accounts are ready for a conversation.", "lead", "Readiness Overview:o|Ready Accounts:t|Readiness Details:d|Readiness Analytics:a"],
    ["Lead Qualification Queue", "Leads waiting to be qualified or declined.", "lead", "Pending Leads:q|Lead Details:d|Qualification Evidence:e|Qualification Rules:s|Review History:h"],
  ]],
  ["Lead Intelligence Database", "Database", [
    ["Lead Database Overview", "The size, growth and quality of your lead database.", "lead", "Database Summary:o|Growth Analytics:a|Data Quality:a|Database Reports:r"],
    ["All Leads", "Every lead, searchable and filterable.", "lead", "Lead List:t|Lead Preview:d|Saved Views:s|List Activity:h"],
    ["Lead Profile", "One lead in full: person, company, intent and sources.", "lead", "Profile Summary:d|Company Information:d:company|Intent & Activity:h|Source Evidence:e"],
    ["Duplicate Management", "Finds records that are the same lead and merges them.", "duplicate", "Duplicate Overview:o|Duplicate Groups:q|Merge Details:d|Merge History:h|Matching Rules:s"],
    ["Lead Segmentation", "Groups leads by rules so teams work the right ones.", "segment", "Segment Overview:o|Segments:t|Segment Details:d|Segment Rules:s"],
    ["Export & API Management", "Exports and programmatic access to lead data.", "export", "Exports:t|API Keys:t:apikey|Usage Analytics:a|Export History:h|Access Settings:s"],
  ]],
];

const OPS: RawSub[] = [
  ["System Health & Operations", "Activity", [
    ["System Overview", "The health of the whole system at a glance.", "integration", "Health Summary:o|Service Status:t|Performance Analytics:a"],
    ["AI Agent Status", "What each AI agent is doing and how well.", "agent", "Agent Overview:o|Agents:t|Agent Details:d|Agent Activity:h"],
    ["Automation Monitoring", "Scheduled automations and whether they ran on time.", "automation", "Automation Overview:o|Automations:t|Automation Details:d|Schedule Settings:s"],
    ["Job Execution History", "Every job that ran, with its result and duration.", "job", "Job History:t|Job Details:d|Execution Analytics:a"],
    ["Integration Health", "Connections to outside services and their reliability.", "integration", "Integration Overview:o|Integrations:t|Integration Details:d|Health History:h|Connection Settings:s"],
    ["Error & Alert Center", "Errors and alerts that need attention.", "alert", "Active Alerts:t|Alert Details:d|Alert Evidence:e|Alert History:h|Alert Rules:s"],
    ["Cost Monitoring", "What the system costs to run, by service.", "cost", "Cost Overview:o|Cost Breakdown:a|Service Costs:t|Budget Settings:s|Cost Reports:r"],
    ["Audit History", "A complete record of who did what, and when.", "audit", "Audit Log:t|Event Details:d|Export & Reports:r"],
  ]],
];

export const MODULES: Module[] = [
  {
    id: "seo",
    name: "Global SEO & Revenue Intelligence",
    short: "SEO & Revenue",
    about: "Find demand in every market, win the search results, and trace organic search to revenue.",
    shared: false,
    subs: build("A", SEO),
  },
  {
    id: "leads",
    name: "Autonomous Global Lead Generation",
    short: "Lead Generation",
    about: "Discover companies, find decision makers, verify contacts and qualify leads automatically.",
    shared: false,
    subs: build("B", LEADS),
  },
  {
    id: "ops",
    name: "System Health & Operations",
    short: "System Health",
    about: "Agents, automations, integrations, alerts, costs and the audit trail for both modules.",
    shared: true,
    subs: build("", OPS),
  },
];

export const MAIN_MODULES = MODULES.filter((m) => !m.shared);

export type Place = { m: string; s: string; p: string; v: string };
export type Found = { module: Module; sub: Submodule; page: Page; view: SubPage };

/** Fills in the first submodule, page and sub-page for whatever is left out. */
export function place(m: string, s?: string, p?: string, v?: string): Place {
  const module = MODULES.find((x) => x.id === m) ?? MODULES[0]!;
  const sub = module.subs.find((x) => x.id === s) ?? module.subs[0]!;
  const page = sub.pages.find((x) => x.id === p) ?? sub.pages[0]!;
  const view = page.subs.find((x) => x.id === v) ?? page.subs[0]!;
  return { m: module.id, s: sub.id, p: page.id, v: view.id };
}

/** The exact place a URL names, or nothing when any part of it does not exist. */
export function find(at: Place): Found | undefined {
  const module = MODULES.find((x) => x.id === at.m);
  const sub = module?.subs.find((x) => x.id === at.s);
  const page = sub?.pages.find((x) => x.id === at.p);
  const view = page?.subs.find((x) => x.id === at.v);
  return module && sub && page && view ? { module, sub, page, view } : undefined;
}

/** Every page, flat, for search. */
export const ALL_PAGES = MODULES.flatMap((module) =>
  module.subs.flatMap((sub) => sub.pages.map((page) => ({ module, sub, page }))),
);
