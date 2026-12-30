export type PageType =
  | "home"
  | "company"
  | "service"
  | "location"
  | "resource"
  | "guide"
  | "case-study"
  | "tool"
  | "legal"
  | "system";

export interface SiteRouteDefinition {
  path: string;
  component: string;
  pageType: PageType;
  canonical?: string;
  indexable: boolean;
  noindex?: boolean;
  source: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
}

export interface RedirectRule {
  from: string;
  to: string;
  status: 301 | 302 | 404;
  force?: boolean;
}

export const DOMAIN = "https://emetcapital.com.au";

export const cities = [
  { slug: "sydney", suffix: "Sydney" },
  { slug: "melbourne", suffix: "Melbourne" },
  { slug: "brisbane", suffix: "Brisbane" },
  { slug: "perth", suffix: "Perth" },
  { slug: "adelaide", suffix: "Adelaide" },
  { slug: "gold-coast", suffix: "GoldCoast" },
] as const;

const cityFamilies = [
  { slug: "smsf-lending", component: "SMSFLending", sourcePrefix: "SMSFLending", usesCitiesPath: true, noindex: true },
  { slug: "private-lending", component: "PrivateLending", sourcePrefix: "PrivateLending", usesCitiesPath: true },
  {
    slug: "first-second-mortgages",
    component: "FirstSecondMortgages",
    sourcePrefix: "FirstSecondMortgages",
    usesCitiesPath: true,
  },
  {
    slug: "commercial-property-development",
    component: "CommercialDevelopment",
    sourcePrefix: "CommercialDevelopment",
    usesCitiesPath: true,
  },
  { slug: "bridging-finance", component: "BridgingFinance", sourcePrefix: "BridgingFinance", usesCitiesPath: true },
  { slug: "asset-finance", component: "AssetFinance", sourcePrefix: "AssetFinance", usesCitiesPath: true, noindex: true },
  {
    slug: "asset-backed-lending",
    component: "AssetBackedLending",
    sourcePrefix: "AssetBackedLending",
    usesCitiesPath: false,
  },
  {
    slug: "refinancing-solutions",
    component: "RefinancingSolutions",
    sourcePrefix: "RefinancingSolutions",
    usesCitiesPath: true,
  },
  {
    slug: "business-acquisition",
    component: "BusinessAcquisition",
    sourcePrefix: "BusinessAcquisition",
    usesCitiesPath: true,
    noindex: true,
  },
  {
    slug: "debt-consolidation",
    component: "DebtConsolidation",
    sourcePrefix: "DebtConsolidation",
    usesCitiesPath: true,
    noindex: true,
  },
  {
    slug: "equipment-finance",
    component: "EquipmentFinance",
    sourcePrefix: "EquipmentFinance",
    usesCitiesPath: true,
    noindex: true,
  },
  {
    slug: "working-capital",
    component: "WorkingCapital",
    sourcePrefix: "WorkingCapital",
    usesCitiesPath: true,
    noindex: true,
  },
  {
    slug: "trade-finance",
    component: "TradeFinance",
    sourcePrefix: "TradeFinance",
    usesCitiesPath: true,
    noindex: true,
  },
] as const;

const cityRoutes: SiteRouteDefinition[] = cityFamilies.flatMap((family) =>
  cities.map((city) => ({
    path: `/services/${family.slug}/${family.usesCitiesPath ? "cities/" : ""}${city.slug}`,
    component: `${family.component}${city.suffix}`,
    pageType: "location",
    indexable: true,
    ...("noindex" in family && family.noindex ? { noindex: true as const } : {}),
    source: `src/pages/services/cities/${family.sourcePrefix}${city.suffix}.tsx`,
    changefreq: "monthly" as const,
    priority: 0.7,
  })),
);

