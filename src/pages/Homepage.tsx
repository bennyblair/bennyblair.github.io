import TransactionEnquiryForm from "@/components/TransactionEnquiryForm";
import TransactionJourneys from "@/components/TransactionJourneys";
import { ENQUIRY_RESPONSE_MESSAGE } from "@/lib/transactions";
import { useRef, useState } from "react";
import { useHomepageMotion } from "@/hooks/use-homepage-motion";
import ProcessJourney from "@/components/ProcessJourney";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import EmetEntityFaq, { HOME_ENTITY_FAQS } from "@/components/EmetEntityFaq";
import { generateOrganizationSchema, generateLocalBusinessSchema, generateFAQPageSchema } from "@/lib/schema-utils";
import { ArrowDown, ArrowRight, Pause, Play, Phone } from "lucide-react";
import type { ArticleSummary } from "@/lib/content";
import homepageContent from "virtual:homepage-content";

const services = [
  { title: "Commercial Property Finance", description: "Property-backed pathways for commercial purchases, refinancing and business-purpose equity release.", link: "/services/commercial-property-finance" },
  { title: "Private Lending", description: "Private and non-bank property-backed finance assessed against purpose, security, total cost and exit evidence.", link: "/services/private-lending" },
  { title: "First & Second Mortgages", description: "Business-purpose mortgage structures for purchases, refinance gaps and property-equity release.", link: "/services/first-second-mortgages" },
  { title: "Bridging Finance", description: "Short-term property finance for settlement and refinance gaps with a documented exit plan.", link: "/services/bridging-finance" },
  { title: "Refinancing Solutions", description: "Review maturing or unsuitable property-backed business debt, including bank-decline and bridge-to-refinance pathways.", link: "/services/refinancing-solutions" },
  { title: "Property Development Finance", description: "Construction and development funding for residential, commercial, and mixed-use projects across Australia.", link: "/services/commercial-property-development" },
];

const homepageCaseImages: Record<string, { src: string; srcSet: string; alt: string }> = {
  "second-mortgage-working-capital-case-study": {
    src: "/images/design/home-heritage-1600.webp",
    srcSet: "/images/design/home-heritage-800.webp 800w, /images/design/home-heritage-1600.webp 1600w",
    alt: "Brick and stone facade of Broughton House in Sydney",
  },
  "case-study-bridging-loan-won-the-property-auction": {
    src: "/images/design/home-acquisition-1600.webp",
    srcSet: "/images/design/home-acquisition-800.webp 800w, /images/design/home-acquisition-1600.webp 1600w",
    alt: "Angular glass commercial building in Melbourne",
  },
};

