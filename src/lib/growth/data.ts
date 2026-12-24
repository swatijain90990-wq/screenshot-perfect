/**
 * Sample records for the design. Everything is generated from a seed, so the same page
 * always shows the same rows on the server and in the browser. No real data lives here.
 */
const POOLS: Record<string, string[]> = {
  country: ["India", "United Arab Emirates", "United States", "United Kingdom", "Saudi Arabia", "Germany", "Indonesia", "Brazil", "Nigeria", "Australia", "Singapore", "South Africa", "Canada", "Mexico", "France", "Kenya"],
  lang: ["English", "Hindi", "Arabic", "Spanish", "Portuguese", "German", "French", "Indonesian", "Gujarati", "Tamil", "Swahili", "Bengali"],
  kw: ["billing software for small business", "best school management software", "restaurant pos system price", "hotel management software", "buy inventory software", "crm for real estate agents", "pharmacy software with gst", "erp for manufacturing", "salon appointment app", "gym management system cost", "hospital management software", "custom software development company", "e-commerce website builder", "payroll software for startups", "logistics software pricing", "pos software free trial"],
  topic: ["Billing & invoicing", "School ERP", "Restaurant POS", "Hotel management", "Inventory control", "Real estate CRM", "Pharmacy retail", "Manufacturing ERP", "Salon & spa booking", "Gym memberships", "Hospital systems", "Logistics tracking", "Payroll & HR", "E-commerce stores"],
  domain: ["zohobooks.example", "tallyprime.example", "busyaccounting.example", "vyaparapp.example", "marg-erp.example", "odoo-partners.example", "freshworks.example", "petpooja.example", "khatabook.example", "g2-reviews.example", "softwaresuggest.example", "capterra-list.example", "techjury.example", "retailtech-news.example"],
  url: ["/billing-software", "/school-management-software", "/restaurant-pos", "/hotel-management-software", "/inventory-software", "/real-estate-crm", "/pharmacy-software", "/manufacturing-erp", "/pricing", "/ae/billing-software", "/uk/pos-system", "/blog/pos-vs-billing", "/blog/school-erp-guide", "/demo", "/in/hi/billing-software", "/compare/tally-alternative"],
  company: ["Al Noor Retail Group", "Greenfield Schools Trust", "Spice Route Restaurants", "Meridian Hospitality", "Kiran Pharma Stores", "Apex Logistics", "BlueOak Realty", "Sunrise Clinics", "Vertex Manufacturing", "Lotus Wellness Studios", "Harbor Freight Lines", "Citadel Builders", "Nova Diagnostics", "Zenith Fitness", "Pearl Jewellers", "Oakwood Academy"],
  person: ["Aisha Rahman", "Rohan Mehta", "Fatima Al Zahra", "Daniel Okafor", "Priya Nair", "Carlos Mendes", "Sara Lindqvist", "Imran Sheikh", "Neha Kapoor", "James Whitfield", "Lina Haddad", "Vikram Desai", "Grace Mwangi", "Tomás Herrera", "Anika Bose", "Omar Farouk"],
  role: ["Chief Executive Officer", "Chief Technology Officer", "Head of Operations", "IT Director", "Finance Director", "Procurement Manager", "Managing Director", "Head of Digital", "Operations Manager", "Chief Financial Officer"],
  industry: ["Retail", "Education", "Restaurants", "Hospitality", "Healthcare", "Logistics", "Real estate", "Manufacturing", "Wellness", "Construction", "Pharmacy", "Jewellery"],
  agent: ["Market Scout", "Keyword Analyst", "SERP Watcher", "Crawl Agent", "Content Writer", "Attribution Analyst", "Company Finder", "Prospect Extractor", "Role Verifier", "Contact Enricher", "Intent Listener", "Lead Qualifier"],
  integration: ["Search Console", "Web analytics", "SERP data provider", "Keyword data provider", "CRM", "Email verification", "Company data provider", "AI model gateway", "Crawl cluster", "Data warehouse"],
  when: ["2 min ago", "9 min ago", "24 min ago", "1 h ago", "3 h ago", "6 h ago", "Yesterday", "2 days ago", "4 days ago", "Last week", "2 weeks ago", "Last month"],
};

const MOD = "SEO & Revenue/Lead Generation/Shared";

type RawSet = { one: string; many: string; cols: string; kpis: string };