const toolRoutes: SiteRouteDefinition[] = [
  ["commercial-property-loan-calculator", "CommercialPropertyLoanCalculator"],
  ["second-mortgage-calculator", "SecondMortgageCalculator"],
  ["commercial-real-estate-calculator", "CommercialRealEstateCalculator"],
  ["asset-finance-roi-calculator", "AssetFinanceROICalculator"],
  ["working-capital-calculator", "WorkingCapitalCalculator"],
  ["loan-comparison-tool", "LoanComparisonTool"],
  ["bridging-loan-calculator", "BridgingLoanCalculator"],
].map(([slug, component]) => ({
  path: `/resources/tools/${slug}`,
  component,
  pageType: "tool",
  indexable: true,
  source: `src/pages/tools/${component}.tsx`,
  changefreq: "monthly",
  priority: 0.7,
}));

export const siteRoutes: SiteRouteDefinition[] = [
  {
    path: "/",
    component: "Homepage",
    pageType: "home",
    indexable: true,
    source: "src/pages/Homepage.tsx",
    changefreq: "weekly",
    priority: 1,
  },
  { path: "/about", component: "About", pageType: "company", indexable: true, source: "src/pages/About.tsx" },
  { path: "/docs", component: "AgentDocs", pageType: "resource", indexable: true, source: "src/pages/AgentDocs.tsx", priority: 0.3 },
  {
    path: "/about/ben",
    component: "AboutBen",
    pageType: "company",
    indexable: true,
    source: "src/pages/AboutBen.tsx",
  },
  {
    path: "/about/daniel",
    component: "AboutDaniel",
    pageType: "company",
    indexable: true,
    source: "src/pages/AboutDaniel.tsx",
  },
  {
    path: "/contact",
    component: "Contact",
    pageType: "company",
    indexable: true,
    source: "src/pages/Contact.tsx",
    priority: 0.8,
  },
  {
    path: "/services",
    component: "Services",
    pageType: "service",
    indexable: true,
    source: "src/pages/Services.tsx",
    priority: 0.9,
  },
  {
    path: "/resources",
    component: "ResourcesHub",
    pageType: "resource",
    indexable: true,
    source: "src/pages/ResourcesHub.tsx",
    priority: 0.8,
  },
  {
    path: "/resources/guides",
    component: "Guides",
    pageType: "resource",
    indexable: true,
    source: "src/pages/Guides.tsx",
    changefreq: "daily",
    priority: 0.8,
  },
  {
    path: "/resources/guides/:slug",
    component: "GuideArticle",
    pageType: "guide",
    indexable: false,
    source: "src/pages/GuideArticle.tsx",
  },
  {
    path: "/resources/case-studies",
    component: "CaseStudies",
    pageType: "resource",
    indexable: true,
    source: "src/pages/CaseStudies.tsx",
    changefreq: "weekly",
    priority: 0.8,
  },
  {
    path: "/resources/case-studies/:slug",
    component: "CaseStudyArticle",
    pageType: "case-study",
    indexable: false,
    source: "src/pages/CaseStudyArticle.tsx",
  },
  {
    path: "/locations/:city",
    component: "CityLandingPage",
    pageType: "location",
    indexable: false,
    source: "src/pages/CityLandingPage.tsx",
  },
  {
    path: "/resources/tools",
    component: "Tools",
    pageType: "resource",
    indexable: true,
    source: "src/pages/Tools.tsx",
  },
  {
    path: "/resources/glossary",
    component: "Glossary",
    pageType: "resource",
    indexable: true,
    source: "src/pages/Glossary.tsx",
  },
  {
    path: "/resources/faqs",
    component: "FAQs",
    pageType: "resource",
    indexable: true,
    source: "src/pages/FAQs.tsx",
  },
  {
    path: "/resources/insights",
    component: "MarketInsights",
    pageType: "resource",
    indexable: true,
    source: "src/pages/MarketInsights.tsx",
  },
  {
    path: "/privacy-policy",
    component: "PrivacyPolicy",
    pageType: "legal",
    indexable: true,
    source: "src/pages/PrivacyPolicy.tsx",
  },
  { path: "/terms", component: "Terms", pageType: "legal", indexable: true, source: "src/pages/Terms.tsx" },
  {
    path: "/editorial-standards",
    component: "EditorialStandards",
    pageType: "legal",
    indexable: true,
    source: "src/pages/EditorialStandards.tsx",
  },
  {
    path: "/complaints-process",
    component: "ComplaintsProcess",
    pageType: "legal",
    indexable: true,
    source: "src/pages/ComplaintsProcess.tsx",
  },
  ...[
    ["first-second-mortgages", "FirstSecondMortgages"],
    ["commercial-property-development", "CommercialPropertyDevelopment"],
    ["business-finance", "BusinessFinance"],
    ["working-capital", "WorkingCapital"],
    ["bridging-finance", "BridgingFinance"],
    ["commercial-property-finance", "CommercialPropertyFinance"],
    ["refinancing-solutions", "RefinancingSolutions"],
    ["equipment-finance", "EquipmentFinance"],
    ["business-acquisition", "BusinessAcquisition"],
    ["trade-finance", "TradeFinance"],
    ["asset-backed-lending", "AssetBackedLending"],
    ["private-lending", "PrivateLending"],
    ["smsf-lending", "SMSFLending"],
    ["debt-consolidation", "DebtConsolidation"],
    ["asset-finance", "AssetFinance"],
  ].map(([slug, component]) => ({
    path: `/services/${slug}`,
    component,
    pageType: "service" as const,
    indexable: true,
    source: `src/pages/services/${component}.tsx`,
    changefreq: "monthly" as const,
    priority: slug === "commercial-property-finance" ? 0.9 : 0.8,
  })),
  ...toolRoutes,
  ...cityRoutes,
  { path: "*", component: "NotFound", pageType: "system", indexable: false, source: "src/pages/NotFound.tsx" },
];