const Homepage = () => {
  const page = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useHomepageMotion(page, motionPaused);
  const { latestArticles, featuredCaseStudies } = homepageContent;

  // Helper function to check if article is new (within 7 days)
  const isNewArticle = (date: string) => {
    const articleDate = new Date(date);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return articleDate > sevenDaysAgo;
  };

  // Helper function to generate correct article URL based on content type
  const getArticleUrl = (article: ArticleSummary & { contentType: 'guides' | 'case-studies' }) => {
    return `/resources/${article.contentType}/${article.slug}`;
  };

  return (
    <div className="homepage-page" ref={page}>
      <SEO title="Commercial Lending Solutions Australia | Emet Capital"
        description="Commercial lending solutions for Australian businesses, investors, and developers, including private lending, bridging finance, and property-backed funding."
        canonical="/" keywords="commercial lending australia, business finance, private lending, bridging finance, commercial property loans, commercial finance brokers"
        schemas={[generateOrganizationSchema(), generateLocalBusinessSchema(), generateFAQPageSchema(HOME_ENTITY_FAQS)]} />

      <section className="home-hero">
        <svg className="hero-survey" viewBox="0 0 1200 900" fill="none" aria-hidden="true" focusable="false">
          <g className="hero-survey-lines">{Array.from({length: 40}, (_, index) => {
            const angle = index * Math.PI / 20;
            return <line key={index} x1={600 + Math.cos(angle) * 180} y1={380 + Math.sin(angle) * 145} x2={600 + Math.cos(angle) * 1100} y2={380 + Math.sin(angle) * 880} />;
          })}</g>
          <path className="hero-survey-register" d="M580 380h40M600 360v40M80 80h30M80 80v30M1120 80h-30M1120 80v30" />
        </svg>
        <div className="hero-controls"><span>Commercial finance. Australia-wide.</span><button type="button" className="motion-toggle" aria-pressed={motionPaused} onClick={() => setMotionPaused(value => !value)}>{motionPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}{motionPaused ? "Play motion" : "Pause motion"}</button></div>
        <div className="hero-copy">
          <p className="eyebrow">Emet Capital / Commercial finance</p>
          <h1><span className="hero-title-line">Property-Backed </span><span className="hero-title-line">Business Finance</span></h1>
        </div>
        <div className="hero-aside">
          <p className="hero-description">Purchases, refinances, bridging and equity release for business purposes. Residential or commercial property security, Australia-wide.</p>
          <div className="hero-actions">
            <Link className="action-link action-light" to="/contact">Discuss Your Transaction <ArrowRight aria-hidden="true" /></Link>
            <a className="phone-link" href="tel:+61485952651"><Phone aria-hidden="true" />0485 952 651</a>
          </div>
        </div>
        <figure className="hero-image">
          <picture>
            <source media="(max-width: 640px)" type="image/avif" srcSet="/images/design/home-commercial-mobile-600.avif 600w, /images/design/home-commercial-mobile-900.avif 900w" sizes="max(100vw, 65vh)" width="900" height="1350" />
            <source media="(max-width: 640px)" srcSet="/images/design/home-commercial-mobile-600.webp 600w, /images/design/home-commercial-mobile-900.webp 900w" sizes="max(100vw, 65vh)" width="900" height="1350" />
            <source type="image/avif" srcSet="/images/design/home-commercial-1600.avif 1600w, /images/design/home-commercial-2400.avif 2400w" sizes="100vw" />
            <img src="/images/design/home-commercial-1600.webp" srcSet="/images/design/home-commercial-1600.webp 1600w, /images/design/home-commercial-2400.webp 2400w" sizes="100vw" alt="Glass and steel commercial building in Dandenong, Australia" width="2400" height="1800" fetchPriority="high" loading="eager" />
          </picture>
        </figure>
        <a className="hero-scroll" href="#finance-overview" aria-label="Explore Emet Capital"><ArrowDown aria-hidden="true" /><span>Scroll to explore</span></a>
      </section>

      <TransactionJourneys />

      <section id="finance-overview" className="home-positioning section-pad">
        <div className="section-heading" data-motion-enter><p className="eyebrow">The right structure</p><h2>Commercial Finance Specialists for Complex Australian Transactions</h2></div>
        <div className="positioning-copy" data-motion-enter><p>Emet Capital arranges commercial finance across property, business acquisition, working capital, bridging and specialist lending. We compare suitable bank, non-bank and <Link to="/services/private-lending">private-credit options</Link> against the transaction purpose, security, timing and exit rather than promising a particular approval outcome.</p>
          <div className="proof-line"><div><strong>Broker-led</strong><span>Structured Lender Comparison</span></div><div><strong>Australia-wide</strong><span>Commercial Finance Coverage</span></div><div><strong>Case-by-case</strong><span>Lender and Structure Assessment</span></div></div>
        </div>
      </section>

      <section className="home-services section-pad">
        <div className="section-heading" data-motion-enter><p className="eyebrow">Finance solutions</p><h2>Commercial Finance Solutions</h2><p>Business lending options for Australian commercial property investors, developers, and business owners who need fast, flexible finance.</p><Link className="text-link" to="/services">View All Services <ArrowRight aria-hidden="true" /></Link></div>
        <figure className="service-portrait" data-motion-enter><Link to="/services" aria-label="Explore commercial finance solutions"><img decoding="async" fetchPriority="low" src="/images/design/home-services-1200.webp" srcSet="/images/design/home-services-800.webp 800w, /images/design/home-services-1200.webp 1200w, /images/design/home-services-1800.webp 1800w" sizes="(max-width: 700px) 100vw, 50vw" alt="Curved glass facade framing the sky in Melbourne" width="1800" height="2700" loading="lazy" /></Link></figure>
        <div className="service-directory">{services.slice(0,3).map((service,index)=><Link to={service.link} className="service-row" data-motion-enter key={service.link}><span className="row-number">{String(index+1).padStart(2,'0')}</span><div><h3>{service.title}</h3><p>{service.description}</p></div><ArrowRight aria-hidden="true" /></Link>)}<details className="content-disclosure"><summary>More commercial finance solutions <span aria-hidden="true">+</span></summary><div>{services.slice(3).map((service,index)=><Link to={service.link} className="service-row" data-motion-enter key={service.link}><span className="row-number">{String(index+4).padStart(2,'0')}</span><div><h3>{service.title}</h3><p>{service.description}</p></div><ArrowRight aria-hidden="true" /></Link>)}</div></details></div>
        <div className="section-heading"><p>Comparing private lenders in your city? See private lenders in <Link to="/services/private-lending/cities/sydney">Sydney</Link>, <Link to="/services/private-lending/cities/melbourne">Melbourne</Link>, <Link to="/services/private-lending/cities/brisbane">Brisbane</Link>, <Link to="/services/private-lending/cities/perth">Perth</Link>, <Link to="/services/private-lending/cities/adelaide">Adelaide</Link> and <Link to="/services/private-lending/cities/gold-coast">Gold Coast</Link>. Emet Capital is a broker: we compare and arrange third-party lenders for business-purpose loans and do not lend.</p></div>
      </section>

      <section className="home-stories section-pad">
        <div className="section-header" data-motion-enter><div><p className="eyebrow">Finance in context</p><h2>Finance in practice</h2></div><p>Explore the structures, trade-offs and potential outcomes behind commercial finance. These examples explain funding approaches; they are not completed client transactions.</p></div>
        <div className="scenario-grid">{featuredCaseStudies.slice(0,2).map((study,index)=><article className={index === 0 ? "scenario-feature" : "scenario-feature scenario-feature-light"} key={study.slug}>
          {study.featuredImage && <figure className="scenario-media" data-motion-enter><Link to={`/resources/case-studies/${study.slug}`} aria-label={`Read ${study.title}`}><picture>{homepageCaseImages[study.slug] && <source type="image/avif" srcSet={homepageCaseImages[study.slug].srcSet.replaceAll(".webp", ".avif")} sizes="(max-width: 700px) 100vw, 50vw" />}<img decoding="async" fetchPriority="low" src={homepageCaseImages[study.slug]?.src || study.featuredImage} srcSet={homepageCaseImages[study.slug]?.srcSet} sizes="(max-width: 700px) 100vw, 50vw" alt={homepageCaseImages[study.slug]?.alt || study.featuredImageAlt || "Commercial property"} width={1600} height={1185} loading="lazy" /></picture></Link></figure>}
          <div className="scenario-meta"><span>{study.loanType || "Business Finance"}</span></div>
          <Link to={`/resources/case-studies/${study.slug}`} className="scenario-title"><h3>{study.title}</h3><ArrowRight aria-hidden="true" /></Link>
          <div className="scenario-facts"><strong>{study.loanAmount && study.loanAmount !== "N/A" ? study.loanAmount : "Funding scenario"}</strong><span>{study.industry || "Business"}{study.location ? ` / ${study.location}` : ""}</span></div>
          <p>{study.description}</p>
        </article>)}</div><details className="content-disclosure"><summary>Explore more finance scenarios <span aria-hidden="true">+</span></summary><div className="scenario-grid">{featuredCaseStudies.slice(2).map((study)=><article className={"scenario-entry"} key={study.slug}>
          <div className="scenario-meta"><span>{study.loanType || "Business Finance"}</span></div>
          <Link to={`/resources/case-studies/${study.slug}`} className="scenario-title"><h3>{study.title}</h3><ArrowRight aria-hidden="true" /></Link>
          <div className="scenario-facts"><strong>{study.loanAmount && study.loanAmount !== "N/A" ? study.loanAmount : "Funding scenario"}</strong><span>{study.industry || "Business"}{study.location ? ` / ${study.location}` : ""}</span></div>
          <p>{study.description}</p>
        </article>)}</div></details>
        <Link className="text-link" to="/resources/case-studies">View All Case Studies <ArrowRight aria-hidden="true" /></Link>
      </section>

      <section id="how-it-works" className="home-process home-process--architecture section-pad">
        <ProcessJourney paused={motionPaused} />
        <details className="content-disclosure expertise-disclosure"><summary>Why Emet Capital <span aria-hidden="true">+</span></summary>        <div className="broker-rationale"><div><h2>Why Emet Capital</h2><p>A transaction process built around evidence, lender fit and clear trade-offs</p></div><div className="rationale-list">{[
          {label:"Lender Matching",value:"Structured",detail:"Compared against purpose, security and timing"},
          {label:"Transaction Review",value:"Case-by-case",detail:"No guaranteed approval or settlement claim"},
          {label:"Broker Support",value:"Direct",detail:"Commercial-finance guidance from enquiry to settlement"}
        ].map(item=><div key={item.label}><h3>{item.label}</h3><p><strong>{item.value}.</strong> {item.detail}</p></div>)}</div></div>
      <div className="home-about">
        <div className="section-heading"><p className="eyebrow">Commercial expertise</p><h2>Founded on Expertise,<br />Driven by Results</h2><Link className="text-link" to="/about">Learn More About Us <ArrowRight aria-hidden="true" /></Link></div>
        <div className="about-copy"><p>Our team works on commercial lending day to day, with a practical view of how Australian banks, non-bank lenders and private credit assess files. We compare structures across industries and explain what a complete case needs to go to the right lenders.</p><div className="about-specialisms"><span><strong>Specialist</strong> Commercial Finance Focus</span><span><strong>Complex</strong> Transaction Experience</span></div>
          <h3>Nationwide Commercial Finance Coverage</h3><p>Operating across Sydney, Melbourne, Brisbane, Perth, Adelaide, and regional centres, we understand the practical issues in Australian commercial property markets. From CBD high-rise developments to suburban commercial acquisitions, we match the file to Australian regulations, market conditions, and business requirements.</p>
        </div>
      </div>

</details>
      </section>

      <section className="home-articles section-pad">
        <div className="section-header" data-motion-enter><div><p className="eyebrow">Knowledge & perspective</p><h2>Latest Articles & Insights</h2></div><p>Stay informed with our latest guides, case studies, and market insights. Fresh content to help you make smarter financing decisions.</p></div>
        <div className="insight-grid">{latestArticles.slice(0,3).map(article=><article className="insight-entry" data-motion-enter key={article.slug}><div className="article-meta"><span>{article.category}</span>{isNewArticle(article.date)&&<span className="new-label">New</span>}</div><Link to={getArticleUrl(article)}><h3>{article.title}</h3></Link><p>{article.description}</p><div className="article-byline"><span>{article.author}</span><time dateTime={article.date}>{new Date(article.date).toLocaleDateString('en-AU')}</time></div></article>)}</div><details className="content-disclosure"><summary>More articles & insights <span aria-hidden="true">+</span></summary><div className="insight-grid">{latestArticles.slice(3).map(article=><article className="insight-entry" data-motion-enter key={article.slug}><div className="article-meta"><span>{article.category}</span>{isNewArticle(article.date)&&<span className="new-label">New</span>}</div><Link to={getArticleUrl(article)}><h3>{article.title}</h3></Link><p>{article.description}</p><div className="article-byline"><span>{article.author}</span><time dateTime={article.date}>{new Date(article.date).toLocaleDateString('en-AU')}</time></div></article>)}</div></details>
        <div className="resource-links"><p>Explore more resources for your situation</p><Link to="/resources/guides" className="text-link">View All Guides <ArrowRight aria-hidden="true" /></Link><Link to="/resources/case-studies" className="text-link">Browse Case Studies <ArrowRight aria-hidden="true" /></Link><Link to="/resources/insights" className="text-link">Market Insights <ArrowRight aria-hidden="true" /></Link></div>
      </section>

      <EmetEntityFaq className="home-entity-faq" groups={[{ heading: "About Emet Capital: common questions", faqs: HOME_ENTITY_FAQS }]} />

      <section className="home-contact">
        <div className="home-contact-inner section-pad">
        <div className="contact-intro" data-motion-enter><p className="eyebrow">Your next move</p><h2>Ready to Get Started?</h2><p>{ENQUIRY_RESPONSE_MESSAGE}</p><div className="contact-details"><div><h3>Call Us</h3><a href="tel:+61485952651">0485 952 651</a></div><div><h3>Email Us</h3><a href="mailto:enquiry@emetcapital.com.au">enquiry@emetcapital.com.au</a></div><div><h3>Australia Wide</h3><p>Serving all states & territories</p></div></div></div>
        <div className="home-contact-card"><TransactionEnquiryForm formName="homepage-contact" className="home-contact-form" /></div>
        </div>
      </section>
    </div>
  );
};
export default Homepage;