const RAW: Record<string, RawSet> = {
  market: { one: "market", many: "markets", cols: "Country:country|Monthly searches:n:40000:4000000|Growth:chg|Competition:score|Opportunity:score|Status:b:Active/Watching/New", kpis: "Markets tracked:n:38:64|Monthly search demand:n:20000000:90000000|Avg. opportunity score:score|Markets growing:pct" },
  language: { one: "language", many: "languages", cols: "Language:lang|Countries:n:1:28|Monthly searches:n:30000:3000000|Share of demand:pct|Content coverage:score|Status:b:Active/Planned/Watching", kpis: "Languages tracked:n:18:42|Languages published:n:6:14|Avg. content coverage:score|Uncovered demand:pct" },
  trend: { one: "trend", many: "trends", cols: "Topic:topic|Region:country|Momentum:score|Monthly searches:n:2000:400000|Change:chg|Status:b:Rising/Stable/Falling", kpis: "Topics watched:n:400:2400|Rising this week:n:20:180|Avg. momentum:score|Alerts raised:n:2:30" },
  opportunity: { one: "opportunity", many: "opportunities", cols: "Opportunity:topic|Market:country|Type:p:New market/Keyword cluster/Industry demand/Competitor gap|Score:score|Est. value:money:8000:400000|Status:b:Pending/Approved/Rejected", kpis: "Open opportunities:n:40:320|Est. pipeline value:money:400000:6000000|Avg. score:score|Approved this month:n:6:60" },
  keyword: { one: "keyword", many: "keywords", cols: "Keyword:kw|Intent:b:Transactional/Commercial/Informational/Navigational|Monthly searches:n:300:90000|Difficulty:score|CPC:money:1:38|Opportunity:score|Country:country", kpis: "Keywords tracked:n:12000:90000|Buyer-intent share:pct|Avg. opportunity score:score|New this week:n:60:900" },
  cluster: { one: "cluster", many: "clusters", cols: "Cluster:topic|Keywords:n:8:240|Monthly searches:n:4000:600000|Main intent:p:Transactional/Commercial/Informational|Coverage:score|Status:b:Covered/Partial/Uncovered", kpis: "Clusters:n:120:900|Keywords grouped:n:8000:60000|Avg. coverage:score|Uncovered clusters:n:8:90" },
  competitor: { one: "competitor", many: "competitors", cols: "Domain:domain|Authority:score|Organic keywords:n:800:90000|Monthly traffic:n:5000:2000000|Overlap:pct|Trend:chg", kpis: "Competitors tracked:n:24:140|Avg. keyword overlap:pct|Your share of voice:pct|New this month:n:1:12" },
  gap: { one: "keyword gap", many: "keyword gaps", cols: "Keyword:kw|Monthly searches:n:300:90000|Your position:p:Not ranking/71/52/38/24|Best competitor:domain|Their position:n:1:9|Opportunity:score", kpis: "Missing keywords:n:400:6000|Shared keywords:n:900:9000|Searches you miss:n:200000:4000000|Quick wins:n:20:260" },
  serp: { one: "result page", many: "result pages", cols: "Keyword:kw|Country:country|Your position:n:1:40|Change:chg|Top result:domain|Features:p:Featured snippet/People also ask/Local pack/AI overview/Video|Status:b:Winning/Contested/Losing", kpis: "Result pages tracked:n:4000:40000|In top 3:pct|Avg. position:n:6:24|Features won:n:40:600" },
  change: { one: "change", many: "changes", cols: "Change:t:New landing page/Pricing page updated/Title rewritten/New backlinks gained/Ranking jump/New content hub/Schema added|Competitor:domain|Impact:b:High/Medium/Low|Detected:when|Status:b:New/Reviewed", kpis: "Changes this week:n:20:400|High impact:n:2:40|Competitors active:n:6:60|Awaiting review:n:1:40" },
  crawl: { one: "URL", many: "URLs", cols: "URL:url|Response:b:200 OK/301 Redirect/404 Not found/500 Error|Depth:n:1:7|Load time:ms:180:3200|Indexable:b:Yes/No|Last crawled:when", kpis: "URLs crawled:n:20000:400000|Healthy pages:pct|Avg. load time:ms:400:1900|Crawl errors:n:12:900" },
  issue: { one: "issue", many: "issues", cols: "Issue:t:Missing meta description/Duplicate title tags/Broken internal links/Slow server response/Missing hreflang return tag/Images without alt text/Redirect chain/Non-canonical page in sitemap/Mixed content/Orphan pages|Severity:b:Critical/High/Medium/Low|Affected URLs:n:1:900|Category:p:Content/Links/Performance/International/Indexing|Detected:when|Status:b:Open/In progress/Resolved", kpis: "Open issues:n:40:900|Critical:n:0:24|Site health score:score|Resolved this week:n:10:240" },
  indexing: { one: "page", many: "pages", cols: "URL:url|State:b:Indexed/Excluded/Discovered/Crawled not indexed|Reason:p:None/Duplicate/Noindex tag/Soft 404/Blocked by robots|Last checked:when|Impressions:n:0:40000", kpis: "Indexed pages:n:8000:200000|Index coverage:pct|Excluded pages:n:200:9000|Newly indexed:n:20:900" },
  vitals: { one: "page", many: "pages", cols: "URL:url|LCP:ms:900:5200|INP:ms:60:520|CLS:p:0.02/0.05/0.11/0.18/0.27|Device:p:Mobile/Desktop|Rating:b:Good/Needs work/Poor", kpis: "Pages passing:pct|Avg. LCP:ms:1200:3400|Avg. INP:ms:90:380|Poor pages:n:8:600" },
  schema: { one: "markup", many: "markup items", cols: "URL:url|Schema type:p:Product/Organization/FAQ/Article/Breadcrumb/SoftwareApplication|Validity:b:Valid/Warnings/Invalid|Rich result:b:Eligible/Not eligible|Errors:n:0:9", kpis: "Pages with markup:pct|Valid items:n:2000:60000|Rich result eligible:pct|Errors:n:4:400" },
  sitemap: { one: "sitemap", many: "sitemaps", cols: "Sitemap:t:sitemap-pages.xml/sitemap-products.xml/sitemap-blog.xml/sitemap-in.xml/sitemap-ae.xml/sitemap-uk.xml|URLs:n:40:9000|Indexed:pct|Last read:when|Status:b:Healthy/Warnings/Errors", kpis: "Sitemaps:n:6:40|URLs submitted:n:8000:200000|Indexed share:pct|Sitemaps with errors:n:0:6" },
  redirect: { one: "redirect", many: "redirects", cols: "Source:url|Target:url|Type:p:301/302/308|Hits:n:10:40000|Chain length:n:1:5|Status:b:Active/Loop/Broken", kpis: "Redirect rules:n:200:6000|Chains found:n:4:240|Loops:n:0:9|Broken targets:n:0:60" },
  content: { one: "content item", many: "content items", cols: "Title:t:Best billing software for small shops/School ERP buying guide/POS vs billing software/How to choose a hotel PMS/Inventory software pricing explained/CRM for real estate agents/Pharmacy software checklist/Restaurant POS features that matter|Type:p:Landing page/Blog article/Comparison page/Guide/Product page|Target keyword:kw|SEO score:score|Language:lang|Stage:b:Draft/In review/Approved/Published", kpis: "Content items:n:200:4000|Awaiting review:n:4:90|Avg. SEO score:score|Published this month:n:8:160" },
  onpage: { one: "recommendation", many: "recommendations", cols: "Page:url|Recommendation:p:Rewrite title/Add FAQ section/Improve headings/Add internal links/Expand thin copy/Compress images|Impact:b:High/Medium/Low|SEO score:score|Target keyword:kw|Status:b:Open/Applied/Dismissed", kpis: "Open recommendations:n:60:1800|High impact:n:8:240|Avg. page score:score|Applied this week:n:6:180" },
  landing: { one: "landing page", many: "landing pages", cols: "Landing page:url|Sessions:n:200:60000|Conversion rate:rate|Leads:n:2:900|Bounce rate:pct|Score:score", kpis: "Landing pages:n:60:900|Organic sessions:n:40000:900000|Avg. conversion rate:rate|Leads this month:n:200:6000" },
  locale: { one: "locale", many: "locales", cols: "Locale:t:en-IN/en-US/en-GB/ar-AE/hi-IN/es-MX/fr-FR/de-DE/pt-BR/id-ID|Country:country|Language:lang|Pages:n:20:4000|Translated:pct|Status:b:Live/In progress/Planned", kpis: "Countries targeted:n:12:48|Languages live:n:6:18|Pages localized:pct|Locales in progress:n:1:9" },
  aisearch: { one: "prompt", many: "prompts", cols: "Prompt:t:best billing software for a small shop/which school ERP is easiest to use/affordable restaurant POS in Dubai/top software companies in India/what CRM do real estate agents use/inventory app that works offline/hotel software with channel manager/who builds custom ERP software|Engine:p:ChatGPT/Gemini/Perplexity/Copilot/Claude|Brand mentioned:b:Yes/No|Position:n:1:8|Citations:n:0:12|Sentiment:b:Positive/Neutral/Negative", kpis: "Prompts tracked:n:200:4000|Brand mention rate:pct|Avg. position in answers:n:1:6|Citations earned:n:40:1800" },
  mention: { one: "mention", many: "mentions", cols: "Source:domain|Engine:p:ChatGPT/Gemini/Perplexity/Copilot/Claude|Mention type:p:Recommendation/Comparison/Citation/Passing mention|Sentiment:b:Positive/Neutral/Negative|Reach:n:200:400000|Seen:when", kpis: "Mentions this month:n:200:6000|Positive share:pct|Citing sources:n:40:900|Recommendations:n:20:900" },
  referral: { one: "referral", many: "referrals", cols: "Landing page:url|AI source:p:ChatGPT/Gemini/Perplexity/Copilot/Claude|Sessions:n:20:6000|Leads:n:0:140|Conversion rate:rate|Trend:chg", kpis: "AI referral sessions:n:2000:60000|Leads from AI:n:40:1200|Conversion rate:rate|Share of organic:pct" },
  attribution: { one: "attribution", many: "attributions", cols: "Keyword:kw|Leads:n:4:600|Qualified:n:1:240|Clients:n:0:60|Revenue:money:2000:480000|ROI:p:2.1x/3.4x/4.8x/6.2x/7.9x|Trend:chg", kpis: "Organic leads:n:400:9000|Qualified share:pct|Attributed revenue:money:200000:6000000|Clients won:n:12:400" },
  cannibal: { one: "conflict", many: "conflicts", cols: "Keyword:kw|Competing pages:n:2:6|Best position:n:3:30|Traffic lost:n:40:6000|Type:b:Cannibalization/Decay|Status:b:Open/Planned/Resolved", kpis: "Conflicting keywords:n:20:600|Decaying keywords:n:40:900|Traffic at risk:n:2000:90000|Resolved this month:n:4:120" },
  backlink: { one: "referring domain", many: "referring domains", cols: "Referring domain:domain|Authority:score|Links:n:1:400|Top anchor:kw|Type:p:Follow/Nofollow/Sponsored|First seen:when|Status:b:Active/Lost/New", kpis: "Referring domains:n:400:9000|Total backlinks:n:4000:200000|Avg. authority:score|Lost this month:n:2:120" },
  ilink: { one: "link opportunity", many: "link opportunities", cols: "Source page:url|Target page:url|Suggested anchor:kw|Expected lift:score|Status:b:Pending/Approved/Rejected", kpis: "Opportunities:n:60:2400|Orphan pages:n:2:120|Avg. expected lift:score|Applied this month:n:8:300" },
  company: { one: "company", many: "companies", cols: "Company:company|Industry:industry|Country:country|Employees:n:12:18000|Revenue:money:400000:900000000|ICP fit:score|Status:b:New/Enriched/In list", kpis: "Companies discovered:n:200000:4000000|Countries covered:n:40:140|Avg. ICP fit:score|New this week:n:2000:60000" },
  industry: { one: "industry", many: "industries", cols: "Industry:industry|Companies:n:1200:480000|Top country:country|Growth:chg|Demand:score|Status:b:Priority/Watching/Low", kpis: "Industries mapped:n:40:240|Priority industries:n:4:24|Avg. demand score:score|Growing industries:pct" },
  list: { one: "list", many: "lists", cols: "List:t:Retail chains in UAE/Clinics using legacy billing/Schools hiring IT staff/Series A logistics startups/Hotels without booking engine/Manufacturers in Gujarat|Companies:n:18:2400|Avg. ICP fit:score|Owner:person|Updated:when|Sharing:b:Private/Team/Everyone", kpis: "Saved lists:n:8:120|Companies saved:n:400:40000|Avg. ICP fit:score|Shared lists:n:2:40" },
  signal: { one: "signal", many: "signals", cols: "Signal:t:Hiring software engineers/Opened new office/Raised funding/Searching for ERP vendors/Replaced billing system/Visited pricing page/Published RFP/New CTO appointed|Company:company|Type:p:Hiring/Expansion/Funding/Technology/Research|Strength:score|Detected:when|Status:b:New/Confirmed/Expired", kpis: "Signals this week:n:400:9000|Accounts with signals:n:200:4000|Avg. strength:score|High-strength signals:n:20:900" },
  prospect: { one: "prospect", many: "prospects", cols: "Prospect:person|Company:company|Role:role|Source:p:Company website/Business registry/Industry directory/News article/Job board|Confidence:score|Found:when|Status:b:Pending/Approved/Rejected", kpis: "Prospects found:n:4000:90000|Awaiting review:n:20:900|Avg. confidence:score|Approved this week:n:200:4000" },
  source: { one: "source", many: "sources", cols: "Source:t:Company websites/Business registries/Industry directories/News & press/Job boards/Trade associations/Public tenders/Partner feeds|Type:p:Web/Registry/Directory/News/Feed|Records:n:2000:900000|Quality:score|Last run:when|Status:b:Healthy/Degraded/Paused", kpis: "Active sources:n:12:90|Records collected:n:400000:9000000|Avg. quality:score|Sources degraded:n:0:6" },
  person: { one: "person", many: "people", cols: "Name:person|Title:role|Company:company|Seniority:p:C-level/VP/Director/Manager|Influence:score|Role check:b:Verified/Pending/Unverified|Country:country", kpis: "Decision makers:n:20000:400000|Roles verified:pct|Avg. committee size:n:3:9|Verified this week:n:400:9000" },
  contact: { one: "contact", many: "contacts", cols: "Contact:person|Company:company|Email:b:Valid/Risky/Invalid/Unknown|Phone:b:Verified/Unverified|Completeness:score|Last confirmed:when|Source:p:Company website/Business registry/Data provider/News article", kpis: "Contacts:n:40000:900000|Verified emails:pct|Avg. completeness:score|Stale records:n:400:20000" },
  lead: { one: "lead", many: "leads", cols: "Lead:person|Company:company|Score:score|Stage:b:New/Qualified/Ready/Nurture/Disqualified|Intent:b:High/Medium/Low|Country:country|Updated:when", kpis: "Total leads:n:20000:400000|Qualified share:pct|Avg. lead score:score|Ready to contact:n:200:6000" },
  duplicate: { one: "duplicate group", many: "duplicate groups", cols: "Record group:company|Records:n:2:6|Match confidence:score|Matched on:p:Email/Company and name/Phone/Domain|Found:when|Status:b:Pending/Approved/Rejected", kpis: "Duplicate groups:n:40:2400|Records affected:n:120:9000|Avg. match confidence:score|Merged this month:n:20:1800" },
  segment: { one: "segment", many: "segments", cols: "Segment:t:Enterprise retail, GCC/SMB clinics, India/High intent, last 7 days/Education, ready to buy/Hospitality, nurture/Manufacturing, ICP A|Leads:n:40:24000|Avg. score:score|Rules:n:2:9|Updated:when|Status:b:Active/Draft/Paused", kpis: "Segments:n:8:90|Leads segmented:pct|Avg. segment score:score|Draft segments:n:1:12" },
  export: { one: "export", many: "exports", cols: "Export:t:Qualified leads, weekly/GCC retail accounts/All leads, full/High intent accounts/Verified contacts, India|Format:p:CSV/XLSX/JSON|Records:n:200:400000|Requested by:person|Created:when|Status:b:Completed/Running/Failed", kpis: "Exports this month:n:12:400|Records exported:n:20000:2000000|API requests today:n:2000:400000|Active API keys:n:2:24" },
  apikey: { one: "API key", many: "API keys", cols: "Key name:t:CRM sync/Data warehouse/Partner portal/Reporting tool/Sandbox|Scope:p:Read leads/Read and export/Full access|Requests today:n:0:90000|Last used:when|Status:b:Active/Revoked", kpis: "Active API keys:n:2:24|Requests today:n:2000:400000|Error rate:rate|Keys expiring soon:n:0:4" },
  agent: { one: "agent", many: "agents", cols: `Agent:agent|Module:p:${MOD}|State:b:Running/Idle/Paused/Error|Tasks today:n:20:9000|Success rate:high|Last action:when`, kpis: "Agents running:n:8:12|Tasks today:n:4000:90000|Success rate:high|Agents needing attention:n:0:3" },
  automation: { one: "automation", many: "automations", cols: `Automation:t:Nightly site crawl/Keyword refresh/Competitor change scan/Prospect extraction/Email verification batch/Lead scoring run/Weekly ROI report/Duplicate sweep|Module:p:${MOD}|Schedule:p:Every hour/Every 6 hours/Daily 02:00/Weekly on Monday|Last run:when|Next run:p:in 12 min/in 1 h/in 4 h/Tonight 02:00/Monday 06:00|State:b:Running/Scheduled/Paused/Failed`, kpis: "Automations:n:24:90|On-time runs:high|Runs today:n:60:900|Failed runs:n:0:9" },
  job: { one: "job", many: "jobs", cols: `Job:t:Site crawl/Keyword refresh/SERP snapshot/Prospect extraction/Email verification/Lead scoring/Report build/Enrichment batch|Module:p:${MOD}|Started:when|Duration:p:42 s/3 min/11 min/27 min/1 h 4 min|Records:n:40:400000|Result:b:Success/Partial/Failed/Running`, kpis: "Jobs today:n:200:4000|Success rate:high|Avg. duration:p:3 min/7 min/11 min|Jobs running now:n:2:40" },
  integration: { one: "service", many: "services", cols: "Service:integration|Category:p:Search data/Analytics/CRM/Email/Enrichment/AI model|Latency:ms:80:1400|Uptime:high|Last sync:when|Status:b:Healthy/Degraded/Down", kpis: "System uptime:high|Services healthy:n:8:10|Avg. latency:ms:120:600|Open alerts:n:0:9" },
  alert: { one: "alert", many: "alerts", cols: `Alert:t:Crawl failed on 3 sites/API quota at 90%/Email provider slow/Agent stalled/Indexing drop detected/Budget threshold reached/Integration token expiring|Severity:b:Critical/High/Medium/Low|Module:p:${MOD}|Raised:when|Status:b:Open/Acknowledged/Resolved`, kpis: "Open alerts:n:2:40|Critical:n:0:4|Avg. time to resolve:p:18 min/42 min/1 h 10 min|Resolved this week:n:12:240" },
  cost: { one: "service cost", many: "service costs", cols: "Service:t:AI model usage/Search data API/Crawling/Contact enrichment/Email verification/Storage/Compute|Usage:n:2000:9000000|Cost this month:money:120:9400|Budget used:pct|Trend:chg|Status:b:On budget/Near limit/Over budget", kpis: "Cost this month:money:8000:60000|Budget used:pct|Cost per lead:money:1:9|Forecast, month end:money:12000:80000" },
  audit: { one: "event", many: "events", cols: "Event:t:Approved prospect batch/Changed scoring rules/Exported lead list/Paused automation/Updated crawl rules/Rejected opportunity/Created API key/Signed in|Actor:person|Area:p:SEO & Revenue/Lead Generation/System|When:when|Result:b:Success/Denied", kpis: "Events today:n:200:9000|People active:n:4:60|Approvals:n:20:900|Denied actions:n:0:12" },
};