const oldCityPathRedirects: RedirectRule[] = [
  "bridging-finance",
  "asset-finance",
  "first-second-mortgages",
  "refinancing-solutions",
].flatMap((service) =>
  cities.map((city) => ({
    from: `/services/${service}/${city.slug}`,
    to: `/services/${service}/cities/${city.slug}`,
    status: 301 as const,
  })),
);

const simpleAliases: Record<string, string> = {
  "/about-us": "/about",
  "/apply-now": "/contact",
  "/contact-6": "/contact",
  "/terms-and-conditions": "/terms",
  "/resources/guides/director-guarantees-in-business-loans": "/resources/guides/personal-guarantee-business-loan-australia",
  "/resources/guides/invoice-finance-vs-property-loans": "/resources/guides/invoice-finance-australia-complete-guide",
  "/resources/guides/second-mortgage-for-business-australia": "/resources/guides/second-mortgages-for-business-guide",
  "/commercial-property-development": "/services/commercial-property-development",
  "/business-investment-expansion": "/services/business-acquisition",
  "/first-second-mortgages": "/services/first-second-mortgages",
  "/construction": "/services/commercial-property-development",
  "/asset-based-lending": "/services/asset-backed-lending",
  "/services/second-mortgage": "/services/first-second-mortgages",
  "/strata-finance": "/services/commercial-property-development",
  "/refinance": "/services/refinancing-solutions",
  "/working-capital": "/services/working-capital",
  "/guides": "/resources/guides",
  "/case-studies": "/resources/case-studies",
  "/glossary": "/resources/glossary",
  "/faqs": "/resources/faqs",
  "/insights": "/resources/insights",
  "/market-insights": "/resources/insights",
  "/tools": "/resources/tools",
  "/private-mortgage-lenders-australia-directory-2026":
    "/resources/guides/private-mortgage-lenders-australia-directory",
  "/subordination-agreement-second-mortgage":
    "/resources/guides/priority-agreements-in-second-mortgages-what-they-mean",
  "/copy-of-commercial-property-development": "/services/commercial-property-development",
  "/copy-of-working-capital": "/services/working-capital",
};

