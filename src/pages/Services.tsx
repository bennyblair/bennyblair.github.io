import ServiceDirectory from "@/components/ServiceDirectory";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Link } from "react-router-dom";
import { 
  Building2, 
  TrendingUp, 
  Shield, 
  Clock,
  CheckCircle,
  ArrowRight,
  Phone,
  DollarSign,
  FileText,
  Calculator,
  Home,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Users,
  Award
} from "lucide-react";

const Services = () => {
  const serviceCategories = [
    {
      id: 'property-finance',
      title: 'Property Finance',
      icon: Building2,
      description: 'Property financing options for commercial purchases and projects',
      services: [
        {
          title: 'Commercial Property Finance',
          description: 'Commercial property loans and urgent settlement finance',
          link: '/services/commercial-property-finance',
          loanRange: '$100K - $50M+',
          terms: 'Short and long-term'
        },
        {
          title: '1st & 2nd Mortgages',
          description: 'Primary and secondary mortgage financing',
          link: '/services/first-second-mortgages',
          loanRange: '$100K - $50M+',
          terms: '1-30 years'
        },
        {
          title: 'Commercial Property Development',
          description: 'Development and construction financing',
          link: '/services/commercial-property-development',
          loanRange: '$500K - $100M+',
          terms: '6-24 months'
        },
        {
          title: 'Bridging Finance',
          description: 'Short-term property bridging loans',
          link: '/services/bridging-finance',
          loanRange: '$200K - $50M+',
          terms: '3-18 months'
        },
        {
          title: 'Refinancing Solutions',
          description: 'Property refinance and restructure',
          link: '/services/refinancing-solutions',
          loanRange: '$250K - $100M+',
          terms: '1-25 years'
        }
      ]
    },
    {
      id: 'business-finance',
      title: 'Business Finance',
      icon: Briefcase,
      description: 'Business growth and operational financing',
      services: [
        {
          title: 'Business Finance Hub',
          description: 'Compare working capital, trade, equipment, acquisition, consolidation, and asset-backed business finance',
          link: '/services/business-finance',
          loanRange: '$50K - $50M+',
          terms: 'Short and long-term'
        },
        {
          title: 'Working Capital',
          description: 'Short-term business operational funding',
          link: '/services/working-capital',
          loanRange: '$50K - $20M+',
          terms: '3-24 months'
        },
        {
          title: 'Equipment Finance',
          description: 'Machinery and equipment funding',
          link: '/services/equipment-finance',
          loanRange: '$25K - $10M+',
          terms: '1-10 years'
        },
        {
          title: 'Business Acquisition',
          description: 'Business purchase and expansion loans',
          link: '/services/business-acquisition',
          loanRange: '$200K - $50M+',
          terms: '1-15 years'
        },
        {
          title: 'Trade Finance',
          description: 'Import/export and trade financing',
          link: '/services/trade-finance',
          loanRange: '$100K - $25M+',
          terms: '30 days - 2 years'
        }
      ]
    },
    {
      id: 'specialized-finance',
      title: 'Specialized Finance',
      icon: Shield,
      description: 'Unique and complex financing solutions',
      services: [
        {
          title: 'Asset-Backed Lending',
          description: 'Loans secured by business assets',
          link: '/services/asset-backed-lending',
          loanRange: '$250K - $200M+',
          terms: '1-25 years'
        },
        {
          title: 'Asset Finance',
          description: 'Asset and equipment financing for business-purpose purchases',
          link: '/services/asset-finance',
          loanRange: '$50K - $10M+',
          terms: '2-7 years'
        },
        {
          title: 'Private Lending',
          description: 'Non-bank private financing solutions',
          link: '/services/private-lending',
          loanRange: '$100K - $100M+',
          terms: '3-36 months'
        },
        {
          title: 'SMSF Lending',
          description: 'Self-managed super fund property loans',
          link: '/services/smsf-lending',
          loanRange: '$150K - $25M+',
          terms: '5-30 years'
        },
        {
          title: 'Debt Consolidation',
          description: 'Business debt restructure and consolidation',
          link: '/services/debt-consolidation',
          loanRange: '$100K - $50M+',
          terms: '1-20 years'
        }
      ]
    }
  ];

  const faqs = [
    {
      question: "What is a commercial loan?",
      answer: "A commercial loan is financing designed for business purposes, including property development, equipment purchases, working capital, and business expansion. Unlike personal loans, commercial loans are secured against business assets or property."
    },
    {
      question: "How quickly can commercial finance be assessed?",
      answer: "Assessment times vary by loan type, security, documentation, and lender appetite. Some simple files may be assessed quickly where documents are complete, while complex development or property finance can take several weeks."
    },
    {
      question: "Do you work with private lenders?",
      answer: "We compare relevant major-bank, non-bank, private and specialist lenders. The available panel and suitable terms depend on the transaction, security, purpose and current lender appetite."
    },
    {
      question: "What security is required for commercial loans?",
      answer: "Security requirements depend on the loan type and amount. Options include property mortgages, business assets, equipment, debentures, or personal guarantees. We'll structure the most suitable security arrangement for your situation."
    },
    {
      question: "Can startups access commercial finance?",
      answer: "Yes, though requirements are stricter. New businesses typically need stronger personal guarantees, higher deposits, or additional security. We help startups understand commercial lending requirements."
    },
    {
      question: "What industries do you serve?",
      answer: "We work across all industries including property development, manufacturing, healthcare, professional services, retail, hospitality, construction, and technology. Our brokers understand industry-specific financing needs."
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FinancialService",
        "name": "Commercial Lending Services Australia",
        "description": "Professional commercial finance brokers providing business loans, property finance, and specialist lending solutions across Australia.",
        "url": "/services",
        "telephone": "0485952651",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "2C/3-5 Anzac Parade",
          "addressLocality": "Kensington",
          "addressRegion": "NSW",
          "postalCode": "2033",
          "addressCountry": "AU"
        },
        "serviceArea": {
          "@type": "Country",
          "name": "Australia"
        },
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Commercial Finance Services",
          "itemListElement": [
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "FinancialProduct",
                "name": "Property Finance",
                "description": "Commercial property loans and development finance"
              }
            },
            {
              "@type": "Offer", 
              "itemOffered": {
                "@type": "FinancialProduct",
                "name": "Business Finance",
                "description": "Working capital, equipment finance, and business loans"
              }
            }
          ]
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqs.map(faq => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      }
    ]
  };

  const process = [
    {
      step: "01",
      title: "Initial Consultation",
      description: "Discuss your requirements and assess your situation",
      icon: Phone
    },
    {
      step: "02", 
      title: "Proposal & Structure",
      description: "Present lending options and terms that fit the file",
      icon: FileText
    },
    {
      step: "03",
      title: "Application & Assessment", 
      description: "Submit application to our lending partners",
      icon: Calculator
    },
    {
      step: "04",
      title: "Settlement & Funding",
      description: "Complete documentation so the lender can settle",
      icon: DollarSign
    }
  ];

  return (
    <>
      <SEO 
        title="Commercial Lending Services Australia | Emet Capital"
        description="Explore commercial lending services in Australia, including property finance, business funding, private lending, and specialist loan solutions."
        canonical="/services"
        keywords="commercial lending services Australia, commercial finance brokers, business finance, property finance, private lending, specialist commercial loans"
        schemas={[structuredData]}
      />

      <div className="services-directory-page min-h-screen py-8">
      <div className="container mx-auto px-4">
        <Breadcrumbs items={[
          { label: "Home", href: "/" },
          { label: "Services" }
        ]} />

        {/* Header */}
        <div className="page-header directory-header">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Commercial Lending Services in Australia | Business & Property Finance
          </h1>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Professional commercial finance brokers comparing bank, non-bank, private and specialist lenders across Australia.
            We work to move applications quickly; timeframes depend on the lender and the deal.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="bg-accent hover:bg-accent-light text-accent-foreground">
              <a href="tel:+61485952651">
                <Phone className="mr-2 h-5 w-5" />
                Call 0485 952 651
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/contact">Make an enquiry</Link>
            </Button>
          </div>
        </div>

        <ServiceDirectory categories={serviceCategories} />

        <section className="services-advice interior-section">
          {/* Key Takeaways */}
          <div className="services-benefits">
            <h2>
              Key Benefits of Our Commercial Lending Services
            </h2>
            <div className="services-benefit-list">
              <div className="service-benefit">
                <CheckCircle className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <span>Access $50K–$200M+ funding across all loan types</span>
              </div>
              <div className="service-benefit">
                <CheckCircle className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <span>Loans for property, business, equipment, trade, and SMSF</span>
              </div>
              <div className="service-benefit">
                <CheckCircle className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                  <span>Faster assessment may be possible with private lending options</span>
              </div>
              <div className="service-benefit">
                <CheckCircle className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <span>Flexible terms from 30 days to 30 years</span>
              </div>
              <div className="service-benefit">
                <CheckCircle className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <span>Trusted by Australian businesses nationwide</span>
              </div>
              <div className="service-benefit">
                <CheckCircle className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <span>Specialist commercial finance experience</span>
              </div>
            </div>
          </div>


        <details className="service-depth service-depth--guidance"><summary className="service-depth-heading"><h2>How to compare lending options</h2><span aria-hidden="true">+</span></summary>
        {/* SEO Overview */}
        <div className="services-overview">
          <h2 className="text-2xl font-semibold mb-4">Commercial Finance Broking Services</h2>
          <p>
            Emet Capital helps Australian businesses, investors, and developers compare commercial lending services across property finance, business funding, and specialist loan scenarios. This page is your starting point if you want to understand which loan type may fit your objective, how lenders typically assess a deal, and where a bank, non-bank, or private lender structure may be more suitable.
          </p>
        </div>

        {/* Hub Intro */}
        <section className="services-decisions">
          <div className="services-decision-layout">
            <div className="services-hub-guidance">
              <div>
                <h2 className="text-2xl font-bold mb-4">How to use this services hub</h2>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Not every commercial lending solution is built for the same borrower or transaction. Some facilities are designed for speed. Others are built around longer terms, lower rates, or more complex security structures. This hub brings those options together in one place so you can compare loan types before you enquire.
                </p>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  If you're weighing short-term funding, start with <Link to="/services/bridging-finance" className="text-accent underline-offset-4 hover:underline">bridging finance</Link> or <Link to="/services/private-lending" className="text-accent underline-offset-4 hover:underline">private lending</Link>. If you're planning a longer-term business or property strategy, compare <Link to="/services/first-second-mortgages" className="text-accent underline-offset-4 hover:underline">first and second mortgages</Link>, <Link to="/services/commercial-property-development" className="text-accent underline-offset-4 hover:underline">commercial property development finance</Link>, and <Link to="/services/working-capital" className="text-accent underline-offset-4 hover:underline">working capital solutions</Link>.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We’ve organised the services below by use case, funding style, and borrower need so the page works as a genuine commercial lending reference point rather than just a directory.
                </p>
              </div>
            </div>

            <div className="services-comparison-ledger">
              <div>
                <h2 className="text-2xl font-bold mb-4">What borrowers usually want to compare</h2>
                <div className="space-y-4 text-muted-foreground">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Speed vs cost</h3>
                    <p>Private and short-term lenders may move faster, while major lenders typically focus on lower pricing and stronger documentation.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Security type</h3>
                    <p>Some loans are property-backed, while others lean more heavily on business cash flow, equipment value, or trade assets.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Loan purpose</h3>
                    <p>Acquisition, development, refinance, debtor pressure, tax debt, stock purchases, and partner buyouts often need different structures.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Exit strategy</h3>
                    <p>Shorter-term facilities typically work best where there is a clear refinance, sale, or business cash event supporting repayment.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        </details>
        </section>

        {/* Industry Use Cases */}
        <details className="service-depth"><summary className="service-depth-heading"><h2 className="text-3xl font-bold mb-4">
              <Building2 className="inline-block w-8 h-8 mr-3 text-accent" />
              Industries We <span className="gradient-text">Serve</span>
            </h2><span aria-hidden="true">+</span></summary><section className="services-industries services-editorial-section">
          <div className="text-center mb-12">

            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our commercial finance brokers understand the unique requirements of different industries across Australia
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                industry: "Property Developers",
                description: "Development finance, bridging loans, and construction funding solutions",
                useCases: ["Site acquisition", "Construction finance", "Pre-sales funding"]
              },
              {
                industry: "Manufacturing & SMEs", 
                description: "Equipment finance, working capital, and business expansion loans",
                useCases: ["Machinery purchases", "Cash flow support", "Business acquisition"]
              },
              {
                industry: "Healthcare & Medical",
                description: "Practice loans, equipment finance, and medical fitout funding",
                useCases: ["Medical equipment", "Practice acquisition", "Clinic expansion"]
              },
              {
                industry: "Professional Services",
                description: "Office fitouts, working capital, and business acquisition finance",
                useCases: ["Office expansion", "Technology upgrades", "Partner buyouts"]
              }
            ].map((industry, index) => (
              <Card key={index} className="premium-card">
                <CardContent className="p-6">
                  <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
                    <Award className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{industry.industry}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{industry.description}</p>
                  <ul className="space-y-1">
                    {industry.useCases.map((useCase, idx) => (
                      <li key={idx} className="flex items-center text-xs">
                        <CheckCircle className="w-3 h-3 text-accent mr-2 flex-shrink-0" />
                        {useCase}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section></details>

        {/* Illustrative example scenarios */}
        <details className="service-depth"><summary className="service-depth-heading"><h2 className="text-3xl font-bold mb-4">
              <Users className="inline-block w-8 h-8 mr-3 text-accent" />
              Illustrative <span className="gradient-text">example scenarios</span>
            </h2><span aria-hidden="true">+</span></summary><section className="services-stories services-editorial-section">
          <div className="text-center mb-12">

            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              These examples are illustrative only. They are not case studies or records of completed client deals.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                heading: "Staged development funding",
                type: "Development Finance",
                industry: "Illustrative example · Property Development",
                structure: "Development finance compared across lenders that can fund in stages against a defined exit.",
                scenario: "A multi-stage residential project needs construction funding released as works complete.",
                link: "/services/commercial-property-development"
              },
              {
                heading: "Plant replacement funding",
                type: "Equipment Finance",
                industry: "Illustrative example · Manufacturing",
                structure: "Equipment finance using the plant as security, with repayments considered against the trading cycle.",
                scenario: "A manufacturer needs to replace a production line while cash flow still varies by season.",
                link: "/services/equipment-finance"
              },
              {
                heading: "Expansion cash-flow gap",
                type: "Working Capital",
                industry: "Illustrative example · Professional Services",
                structure: "A working-capital facility sized to the expansion cash-flow gap, with repayment from trading receipts.",
                scenario: "A professional services firm is opening additional offices and needs cash for fit-out and payroll timing.",
                link: "/services/working-capital"
              }
            ].map((story, index) => (
              <Link to={story.link} key={index} className="block">
                <Card className="premium-card h-full hover:border-accent/40 transition-colors">
                  <CardContent className="p-6">
                    <div className="text-center mb-4">
                      <div className="text-3xl font-bold gradient-text mb-2">{story.heading}</div>
                      <Badge className="bg-accent/20 text-accent mb-2">{story.type}</Badge>
                      <div className="text-sm text-muted-foreground">{story.industry}</div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="font-semibold text-sm">Scenario:</span>
                        <p className="text-sm text-muted-foreground">{story.scenario}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-sm">Structure:</span>
                        <p className="text-sm text-muted-foreground">{story.structure}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-accent/20 text-center">
                      <span className="text-accent text-sm font-medium inline-flex items-center">
                        Learn about {story.type} <ArrowRight className="ml-1 h-4 w-4" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section></details>

        {/* Comparison Table */}
        <details className="service-depth"><summary className="service-depth-heading"><h2 className="text-3xl font-bold mb-4">
              Bank vs Private Lender <span className="gradient-text">Comparison</span>
            </h2><span aria-hidden="true">+</span></summary><section className="services-lenders services-editorial-section">
          <div className="text-center mb-12">

            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Understanding your commercial lending options in the Australian market
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <div className="min-w-full">
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="premium-card">
                  <CardHeader className="text-center">
                    <CardTitle className="text-accent">Traditional Banks</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Approval Time:</span>
                        <span className="text-sm">4-8 weeks</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Interest Rates:</span>
                        <span className="text-sm">Lower (3-8%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Documentation:</span>
                        <span className="text-sm">Extensive</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Flexibility:</span>
                        <span className="text-sm">Limited</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Best For:</span>
                        <span className="text-sm">Established businesses</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="premium-card border-accent/50">
                  <CardHeader className="text-center bg-accent/10">
                    <CardTitle className="text-accent">Our Broker Network</CardTitle>
                    <Badge className="bg-accent text-accent-foreground">Recommended</Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Approval Time:</span>
                        <span className="text-sm font-bold text-accent">1-3 weeks</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Interest Rates:</span>
                        <span className="text-sm">Competitive (varies)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Documentation:</span>
                        <span className="text-sm">Broker-prepared</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Flexibility:</span>
                        <span className="text-sm font-bold text-accent">High</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Best For:</span>
                        <span className="text-sm">All business types</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="premium-card">
                  <CardHeader className="text-center">
                    <CardTitle className="text-primary">Private Lenders</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Approval Time:</span>
                        <span className="text-sm">Depends on the lender and the deal</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Interest Rates:</span>
                        <span className="text-sm">Higher (8-15%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Documentation:</span>
                        <span className="text-sm">Minimal</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Flexibility:</span>
                        <span className="text-sm">Very High</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Best For:</span>
                        <span className="text-sm">Urgent funding</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section></details>
        {/* Commercial Lending Fit Section */}
        <details className="service-depth"><summary className="service-depth-heading"><h2 className="text-3xl font-bold mb-6 text-center">Which commercial lending service may fit your scenario?</h2><span aria-hidden="true">+</span></summary><section className="services-fit services-editorial-section">
          <div className="max-w-5xl mx-auto">

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="premium-card">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Property-led transactions</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    If the property is central to the deal, borrowers usually compare development finance, bridging finance, refinance options, and first or second mortgage structures first. These facilities may suit acquisitions, residual stock exits, refinance deadlines, or projects where the asset drives the credit decision.
                  </p>
                  <div className="space-y-2 text-sm">
                    <Link to="/services/commercial-property-development" className="block text-accent hover:underline">Commercial property development finance</Link>
                    <Link to="/services/bridging-finance" className="block text-accent hover:underline">Bridging finance</Link>
                <Link to="/services/commercial-property-finance" className="block text-accent hover:underline">Commercial property finance</Link>
                <Link to="/services/refinancing-solutions" className="block text-accent hover:underline">Refinancing solutions</Link>
                  </div>
                </CardContent>
              </Card>

              <Card className="premium-card">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Business-led transactions</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Where the deal is more about operations, growth, or cash flow than pure property strategy, working capital, trade finance, business acquisition funding, and equipment finance may be more suitable. These structures typically depend on transaction purpose, turnover, assets, and repayment path.
                  </p>
                  <div className="space-y-2 text-sm">
                    <Link to="/services/working-capital" className="block text-accent hover:underline">Working capital</Link>
                    <Link to="/services/business-acquisition" className="block text-accent hover:underline">Business acquisition finance</Link>
                    <Link to="/services/trade-finance" className="block text-accent hover:underline">Trade finance</Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section></details>

        {/* City Coverage Section */}
        <details className="service-depth"><summary className="service-depth-heading"><h2 className="text-3xl font-bold mb-6 text-center">Commercial finance by city</h2><span aria-hidden="true">+</span></summary><section className="services-cities services-editorial-section">
          <div className="max-w-5xl mx-auto">

            <p className="text-muted-foreground text-center max-w-3xl mx-auto mb-8 leading-relaxed">
              Local market conditions can affect lender appetite, valuation timing, security review, and settlement pressure. These city pages explain common scenarios across the main service lines.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="premium-card">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Commercial bridging finance</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <Link to="/services/bridging-finance/cities/sydney" className="text-accent hover:underline">Sydney</Link>
                    <Link to="/services/bridging-finance/cities/melbourne" className="text-accent hover:underline">Melbourne</Link>
                    <Link to="/services/bridging-finance/cities/brisbane" className="text-accent hover:underline">Brisbane</Link>
                    <Link to="/services/bridging-finance/cities/perth" className="text-accent hover:underline">Perth</Link>
                    <Link to="/services/bridging-finance/cities/adelaide" className="text-accent hover:underline">Adelaide</Link>
                    <Link to="/services/bridging-finance/cities/gold-coast" className="text-accent hover:underline">Gold Coast</Link>
                  </div>
                </CardContent>
              </Card>

              <Card className="premium-card">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Private lending</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <Link to="/services/private-lending/cities/sydney" className="text-accent hover:underline">Sydney</Link>
                    <Link to="/services/private-lending/cities/melbourne" className="text-accent hover:underline">Melbourne</Link>
                    <Link to="/services/private-lending/cities/brisbane" className="text-accent hover:underline">Brisbane</Link>
                    <Link to="/services/private-lending/cities/perth" className="text-accent hover:underline">Perth</Link>
                    <Link to="/services/private-lending/cities/adelaide" className="text-accent hover:underline">Adelaide</Link>
                    <Link to="/services/private-lending/cities/gold-coast" className="text-accent hover:underline">Gold Coast</Link>
                  </div>
                </CardContent>
              </Card>

              <Card className="premium-card">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Asset-backed lending</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <Link to="/services/asset-backed-lending/sydney" className="text-accent hover:underline">Sydney</Link>
                    <Link to="/services/asset-backed-lending/melbourne" className="text-accent hover:underline">Melbourne</Link>
                    <Link to="/services/asset-backed-lending/brisbane" className="text-accent hover:underline">Brisbane</Link>
                    <Link to="/services/asset-backed-lending/perth" className="text-accent hover:underline">Perth</Link>
                    <Link to="/services/asset-backed-lending/adelaide" className="text-accent hover:underline">Adelaide</Link>
                    <Link to="/services/asset-backed-lending/gold-coast" className="text-accent hover:underline">Gold Coast</Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section></details>

        {/* Process Section */}
        <section className="services-process services-editorial-section">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              How Does Our Commercial Lending <span className="gradient-text">Process Work?</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Simple steps from enquiry through lender assessment and settlement across Australia
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {process.map((step, index) => (
              <Card key={index} className="premium-card text-center">
                <CardContent className="p-6">
                  <div className="mx-auto mb-4 p-4 bg-accent/10 rounded-full w-fit">
                    <step.icon className="h-8 w-8 text-accent" />
                  </div>
                  <div className="text-3xl font-bold gradient-text mb-2">{step.step}</div>
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="faq-section mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Frequently asked <span className="gradient-text">questions</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Common questions about commercial lending and our brokerage services in Australia
            </p>
          </div>
          
          <Card className="faq-frame premium-card max-w-4xl mx-auto">
            <CardContent className="pt-6">
              <Accordion type="single" collapsible className="faq-list w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem className="faq-item" key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </section>

        {/* Enhanced CTA Section */}
        <section className="interior-enquiry text-center py-16 bg-gradient-to-r from-accent to-accent-light rounded-2xl mb-8">
          <div className="max-w-4xl mx-auto px-8">
            <h2 className="text-4xl font-bold text-accent-foreground mb-4">
              Looking for Flexible Commercial Lending in Australia?
            </h2>
            <p className="text-xl text-accent-foreground/90 mb-6">
              Our commercial finance brokers will compare suitable lenders and explain the trade-offs for your file.
            </p>
            <div className="bg-accent-foreground/10 rounded-xl p-6 mb-8">
              <div className="grid md:grid-cols-3 gap-4 text-accent-foreground">
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-semibold">Broad Lender Comparison</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-semibold">Commercial Finance Experience</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-semibold">Trusted Nationwide</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild 
                size="lg"
                className="bg-white hover:bg-gray-100 text-accent px-8 py-4 text-lg"
              >
                <Link to="/contact">
                  <ArrowRight className="mr-2 h-5 w-5" />
                  Start Your Application Today
                </Link>
              </Button>
              <Button 
                asChild 
                size="lg" 
                variant="outline"
                className="border-accent-foreground text-accent-foreground hover:bg-accent-foreground hover:text-accent px-8 py-4 text-lg"
              >
                <a href="tel:+61485952651">
                  <Phone className="mr-2 h-5 w-5" />
                  Call us on 0485 952 651
                </a>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
    </>
  );
};

export default Services;