export type Cell = { kind: "text" | "score" | "chg" | "badge"; text: string; n: number };
export type Column = { label: string; type: string; args: string };
export type Row = { id: number; cells: Cell[] };
export type Kpi = { label: string; value: string; delta: number; spark: number[] };
export type DataSet = { one: string; many: string; cols: Column[]; kpis: Column[] };

const parse = (spec: string): Column[] =>
  spec.split("|").map((c) => {
    const [label = "", type = "p", ...rest] = c.split(":");
    return { label, type, args: rest.join(":") };
  });

export const DATA: Record<string, DataSet> = Object.fromEntries(
  Object.entries(RAW).map(([k, v]) => [
    k,
    { one: v.one, many: v.many, cols: parse(v.cols), kpis: parse(v.kpis) },
  ]),
);

export const dataset = (key: string): DataSet => DATA[key] ?? DATA["keyword"]!;

/** A small repeatable random source, so a seed always gives the same numbers. */
export function rng(seed: string) {
  let h = 1779033703;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const plain = new Intl.NumberFormat("en-US");
export const num = (n: number) => (n >= 10000 ? compact.format(n) : plain.format(Math.round(n)));
const money = (n: number) => `$${num(n)}`;

const at = (list: string[], r: number) => list[Math.floor(r * list.length) % list.length] ?? "";

function cell(col: Column, r: () => number, i: number): Cell {
  const pool = POOLS[col.type];
  const [a = "0", b = "100"] = col.args.split(":");
  const range = () => {
    const lo = Number(a);
    const hi = Number(b);
    // Skews low, the way real counts do.
    return lo + (hi - lo) * r() ** 2;
  };
  if (pool) {
    // The first column walks the pool in order, so names in one table do not repeat early.
    r();
    const text = i >= 0 ? (pool[i % pool.length] ?? "") : at(pool, r());
    return { kind: "text", text, n: 0 };
  }
  switch (col.type) {
    case "n": {
      const n = Math.round(range());
      return { kind: "text", text: num(n), n };
    }
    case "money": {
      const n = range();
      return { kind: "text", text: money(n), n };
    }
    case "ms": {
      const n = Math.round(range());
      return { kind: "text", text: n >= 1000 ? `${(n / 1000).toFixed(1)} s` : `${n} ms`, n };
    }
    case "pct": {
      const n = Math.round(12 + r() * 82);
      return { kind: "text", text: `${n}%`, n };
    }
    case "high": {
      const n = 94 + r() * 5.9;
      return { kind: "text", text: `${n.toFixed(1)}%`, n };
    }
    case "rate": {
      const n = 0.6 + r() * 8.4;
      return { kind: "text", text: `${n.toFixed(1)}%`, n };
    }
    case "score": {
      const n = Math.round(28 + r() * 70);
      return { kind: "score", text: String(n), n };
    }
    case "chg": {
      const n = Math.round((r() * 60 - 18) * 10) / 10;
      return { kind: "chg", text: `${n > 0 ? "+" : ""}${n}%`, n };
    }
    case "b":
      return { kind: "badge", text: at(col.args.split("/"), r()), n: 0 };
    case "t": {
      const list = col.args.split("/");
      return { kind: "text", text: i >= 0 ? (list[i % list.length] ?? "") : at(list, r()), n: 0 };
    }
    default:
      return { kind: "text", text: at(col.args.split("/"), r()), n: 0 };
  }
}

export function rows(key: string, seed: string, count: number): Row[] {
  const set = dataset(key);
  const r = rng(`${key}:${seed}`);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    cells: set.cols.map((c, ci) => cell(c, r, ci === 0 ? i : -1)),
  }));
}