const guideAliases: Record<string, string> = {
  // Verified GSC legacy 404s: each destination is a live equivalent guide.
  "asset-backed-business-loans-vs-unsecured-business-loans": "asset-backed-lending-vs-unsecured-business-loans",
  "bank-exit-finance-commercial-awareness-australia":
    "commercial-property-loan-after-bank-decline-non-bank-options-australia",
  "equipment-sale-leaseback-finance-australia": "../../services/equipment-finance",
  "settlement-shortfall-finance-in-australia": "settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement",
  "2nd-mortgages-with-bad-credit": "second-mortgage-bad-credit-qualify",
  "second-mortgage-for-poor-credit": "second-mortgage-bad-credit-qualify",
  "caveat-loans-australia": "../../services/first-second-mortgages",
  "caveat-loans-australia-guide": "../../services/first-second-mortgages",
  "caveat-loans-australia-complete-property-guide": "../../services/first-second-mortgages",
  "bridging-loans-australia": "bridging-finance-australia-complete-property-guide",
  "bridging-finance-commercial-property-australia": "bridging-finance-australia-complete-property-guide",
  "commercial-bridging-loan": "bridging-finance-australia-complete-property-guide",
  "commercial-bridge-loan": "bridging-finance-australia-complete-property-guide",
  "fast-bridging-finance": "bridging-finance-australia-complete-property-guide",
  "construction-bridge-loans": "../",
  "commercial-loan-repayment-calculator": "../tools/commercial-property-loan-calculator",
  "short-term-property-loan": "short-term-property-loans-when-you-need-fast-finance",
  "short-term-property-loans": "short-term-property-loans-when-you-need-fast-finance",
  "short-term-property-funding": "short-term-property-loans-when-you-need-fast-finance",
  "caveat-loans-vs-second-mortgages": "../../services/first-second-mortgages",
  "private-lending-sydney-business-guide": "../../services/private-lending/cities/sydney",
  "second-mortgage-australia": "second-mortgages-for-business-guide",
  "caveat-loans-sydney-same-day-approval-available": "../../services/first-second-mortgages",
  "caveat-loans-melbourne-quick-business-finance": "../../services/first-second-mortgages",
  "caveat-loans-perth-business-property-finance": "../../services/first-second-mortgages",
  "second-mortgage-for-business": "second-mortgages-for-business-guide",
  "first-and-second-mortgages-for-business": "second-mortgages-for-business-guide",
  "2nd-loan-mortgage-business-capital": "second-mortgages-for-business-guide",
  "second-mortgage-vs-line-of-credit-which-to-choose": "second-mortgage-vs-line-of-credit",
  "understanding-lvr-priority-deeds-commercial-lending":
    "priority-agreements-in-second-mortgages-what-they-mean",
  "private-mortgage-lenders-australia-directory-2026": "private-mortgage-lenders-australia-directory",
  "private-lenders-for-mortgages": "private-mortgage-lenders-australia-directory",
  "commercial-bridging-finance-auction-purchases":
    "commercial-bridging-loans-for-property-auctions-expert-guide",
  "commercial-bridging-loans-property-auctions-expert-guide":
    "commercial-bridging-loans-for-property-auctions-expert-guide",
  "bridging-finance-borrower-mistakes-broker-take":
    "bridging-loan-exit-strategies-plan-your-repayment-path",
  "instant-asset-write-off-finance-before-eofy-2026":
    "eofy-working-capital-loans-before-30-june",
  "private-debt-australia-explainer-with-broker-commentary":
    "private-debt-australia",
  "subcontractor-cash-flow-finance-after-builder-insolvency":
    "debtor-concentration-working-capital-finance-australia",
  "commercial-property-finance-sydney":
    "commercial-property-finance-sydney-local-expert-hub",
  "finding-best-private-lenders-for-your-business": "private-mortgage-lenders-australia-directory",
  "private-lenders-small-business-fast-approval-guide":
    "short-term-private-lenders-fast-business-finance-solutions",
  "line-of-credit-equity": "second-mortgage-vs-line-of-credit",
  "negative-gearing-commercial-property-tax-strategies":
    "commercial-property-loans-australia-complete-guide",
  "commercial-land-loans-financing-property-development": "commercial-property-development-finance",
  "commercial-property-finance-rates-2025-comparison":
    "commercial-mortgage-rates-australia-complete-guide",
  "bridging-finance-sydney-48-hour-settlement-possible":
    "../../services/bridging-finance/cities/sydney",
  "private-commercial-real-estate-lenders-cre-directory":
    "commercial-property-lenders-in-australia-complete-directory",
  "bridging-finance-developers-project-funding-solutions":
    "commercial-property-development-finance",
  "commercial-property-refinancing-solutions": "../../services/refinancing-solutions",
  "when-second-mortgages-make-financial-sense-smes":
    "second-mortgage-loan-equity-access-strategies",
  "commercial-property-loan-retail-spaces-guide":
    "commercial-property-loans-australia-complete-guide",
  "low-doc-no-doc-commercial-loans-complete-alternative-guide": "no-doc-abn-loans",
  "subordination-agreement-second-mortgage":
    "priority-agreements-in-second-mortgages-what-they-mean",
  "commercial-real-estate-lenders-australia-directory":
    "commercial-property-lenders-in-australia-complete-directory",
  "secured-business-loans-australia": "secured-vs-unsecured-business-loans-australia",
  "caveat-loan-application-rejected-what-to-do-next":
    "../../services/first-second-mortgages",
  "second-mortgage-partnership-buyout-financing-transitions":
    "second-mortgage-for-a-business-partner-buyout-in-australia",
  // SPEC-2 A: retired caveat-loan product pages and duplicate-intent consolidations.
  "caveat-lending-australia": "../../services/first-second-mortgages",
  "short-term-caveat-loans-australia": "../../services/first-second-mortgages",
  "no-credit-check-caveat-loans-in-australia-what-business-borrowers-should-know":
    "../../services/first-second-mortgages",
  "caveat-loans-online-in-australia-fast-enquiry-vs-real-approval":
    "../../services/first-second-mortgages",
  "caveat-loan-interest-rates-what-you-ll-really-pay-2025":
    "../../services/first-second-mortgages",
  "caveat-loans-vs-bank-loans-speed-comparison": "../../services/first-second-mortgages",
  "find-caveat-loan-brokers-australia": "../../services/first-second-mortgages",
  "caveat-loan-eofy-tax-bill-unsold-development-stock-australia":
    "../../services/first-second-mortgages",
  "caveat-loan-rejected-heres-what-to-do-next": "../../services/first-second-mortgages",
  "caveat-loan-broker-take-on-valuation-delays": "../../services/first-second-mortgages",
  "can-a-caveat-loan-stop-a-mortgagee-sale-in-australia":
    "../../services/first-second-mortgages",
  "caveat-loan-exit-plan-after-bank-delay-case-study":
    "../../services/first-second-mortgages",
  // Retired caveat guides. Standing rule: one hop to /services/first-second-mortgages.
  "caveat-loans-australia-complete-guide": "../../services/first-second-mortgages",
  "urgent-caveat-loans": "../../services/first-second-mortgages",
  "caveat-lenders-australia-directory-comparison": "../../services/first-second-mortgages",
  "caveat-loan-emergency-business-funding": "../../services/first-second-mortgages",
  "caveat-loan-exit-strategies-how-to-repay-or-refinance":
    "../../services/first-second-mortgages",
  "quick-caveat-loans-48-hour-settlement-possible": "../../services/first-second-mortgages",
  "caveat-loan-vs-second-mortgage-which-is-right-for-you":
    "../../services/first-second-mortgages",
  "how-to-remove-a-caveat-from-property-title-step-by-step":
    "../../services/first-second-mortgages",
  "caveat-loans-for-property-settlement-bridge-your-purchase":
    "../../services/first-second-mortgages",
  "urgent-caveat-loan-settlement-shortfall-case-study":
    "../../services/first-second-mortgages",
  "first-mortgagee-consent-delay-caveat-loan-vs-second-mortgage":
    "../../services/first-second-mortgages",
  "business-loan-line-of-credit-australia": "business-line-of-credit-australia",
  "supplier-deposit-finance-high-value-import-orders-australia":
    "../../services/working-capital",
  "balloon-payment-refinance-for-equipment-and-asset-finance":
    "equipment-finance-balloon-payment-refinance-australia",
  "obtaining-a-business-loan-australia": "how-to-get-a-business-loan-australia",
  "private-mortgage-lending": "private-mortgage-lending-commercial-borrowers",
  "getting-a-second-mortgage": "../../services/first-second-mortgages",
  "commercial-loan-rates-banks-vs-private-lenders-compared":
    "commercial-mortgage-rates-australia-complete-guide",
  "commercial-loan-interest-rates-australia-2025-comparison":
    "commercial-mortgage-rates-australia-complete-guide",
  // Wave 1 2026-12-30 surgical duplicate merges -> canonical owners.
  "ato-debt-eofy-cash-flow-finance-gic-deductibility-change-australia":
    "ato-tax-debt-finance-for-australian-business-owners",
  "ato-payment-plan-refused-business-finance-options-australia":
    "ato-tax-debt-finance-for-australian-business-owners",
  "ato-tax-debt-disclosure-credit-reporting-finance-australia":
    "ato-tax-debt-finance-for-australian-business-owners",
  "bank-exit-finance-commercial-borrowers-australia":
    "commercial-property-loan-after-bank-decline-non-bank-options-australia",
  "bridging-loan-exit-strategy-broker-take":
    "bridging-loan-exit-strategies-plan-your-repayment-path",
  "finding-comparing-private-lenders-loans-2025-guide": "private-lenders-australia",
  "private-commercial-loans-after-bank-decline":
    "commercial-property-loan-after-bank-decline-non-bank-options-australia",
  "private-lending-bank-decline-case-study":
    "commercial-property-loan-after-bank-decline-non-bank-options-australia",
  "private-mortgage-loans-for-commercial-borrowers":
    "private-mortgage-lending-commercial-borrowers",
  "second-mortgage-lender-document-checklist-from-broker-files":
    "second-mortgage-application-checklist-australia",
  // Wave 1 2026-12-30 zero-impression off-intent cuts -> indexed parent targets.
  "business-lenders-australia-comparison-broker-commentary":
    "how-to-find-the-best-commercial-mortgage-broker-complete-guide",
  "commercial-strata-special-levy-finance-australia":
    "../../services/commercial-property-finance",
  "container-demurrage-finance-australian-importers": "../../services/trade-finance",
  "equipment-sale-and-leaseback-finance-australia": "../../services/equipment-finance",
  "ev-charging-equipment-finance-australia": "../../services/equipment-finance",
  "franchise-acquisition-finance-in-australia-buying-an-existing-franchise-business":
    "business-acquisition-finance-australia",
  "purchase-order-finance-vs-trade-finance-in-australia":
    "trade-finance-in-australia-how-it-helps-businesses-manage-imports",
  "statutory-demand-business-finance-options-australia":
    "../../services/refinancing-solutions",
  "supplier-deposit-finance-for-large-orders-australia": "../../services/working-capital",
};

