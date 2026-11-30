import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Building2, Clock, Star } from "lucide-react";
import { getContentSummaries } from "@/lib/content";
import { generateCollectionPageSchema } from "@/lib/schema-utils";
import SEO from "@/components/SEO";
import DirectoryFilters from "@/components/DirectoryFilters";

const CaseStudies = () => {
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Resources", href: "/resources" },
    { label: "Case Studies" }
  ];

  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const publishedCaseStudies = getContentSummaries("case-studies");
  const latestCaseStudy = publishedCaseStudies[0] ?? null;

  // Helper function to check if case study is "new" (within 7 days)
  const isNewCaseStudy = (date: string) => {
    const articleDate = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - articleDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  const industries = ["All", ...Array.from(new Set(publishedCaseStudies.map(study => study.industry || study.category))).sort()];

  // Filter case studies by industry
  const filteredCaseStudies = selectedIndustry === "All" 
    ? publishedCaseStudies 
    : publishedCaseStudies.filter(study => (study.industry || study.category) === selectedIndustry);

  // Featured case study (second one to avoid duplication with latest)
  const featuredCase = publishedCaseStudies[1];

  return (
    <div className="case-directory-page min-h-screen py-8">
      <SEO 
        title="Commercial Finance Example Scenarios | Emet Capital"
        description="Worked examples of situations business borrowers bring to a commercial finance broker. They are illustrative, not client results. Terms depend on security, documents, lender and timing."
        canonical="/resources/case-studies"
        keywords="commercial finance example scenarios, commercial lending case studies, bridging finance examples, asset finance examples, Australian business finance"
        schemas={[generateCollectionPageSchema(
          "Commercial Finance Example Scenarios",
          "Worked examples of situations business borrowers bring to a commercial finance broker. They are illustrative, not client results.",
          "https://emetcapital.com.au/resources/case-studies",
          publishedCaseStudies.length
        )]}
      />
      
      <div className="container mx-auto px-4">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Header */}
        <div className="page-header directory-header">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Commercial Finance Example Scenarios
          </h1>
          <p className="text-xl text-muted-foreground">
            Worked examples of situations business borrowers bring to a commercial finance broker. They are illustrative, not client results. Terms and outcomes in a real application depend on the security, documents, lender and timing.
          </p>
        </div>

<details className="directory-guidance"><summary>Understanding these finance examples <span aria-hidden="true">+</span></summary>
        {/* Indexing Support Section */}
        <Card className="case-context-panel mb-12 bg-secondary-blue">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-secondary-blue-foreground mb-4">What these case studies show</h2>
            <p className="text-secondary-blue-foreground/90 mb-4">
              Each case study explains a commercial lending problem, the funding structure used, the evidence a lender would typically review, and the exit or repayment pathway. They are designed to help business borrowers compare scenarios, not to promise that the same terms or outcome will apply.
            </p>
            <div className="grid md:grid-cols-2 gap-4 text-secondary-blue-foreground/90">
              <div>
                <h3 className="font-semibold mb-2">Property-backed examples</h3>
                <ul className="space-y-2">
                  <li><Link className="underline" to="/resources/guides/bridging-finance-australia-complete-property-guide">Commercial bridging finance</Link> explains a short settlement-gap structure.</li>
                  <li><Link className="underline" to="/resources/guides/commercial-property-development-finance">Commercial property development finance</Link> explains the broader funding principles.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Business cash-flow examples</h3>
                <ul className="space-y-2">
                  <li><Link className="underline" to="/resources/guides/asset-backed-lending-and-asset-finance">Asset-backed lending and asset finance</Link> covers equipment and asset security.</li>
                  <li><Link className="underline" to="/resources/guides/business-acquisition-finance-australia">Business acquisition finance</Link> explains purchase funding and integration planning.</li>
                </ul>
              </div>
            </div>
            <p className="text-secondary-blue-foreground/90 mt-4">
              Information is general only and not financial advice. Lending availability depends on borrower circumstances, security, purpose, lender appetite, and supporting documents.
            </p>
          </CardContent>
        </Card>

</details>
        <div className="case-editorial-picks" hidden={selectedIndustry !== "All"}>
        {/* Latest Case Study Hero Section */}
        {latestCaseStudy && (
          <Card className="mb-8 bg-gradient-to-r from-accent/10 to-accent-light/10 border-accent/20">
            <CardContent className="p-8">
              <div className="flex items-center mb-4">
                {isNewCaseStudy(latestCaseStudy.date) && (
                  <span className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-medium mr-3">
                    NEW
                  </span>
                )}
                <Star className="w-5 h-5 text-accent mr-2" />
                <span className="text-sm font-medium text-accent">Latest Case Study</span>
              </div>
              <div className="case-pick-layout">
                <div className="lg:col-span-2">
                  <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
                    {latestCaseStudy.title}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-6">
                    {latestCaseStudy.description}
                  </p>
                  <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-6">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {latestCaseStudy.readingTime} min read
                    </div>
                    <span className="bg-accent/20 text-accent px-3 py-1 rounded-full">
                      {latestCaseStudy.category}
                    </span>
                    <span className="text-muted-foreground">
                      {new Date(latestCaseStudy.date).toLocaleDateString('en-AU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
                <div className="text-center lg:text-right">
                  <Button 
                    asChild 
                    size="lg"
                    className="bg-gradient-to-r from-accent to-accent-light hover:from-accent-dark hover:to-accent text-accent-foreground"
                  >
                    <Link to={`/resources/case-studies/${latestCaseStudy.slug}`}>
                      Read Latest Case Study
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Featured Case Study */}
        {featuredCase && (
          <Card className="mb-12 bg-gradient-to-r from-accent/5 to-accent-light/5 border-accent/20">
            <CardContent className="p-8">
              <div className="flex items-center mb-4">
                <Star className="w-5 h-5 text-accent mr-2" />
                <span className="text-sm font-medium text-accent">Featured Case Study</span>
              </div>
              <div className="case-pick-layout">
                <div>
                  <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
                    {featuredCase.title}
                  </h2>
                  {featuredCase.challenge && (
                    <p className="text-lg text-muted-foreground mb-6">
                      Challenge: {featuredCase.challenge}
                    </p>
                  )}
                </div>
                <div className="space-y-4">
                  <div className="case-entry-facts">
                    <div className="bg-secondary-blue p-4 rounded-lg text-center">
                      <Building2 className="w-8 h-8 text-secondary-blue-foreground mx-auto mb-2" />
                      <div className="text-lg font-bold text-secondary-blue-foreground">{featuredCase.industry || featuredCase.category}</div>
                      <div className="text-sm text-muted-foreground">Industry</div>
                    </div>
                  </div>
                  <Button 
                    asChild 
                    size="lg" 
                    className="w-full bg-gradient-to-r from-accent to-accent-light hover:from-accent-dark hover:to-accent text-accent-foreground"
                  >
                    <Link to={`/resources/case-studies/${featuredCase.slug}`}>
                      Read Full Case Study
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        </div>
        <DirectoryFilters id="case-industry" label="Browse by industry" value={selectedIndustry} options={industries.map(label => ({label, count: label === "All" ? publishedCaseStudies.length : publishedCaseStudies.filter(study => (study.industry || study.category) === label).length}))} count={filteredCaseStudies.length} noun="case studies" onChange={setSelectedIndustry} />

        {/* Case Studies Grid */}
        <div className="case-directory-grid">
          {filteredCaseStudies.filter(study => selectedIndustry !== "All" || study.slug !== latestCaseStudy?.slug).map((study) => (
            <Card key={study.slug} className="case-directory-entry">
              <CardContent className="p-6">
                <span className="inline-block text-sm font-medium text-accent bg-accent/10 px-3 py-1 rounded-full mb-3">
                  {study.industry || study.category}
                </span>
                
                <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {study.title}
                </h3>
                
                <div className="space-y-3 mb-4">
                  {study.challenge && (
                    <div>
                      <div className="text-sm font-medium text-foreground">Challenge:</div>
                      <div className="text-sm text-muted-foreground">{study.challenge}</div>
                    </div>
                  )}
                  {study.location && (
                    <div>
                      <div className="text-sm font-medium text-foreground">Location:</div>
                      <div className="text-sm text-muted-foreground">{study.location}</div>
                    </div>
                  )}
                </div>

                <Button asChild variant="outline" className="w-full">
                  <Link to={`/resources/case-studies/${study.slug}`}>
                    View Details
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Results Summary */}
        <section className="mt-16 py-12 bg-muted rounded-2xl">
          <div className="text-center max-w-4xl mx-auto px-8">
            <h2 className="text-3xl font-bold text-foreground mb-8">
              Commercial Finance Experience
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">Tailored</div>
                <div className="text-muted-foreground">Lender Matching</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">Variable</div>
                <div className="text-muted-foreground">Transaction Timeframes</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">Broad</div>
                <div className="text-muted-foreground">Commercial Experience</div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="interior-enquiry case-studies-closing-cta text-center mt-16 py-12 bg-gradient-to-r from-primary to-primary-light rounded-2xl">
          <div className="max-w-2xl mx-auto px-8">
            <h2 className="text-2xl font-bold text-primary-foreground mb-4">
              Talk through your scenario
            </h2>
            <p className="text-primary-foreground/90 mb-6">
              If a situation like these examples is in front of you, a commercial finance broker can walk through the security, documents, lender and timing with you.
            </p>
            <Button 
              asChild 
              size="lg"
              className="bg-accent hover:bg-accent-dark text-accent-foreground"
            >
              <Link to="/contact">Start Your Application</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CaseStudies;