export function series(seed: string, points: number, trend = 0.6): number[] {
  const r = rng(seed);
  let v = 40 + r() * 20;
  return Array.from({ length: points }, () => {
    v = Math.max(8, v + (r() - 0.5 + trend * 0.12) * 14);
    return Math.round(v);
  });
}

export function kpis(key: string, seed: string): Kpi[] {
  const r = rng(`kpi:${key}:${seed}`);
  return dataset(key).kpis.map((k, i) => ({
    label: k.label,
    value: cell(k, r, -1).text,
    delta: Math.round((r() * 30 - 8) * 10) / 10,
    spark: series(`${key}:${seed}:${i}`, 14),
  }));
}

export const pick = (pool: string, seed: string, count: number): string[] => {
  const r = rng(`${pool}:${seed}`);
  const list = POOLS[pool] ?? [];
  const start = Math.floor(r() * list.length);
  return Array.from({ length: count }, (_, i) => list[(start + i) % list.length] ?? "");
};

export const WHEN = POOLS["when"] ?? [];

/** Colour meaning for a status word, shared by every badge in the system. */
const GOOD = /^(active|healthy|verified|approved|indexed|valid|good|published|resolved|success|completed|ready|running|live|yes|winning|rising|covered|eligible|applied|confirmed|enriched|qualified|high|transactional|positive|on budget|200 ok|priority|team|everyone)$/i;
const WARN = /^(pending|queued|in review|degraded|medium|needs work|scheduled|draft|paused|partial|warnings|risky|contested|watching|planned|in progress|acknowledged|near limit|commercial|new|discovered|301 redirect|nurture|decay|idle|open)$/i;
const BAD = /^(rejected|down|critical|poor|failed|invalid|error|errors|lost|losing|falling|loop|broken|no|uncovered|over budget|denied|404 not found|500 error|disqualified|negative|excluded|expired|revoked|cannibalization|unverified|not eligible)$/i;
export type Tone = "plain" | "mint" | "lime" | "red" | "iris";
export const toneOf = (word: string): Tone =>
  GOOD.test(word) ? "mint" : BAD.test(word) ? "red" : WARN.test(word) ? "lime" : "iris";