function guideTarget(target: string) {
  if (target === "../") return "/resources/guides";
  if (target.startsWith("../../")) return `/${target.slice(6)}`;
  if (target.startsWith("../tools/")) return `/resources/${target.slice(3)}`;
  return `/resources/guides/${target}`;
}

const legacyToolAliases = [
  "2nd-mortgage-loan-rates",
  "2nd-mortgage-rates",
  "mortgage-rates-for-second-mortgage",
  "second-mortgage-rates",
].map((slug) => ({
  from: `/resources/tools/${slug}`,
  to: "/resources/tools/second-mortgage-calculator",
  status: 301 as const,
}));

const commercialToolAliases = [
  "commercial-property-loan-repayment-calculator",
  "commercial-real-estate-loans-calculator",
  "loan-calculator-commercial-loan",
  "loan-for-commercial-property-calculator",
  "repayment-calculator-commercial-property",
].map((slug) => ({
  from: `/resources/tools/${slug}`,
  to: "/resources/tools/commercial-property-loan-calculator",
  status: 301 as const,
}));

const retiredCaveatLoanRedirects: RedirectRule[] = [
  "/services/caveat-loans",
  ...cities.flatMap((city) => [
    `/services/caveat-loans/cities/${city.slug}`,
    `/services/caveat-loans/${city.slug}`,
  ]),
].map((from) => ({
  from,
  to: "/services/first-second-mortgages",
  status: 301 as const,
}));

