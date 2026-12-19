import ServiceChapter from "@/components/ServiceChapter";
import { isDesignPreview } from "@/lib/design-preview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Breadcrumbs from "@/components/Breadcrumbs";
import { BookOpen, Phone, FileText, Briefcase, TrendingUp, Shield, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { Helmet } from "react-helmet-async";
import { generateServiceSchema } from "@/lib/schema-utils";
import FAQSection, { FAQItem } from "@/components/FAQSection";
import RelatedReading, { RelatedArticle } from "@/components/RelatedReading";
import CallbackEnquiryForm from "@/components/CallbackEnquiryForm";

const AssetBackedLending = () => {
  const faqs: FAQItem[] = [
    {
      question: "What types of assets can secure lending?",
      answer: "Commercial property, equipment, machinery, inventory, receivables, vehicles, and other business assets can secure lending. Multiple asset types can be combined into one facility."
    },
    {
      question: "How fast can asset-backed lending be approved?",
      answer: "Timeframes vary based on asset type, valuation requirements, documents, and lender appetite. Some simpler files can be assessed quickly, while property-backed facilities may require more time for valuation and legal checks."
    },
    {
      question: "Can asset-backed lending be used for a short-term property-backed business loan?",
      answer: "Yes, eligible business-purpose borrowers may use property or other assets as security for short-term business funding, subject to equity, purpose, lender appetite, and a credible repayment path."
    },
    {
      question: "What makes a property-backed business loan risky?",
      answer: "Risk increases when the exit is unclear, leverage is high, documents are incomplete, or the loan is being used to mask an ongoing cash flow problem rather than solve a defined timing issue."
    },
    {
      question: "Are these solutions available Australia-wide?",
      answer: "Yes, asset-backed lending is available for businesses across all Australian states and territories through our national lender network."
    },
    {
      question: "Is this for business purposes only?",
      answer: "Yes, this is commercial lending for business funding secured by business assets only. Consumer finance is not offered."
    }
  ];

  return (
    <>
      <Helmet>
        <title>Asset-Backed Lending Australia | Business Asset Finance | Emet Capital</title>
        <meta 
          name="description" 
          content="Asset-backed business lending from $50K-$20M+ secured by property, equipment, inventory, or receivables across Australia." 
        />
        <meta name="keywords" content="asset-backed lending, business finance, secured lending, asset finance, commercial lending" />
      <link rel="canonical" href="https://emetcapital.com.au/services/asset-backed-lending" />
      <meta property="og:image" content="https://emetcapital.com.au/hero-property-finance-poster.webp" />
      <meta property="og:image:alt" content="Emet Capital asset-backed lending" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content="https://emetcapital.com.au/hero-property-finance-poster.webp" />
      {isDesignPreview && <meta name="robots" content="noindex, nofollow, noarchive" />}
      </Helmet>
      
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Breadcrumbs items={[
            { label: "Home", href: "/" },
            { label: "Services", href: "/services" },
            { label: "Asset-Backed Lending" }
          ]} />

          {/* Hero Section */}
          <div className="page-header text-center max-w-4xl mx-auto mb-16">
            <Badge className="mb-4 bg-accent/10 text-accent">Secured Funding</Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Asset-Backed Lending
            </h1>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
                <Link to="/contact">
                  <FileText className="mr-2 h-5 w-5" />
                  Enquire
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="tel:+61485952651">
                  <Phone className="mr-2 h-5 w-5" />
                  Call Expert
                </a>
              </Button>
            </div>
          </div>

          <CallbackEnquiryForm />

          {/* Main Content */}
          <div className="service-body max-w-4xl mx-auto space-y-12 mb-16">
            {/* What this service is */}
            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">What is Asset-Backed Lending?</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Asset-backed lending provides business finance secured by business assets including property, equipment, machinery, inventory, receivables, or vehicles. This security-focused approach lets businesses use existing assets for working capital, growth funding, or debt restructuring without diluting ownership through equity. Asset-backed structures suit businesses with strong asset bases but limited traditional lending criteria, focusing on security value rather than a long financial history or cash-flow pattern.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Lending structures vary by asset type, from property-secured facilities resembling mortgages to equipment finance, inventory funding, and debtor finance converting receivables to immediate capital. Security valuations determine lending capacity, typically ranging from 50-80% of asset value depending on asset type, liquidity, and lender risk appetite. Repayment terms align with asset life and business cash flow, from short-term inventory cycles to long-term property-backed arrangements. Interest rates reflect security strength and asset liquidity.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Short-Term Property-Backed Business Loans</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                A short-term property-backed business loan is a form of asset-backed lending where real
                property supports a defined business-purpose funding need. It may be considered for working
                capital timing gaps, settlement shortfalls, creditor pressure, refinance transitions, or
                business opportunities where a clear repayment event is expected.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                These facilities are not a replacement for sustainable cash flow or long-term debt planning.
                Lenders will usually focus on the security value, existing debt, business purpose, requested
                term, and exit strategy before deciding whether the scenario fits.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Where the security is a commercial property or the funding need relates to buying business
                premises, review{" "}
                <Link to="/services/commercial-property-finance" className="text-accent hover:underline">
                  commercial property finance
                </Link>{" "}
                alongside asset-backed lending so the structure matches the property, purpose, and repayment
                pathway.
              </p>
            </ServiceChapter>

            {/* Who this service is for */}
            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Who This Service Is For</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Asset-backed lending serves business owners, manufacturers, retailers, wholesalers, contractors, and companies with substantial asset bases requiring funding. Businesses owning commercial property, equipment, or inventory use asset-backed lending for working capital, expansion, or refinancing. Manufacturing businesses funding production cycles, property-owning businesses accessing equity, and asset-rich companies managing cash flow can use those assets for capital without traditional lending constraints.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                This is commercial and business-purpose lending only. No consumer finance is provided. Borrowers require appropriate business structures (ABN/ACN), business assets suitable for security, and capacity to service debt from business operations or asset realisations. Both established asset-rich businesses and growth-stage companies building asset bases can use asset-backed solutions that fit commercial lending requirements.
              </p>
            </ServiceChapter>

            {/* How Emet Capital helps */}
            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">How Emet Capital Helps</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                As commercial finance brokers, we provide access to over 50 lenders nationwide, including major banks, specialist asset financiers, and alternative funders. Our lender relationships encompass institutions specializing in various asset types from property to equipment, inventory, and receivables. We match clients with lenders offering appropriate asset-backed structures, competitive pricing relative to security strength, and terms aligned with business operations and asset characteristics.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We guide clients through asset assessment, valuation coordination, and application processes. Our expertise includes optimizing security structures, combining multiple asset types, and structuring arrangements for suitable loan-to-value outcomes. Timeframes depend on asset type, valuation, and lender requirements, so we focus on complete file preparation and lender fit.
              </p>
            </ServiceChapter>

            {/* Key features & benefits */}
            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Key Features & Benefits</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Briefcase className="mr-2 h-5 w-5 text-accent" />
                      Loan Ranges & Terms
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Finance from $50K to $20M+ with flexible terms from 3 months to 30 years depending on asset type. Interest-only and principal-and-interest options available.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <TrendingUp className="mr-2 h-5 w-5 text-accent" />
                      Suitable Use Cases
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Working capital, business expansion, equipment acquisition, inventory funding, debt refinancing, and leveraging existing business assets for growth.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Shield className="mr-2 h-5 w-5 text-accent" />
                      Flexible Security Options
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Security may include commercial property, equipment, machinery, inventory, receivables, vehicles, or combinations of business assets.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <FileText className="mr-2 h-5 w-5 text-accent" />
                      Efficient Process
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Asset valuation and approval processes designed for business urgency. Broker expertise ensures optimal security structures and efficient decision-making.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </ServiceChapter>

            {/* Eligibility & next steps */}
            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Eligibility & Next Steps</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Eligibility requires business purpose (no consumer lending), appropriate business structure (ABN/ACN), business assets suitable for security, and capacity to service debt from operations or asset realizations. Documentation includes business financial statements, asset valuations or evidence, and security details. Security requirements focus on asset type, condition, and marketability, with lending capacity typically 50-80% of assessed value.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-6">
                To proceed, contact our team for an asset assessment. We'll evaluate your business assets, funding requirements, and circumstances to identify optimal asset-backed solutions. Our process includes asset review, lender recommendation, valuation coordination, and guidance through to facility establishment.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
                  <Link to="/contact"><FileText className="mr-2 h-5 w-5" />Start Application</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="tel:+61485952651"><Phone className="mr-2 h-5 w-5" />Speak with Specialist</a>
                </Button>
              </div>
            </ServiceChapter>

            {/* Guides & Resources Section */}
            <ServiceChapter className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-accent" />
                Guides & Resources
              </h2>
              <p className="text-muted-foreground mb-6">
                Explore our in-depth guides to learn more about this financing option before you apply.
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* Pillar Guide - Featured */}
              <div className="md:col-span-2 lg:col-span-3">
                <a 
                  href="/resources/guides/asset-backed-lending-and-asset-finance"
                  className="block p-6 bg-accent/5 border-2 border-accent/20 rounded-lg hover:border-accent/40 hover:bg-accent/10 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <BookOpen className="h-8 w-8 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">Complete Asset Finance Guide</h3>
                      <p className="text-muted-foreground mb-3">A guide to asset-backed lending: using equipment, vehicles, and property as security for business funding.</p>
                      <span className="text-accent font-medium inline-flex items-center">
                        Read Complete Guide <ArrowRight className="ml-2 h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </a>
              </div>

              <a 
                href="/resources/guides/equipment-finance-and-leasing-australia"
                className="block p-4 border border-border rounded-lg hover:border-accent/40 hover:bg-accent/5 transition-all"
              >
                <h3 className="font-semibold text-foreground mb-2">Equipment Finance & Leasing</h3>
                <p className="text-sm text-muted-foreground mb-2">Financing business equipment, vehicles, and machinery purchases.</p>
                <span className="text-accent text-sm inline-flex items-center">
                  Read Guide <ArrowRight className="ml-1 h-3 w-3" />
                </span>
              </a>
              <a 
                href="/resources/guides/second-mortgages-for-business-guide"
                className="block p-4 border border-border rounded-lg hover:border-accent/40 hover:bg-accent/5 transition-all"
              >
                <h3 className="font-semibold text-foreground mb-2">First & Second Mortgages</h3>
                <p className="text-sm text-muted-foreground mb-2">Property-secured business funding through first and second mortgages.</p>
                <span className="text-accent text-sm inline-flex items-center">
                  Read Guide <ArrowRight className="ml-1 h-3 w-3" />
                </span>
              </a>
              <a 
                href="/resources/guides/caveat-loans-australia-complete-guide"
                className="block p-4 border border-border rounded-lg hover:border-accent/40 hover:bg-accent/5 transition-all"
              >
                <h3 className="font-semibold text-foreground mb-2">Caveat Loans Guide</h3>
                <p className="text-sm text-muted-foreground mb-2">Educational guide to short-term caveat-secured facilities in the Australian market.</p>
                <span className="text-accent text-sm inline-flex items-center">
                  Read Guide <ArrowRight className="ml-1 h-3 w-3" />
                </span>
              </a>
              </div>
            </ServiceChapter>


            {/* FAQs */}
            <FAQSection faqs={faqs} />
          </div>

          {/* Related Reading */}
          <RelatedReading articles={[
            { title: "Asset-Backed Lending and Asset Finance Guide", slug: "asset-backed-lending-and-asset-finance", description: "An overview of asset-backed lending options for businesses" },
            { title: "Short-Term Property Loans: When You Need Fast Finance", slug: "short-term-property-loans-when-you-need-fast-finance", description: "How short-term property-backed structures are assessed" },
            { title: "First Mortgage Loans: Primary Property Finance", slug: "first-mortgage-loans-primary-property-finance", description: "Understanding first mortgage positions and their advantages" }
          ] as RelatedArticle[]} />

          {/* Related Services */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Related Services</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Private Lending</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">Non-bank business-purpose lending using property or other security</p>
                  <Link to="/services/private-lending" className="text-accent hover:underline inline-flex items-center text-sm">
                    Learn More <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Bridging Finance</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">Short-term property-backed business funding where the file fits</p>
                  <Link to="/services/bridging-finance" className="text-accent hover:underline inline-flex items-center text-sm">
                    Learn More <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">First & Second Mortgages</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">Property-secured business finance solutions</p>
                  <Link to="/services/first-second-mortgages" className="text-accent hover:underline inline-flex items-center text-sm">
                    Learn More <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>

          {/* City-specific pages */}
          <section className="mb-16">
            <div className="bg-muted/30 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">Asset-Backed Lending by Location</h2>
              <p className="text-muted-foreground mb-6">
                Explore our city-specific asset-backed lending pages for local market context and commercial funding scenarios:
              </p>
              <div className="flex flex-wrap gap-3">
                <Link 
                  to="/services/asset-backed-lending/sydney" 
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  Sydney <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link 
                  to="/services/asset-backed-lending/melbourne" 
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  Melbourne <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link 
                  to="/services/asset-backed-lending/brisbane" 
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  Brisbane <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link 
                  to="/services/asset-backed-lending/perth" 
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  Perth <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link 
                  to="/services/asset-backed-lending/adelaide" 
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  Adelaide <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link 
                  to="/services/asset-backed-lending/gold-coast" 
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  Gold Coast <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
      </div>
    </>
  );
};

export default AssetBackedLending;