// humanise-20261201 PR-H9: 301 noindexed illustrative case studies to their designated service pages.
// Direct /case-studies/:slug aliases sit in front of the legacy splat so those URLs are one hop.
const retiredIllustrativeCaseStudies: ReadonlyArray<readonly [string, string]> = [
  ["adelaide-cbd-asset-backed-lending", "/services/asset-backed-lending"],
  ["adelaide-cbd-office-complex", "/services/commercial-property-finance"],
  ["melbourne-richmond-asset-finance", "/services/asset-finance"],
  ["newcastle-merewether-equipment-finance", "/services/equipment-finance"],
  ["newcastle-wickham-business-acquisition", "/services/business-acquisition"],
  ["perth-business-group-debt-consolidation", "/services/debt-consolidation"],
  ["perth-fremantle-first-mortgage", "/services/first-second-mortgages"],
  ["rose-bay-property-development-bridging-loan", "/services/commercial-property-development"],
  ["south-yarra-apartment-development", "/services/commercial-property-development"],
  ["case-study-bridging-loan-won-the-property-auction", "/services/bridging-finance"],
  ["case-study-second-mortgage-saved-this-business-50k", "/services/debt-consolidation"],
  ["fortitude-valley-hotel-project", "/services/commercial-property-development"],
  ["gold-coast-surfers-second-mortgage", "/services/first-second-mortgages"],
  ["melbourne-collingwood-refinancing", "/services/refinancing-solutions"],
  ["newcastle-junction-smsf-lending", "/services/smsf-lending"],
  ["parramatta-mixed-use-development", "/services/bridging-finance"],
  ["second-mortgage-working-capital-case-study", "/services/first-second-mortgages"],
  ["surry-hills-commercial-acquisition", "/services/first-second-mortgages"],
];

const retiredIllustrativeCaseStudyRedirects: RedirectRule[] = retiredIllustrativeCaseStudies.flatMap(
  ([slug, to]) => [
    { from: `/resources/case-studies/${slug}`, to, status: 301 as const },
    { from: `/case-studies/${slug}`, to, status: 301 as const },
  ],
);

export const redirectRules: RedirectRule[] = [
  { from: "http://emetcapital.com.au/*", to: `${DOMAIN}/:splat`, status: 301, force: true },
  { from: "https://www.emetcapital.com.au/*", to: `${DOMAIN}/:splat`, status: 301, force: true },
  ...Object.entries(simpleAliases).map(([from, to]) => ({ from, to, status: 301 as const })),
  ...retiredCaveatLoanRedirects,
  ...oldCityPathRedirects,
  ...Object.entries(guideAliases).map(([slug, target]) => ({
    from: `/resources/guides/${slug}`,
    to: guideTarget(target),
    status: 301 as const,
  })),
  ...legacyToolAliases,
  ...commercialToolAliases,
  ...retiredIllustrativeCaseStudyRedirects,
  { from: "/guides/*", to: "/resources/guides/:splat", status: 301 },
  { from: "/case-studies/:slug", to: "/resources/case-studies/:slug", status: 301 },
  { from: "/tools/:slug", to: "/resources/tools/:slug", status: 301 },
  { from: "/*", to: "/404.html", status: 404 },
];

export const clientRedirects = redirectRules.filter(
  (rule) =>
    rule.status === 301 &&
    rule.from.startsWith("/") &&
    rule.to.startsWith("/") &&
    !rule.from.includes("*") &&
    !rule.from.includes(":"),
);

export function canonicalUrl(pathname: string) {
  return pathname === "/" ? `${DOMAIN}/` : `${DOMAIN}${pathname}`;
}

export function isRedirectSource(pathname: string) {
  return redirectRules.some((rule) => rule.status === 301 && rule.from === pathname);
}

export function getPrerenderStaticRoutes() {
  return siteRoutes.filter(
    (route) => route.indexable && !route.path.includes(":") && route.path !== "*" && !isRedirectSource(route.path),
  );
}

export function getIndexableStaticRoutes() {
  return getPrerenderStaticRoutes().filter((route) => !route.noindex);
}

export function getNoindexStaticRoutes() {
  return getPrerenderStaticRoutes().filter((route) => route.noindex);
}

export const noindexRoutePaths = new Set(getNoindexStaticRoutes().map((route) => route.path));
