import ServiceChapter from "@/components/ServiceChapter";
import TransactionJourneys from "@/components/TransactionJourneys";
import SEO from "@/components/SEO";
import { generateFAQPageSchema, generateServiceSchema } from "@/lib/schema-utils";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  FileText,
  Landmark,
  Phone,
  Shield,
} from "lucide-react";
import FAQSection, { FAQItem } from "@/components/FAQSection";
import RelatedReading, { RelatedArticle } from "@/components/RelatedReading";
import DiscoveryGuides from "@/components/DiscoveryGuides";
import PropertyFinanceDisclosure from "@/components/PropertyFinanceDisclosure";
import TransactionEnquiryForm from "@/components/TransactionEnquiryForm";
import CallbackEnquiryForm from "@/components/CallbackEnquiryForm";
import { EnquiryCta } from "@/components/EnquiryCta";

const processSteps = [
  {
    title: "Purpose and property brief",
    detail:
      "We record what the funding is for, the property, who occupies it, the buying or borrowing entity, the deadline and the existing debt. Unknowns are written down as unknowns. This is a broker conversation, not a lender application or an approval.",
  },
  {
    title: "Valuation and lease readiness",
    detail:
      "Before a lender is approached we check what a valuer and a lender's solicitor will ask for: the contract or title, leases and rent evidence for an investment property, and trading evidence for an owner-occupier. Gaps found now are cheaper than gaps found after a valuation is ordered.",
  },
  {
    title: "Lender selection",
    detail:
      "We shortlist the bank, non-bank or private lenders whose policy fits this property type, location, occupancy and purpose. A specialised or regional property narrows the list. We say so rather than sending the file everywhere.",
  },
  {
    title: "Terms side by side",
    detail:
      "Indicative responses are compared on one sheet: net funds after known costs, the interest basis, the term and review dates, covenants, and what happens at maturity. Indicative terms are not an approval.",
  },
  {
    title: "Credit, legal and settlement",
    detail:
      "If you proceed, the lender assesses the file, instructs its valuation and issues its documents. We track conditions with your solicitor and accountant. The lender decides whether and when funds settle.",
  },
];

const documentChecklist = [
  {
    title: "Transaction and deadline",
    items: [
      "Contract of sale, option, or written offer, with the settlement date",
      "For a refinance, the current facility documents, maturity date and a payout figure",
      "A one-page note of the business purpose, amount required and how the rest of the purchase or refinance is funded",
      "Solicitor details and any known conditions that can delay settlement",
    ],
  },
  {
    title: "Property, title and occupancy",
    items: [
      "Address, title search or rates notice, and who holds the property",
      "For an investment property: current leases, rent schedule, options and remaining term",
      "For owner-occupied premises: how the trading business uses the building, and any related-party lease",
      "Any vacancy, holdover, rent arrears, or works that affect occupation or income",
    ],
  },
  {
    title: "Borrower, entity and existing debt",
    items: [
      "Company, trust and ABN or ACN documents, plus identification for directors and guarantors",
      "Statements and payout figures for existing mortgages, caveats or other secured debt",
      "Financial statements, BAS and tax returns for the trading business where the occupier is the borrower",
      "A practical repayment or exit path: trading cash flow, rent, sale, refinance, or another evidenced event",
    ],
  },
];

const CommercialPropertyFinance = () => {
  const faqs: FAQItem[] = [
    {
      question: "Does Emet Capital lend money for commercial property?",
      answer:
        "No. Emet Capital is a commercial finance broker, not a lender. It structures and arranges commercial property finance through its panel of commercial and private lenders. We prepare the transaction, compare suitable bank, non-bank and private lenders, and coordinate the file. The lender decides whether to approve, sets the terms and controls settlement.",
    },
    {
      question: "What types of commercial property can be financed?",
      answer:
        "Offices, warehouses and industrial units, shops, medical and professional suites, mixed-use buildings and owner-occupied business premises may be considered. Specialised, vacant or single-tenant properties and some regional locations narrow the lender pool and can change the terms. Residential property can also be offered as security for a business-purpose loan, subject to the lender.",
    },
    {
      question: "How much deposit or equity do lenders expect?",
      answer:
        "There is no single figure. Lenders set the maximum loan by property type, location, lease or trading income, borrower strength, purpose and the valuation they accept. Specialised or vacant property usually needs more equity. Budget separately for duty, legal, valuation and other purchase costs.",
    },
    {
      question: "Does it matter whether my business will occupy the property?",
      answer:
        "Yes. For owner-occupied premises, lenders look mainly at whether the trading business can meet the repayments. For an investment property, they look at the lease, the tenant, the remaining lease term and vacancy risk. The same building can be assessed differently depending on who occupies it.",
    },
    {
      question: "What if my bank approval will not be ready before settlement?",
      answer:
        "Some borrowers use a short-term bridge or a private first or second mortgage while the longer-term loan finishes. That only works when the bank process is genuinely under way and the delay is about timing, not about whether the loan can be repaid. We compare the cost of a short-term facility with the cost of a settlement extension before suggesting one.",
    },
    {
      question: "What documents should I have ready?",
      answer:
        "Useful documents include the contract of sale, title or rates notice, current loan payout figures, company or trust documents, ID, details of the security property, solicitor contacts, and evidence of the planned exit such as a sale, refinance, or business event.",
    },
    {
      question: "Do you arrange home loans or personal borrowing?",
      answer:
        "No. Emet Capital discusses business-purpose and commercial investment finance only. It does not arrange residential home loans or personal consumer credit.",
    },
  ];

  const serviceSchema = generateServiceSchema(
    "Commercial Property Finance",
    "Emet Capital is a commercial finance broker that structures and arranges finance for business premises and commercial investment property in Australia through its panel of commercial and private lenders. It is not a lender and does not fund loans.",
    "https://emetcapital.com.au/services/commercial-property-finance"
  );

  return (
    <>
      <SEO
        title="Commercial Property Finance Broker Australia | Emet Capital"
        description="Broker-arranged commercial property finance in Australia for buying, refinancing or releasing equity. Bank, non-bank and private lenders compared on one sheet."
        canonical="/services/commercial-property-finance"
        keywords="commercial property finance broker, commercial property loan, commercial mortgage broker, owner-occupier commercial loan, commercial investment property finance"
        schemas={[
          {
            ...serviceSchema,
            provider: {
              ...serviceSchema.provider,
              description: "Commercial finance broker. Emet Capital does not fund loans.",
            },
          },
          generateFAQPageSchema(faqs),
        ]}
      />

      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: "Commercial Property Finance" },
            ]}
          />

          <div className="page-header text-center max-w-4xl mx-auto mb-16">
            <Badge className="mb-4 bg-accent/10 text-accent">Commercial Property Finance</Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Commercial property finance in Australia, arranged by a broker
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Commercial property finance is business-purpose funding secured by property: buying
              premises for your own business, buying or refinancing a leased investment, or releasing
              equity from property you already own. Emet Capital is a commercial finance broker, not a
              lender. It structures and arranges bank, non-bank and private commercial property funding
              through its panel of commercial and private lenders for business owners, investors and
              developers. An enquiry starts a broker discussion of the transaction. It is not a lender
              application and not an approval.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
                <Link to="/contact?purpose=purchase" data-analytics-event="property_pillar_enquiry" data-transaction-purpose="purchase">
                  <FileText className="mr-2 h-5 w-5" />
                  Discuss Scenario
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="tel:+61485952651">
                  <Phone className="mr-2 h-5 w-5" />
                  Call 0485 952 651
                </a>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-3">Or <a href="#enquire" className="underline">send a short enquiry on this page</a>, or email <a href="mailto:enquiry@emetcapital.com.au" className="underline">enquiry@emetcapital.com.au</a>.</p>
          </div>

          <CallbackEnquiryForm initialPurpose="purchase" />
          <PropertyFinanceDisclosure />
          <TransactionJourneys />
          <div className="service-body max-w-4xl mx-auto space-y-12 mb-16">
            <ServiceChapter className="bg-muted/30 rounded-2xl p-6 border border-border">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                What commercial property finance covers
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                In Australia, commercial property finance covers offices, warehouses and industrial
                units, shops, medical and professional suites, mixed-use buildings, and owner-occupied
                business premises. The facility is assessed on the property, who occupies it, the
                borrower entity, the income that will repay it, the equity available, and the date you
                need funds. A longer-term bank facility, a non-bank loan and a short-term private
                facility solve different problems. We compare them on the same amount and the same
                dates so the trade-offs are visible before you choose.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Emet Capital packages the file, tests occupancy and security, shortlists lenders that
                can actually consider this asset, and coordinates valuation, documents and settlement.
                It does not advance the money. Residential or commercial property may be offered as
                security for a business-purpose facility, subject to the lender.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Land subdivision and construction funding is a separate service: see{" "}
                <Link to="/services/commercial-property-development" className="text-accent underline">
                  commercial property development finance
                </Link>
                . Property-backed business funding behind an existing loan is covered on{" "}
                <Link to="/services/first-second-mortgages" className="text-accent underline">
                  first and second mortgages
                </Link>
                . The broader eligibility and structure questions sit in the{" "}
                <Link to="/resources/guides/commercial-property-loans-australia-complete-guide" className="text-accent underline">
                  commercial property loans Australia guide
                </Link>
                .
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Buying business premises (owner-occupier)
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                When the trading business will occupy the building, lenders look first at whether that
                business can meet the repayments. The property is still valued as security, but the
                file lives or dies on trading evidence: financial statements, BAS, tax returns, and a
                clear link between the operating company and the buying entity.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Decide the ownership structure before a lender is approached. Putting the property in
                the operating company, a related trust, or another entity changes guarantees, lease
                evidence and how a valuer treats the income. If the operating company will occupy
                premises owned by a related entity, a related-party lease usually needs to be on the
                file. Mixed occupancy (part owner-occupied, part leased) should be said at the start.
                Lenders treat it in different ways, and it changes both the evidence and the shortlist.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                A weaker trading year does not automatically close the bank path. It does need a
                documented cause and a recovery you can show. If the bank wants more history, a
                non-bank facility with a planned refinance is compared against waiting, including the
                extra cost of each path. Deposit, costs and retained working capital need to be
                planned together so the purchase does not starve the business after settlement.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                For deposit, serviceability and ownership questions on a premises purchase, see{" "}
                <Link to="/resources/guides/owner-occupier-commercial-loans-buy-your-business-premises" className="text-accent underline">
                  owner-occupier commercial loans
                </Link>
                , the{" "}
                <Link to="/resources/guides/how-to-buy-commercial-property-step-by-step-guide" className="text-accent underline">
                  step-by-step purchase guide
                </Link>
                , and the{" "}
                <Link to="/resources/guides/commercial-property-loan-deposits-how-much-do-you-need" className="text-accent underline">
                  commercial property deposit guide
                </Link>
                . Model repayments with the{" "}
                <Link to="/resources/tools/commercial-property-loan-calculator" className="text-accent underline">
                  commercial property loan calculator
                </Link>
                {" "}before the first broker conversation. Those results are indicative only.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Commercial investment property purchase
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                For a leased investment, rent is what the lender tests first. Retail, industrial,
                office and mixed-use assets are not interchangeable. Industrial units with alternative
                tenants usually attract the widest bank appetite. Strip retail is judged on location,
                tenant mix and remaining lease term. Offices are tested for vacancy and re-leasing
                cost, especially in older or smaller buildings. Mixed-use buildings can split the
                file: the residential part may sit under different policy from the commercial part.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                What the lender reads is the lease, the tenant, the remaining term, options, rent
                evidence and vacancy risk. A single tenant, a short remaining lease, a specialised
                use, or a building that is hard to re-let narrows the shortlist. Director or related
                trading-entity guarantees are often required even when the rent looks adequate.
              </p>
              <div className="overflow-x-auto mb-6">
                <table className="w-full border-collapse text-sm">
                  <caption className="text-left text-sm text-muted-foreground mb-3">
                    How lenders usually split owner-occupied premises from an investment purchase. Policy still varies by lender and property.
                  </caption>
                  <thead>
                    <tr className="border-b">
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">Question</th>
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">Owner-occupied premises</th>
                      <th scope="col" className="text-left py-3 font-semibold">Investment property</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b">
                      <td className="py-3 pr-4 font-medium text-foreground">What repays the facility?</td>
                      <td className="py-3 pr-4">The trading business that occupies the premises</td>
                      <td className="py-3">Rent from the tenant or tenants</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-3 pr-4 font-medium text-foreground">What the lender reads first</td>
                      <td className="py-3 pr-4">Business financial statements, BAS and trading history</td>
                      <td className="py-3">The lease, tenant quality, remaining lease term and vacancy risk</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-3 pr-4 font-medium text-foreground">What weakens the file</td>
                      <td className="py-3 pr-4">Uneven trading, recent losses or an unclear link between the business and the buying entity</td>
                      <td className="py-3">A short remaining lease, a single tenant, a vacancy or a specialised use with few alternative tenants</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-foreground">Common entity question</td>
                      <td className="py-3 pr-4">Whether the property sits in the operating company, a related trust or a self-managed fund</td>
                      <td className="py-3">Whether guarantees from directors or a related trading entity will be required</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Prepare the purchase file with the{" "}
                <Link to="/resources/guides/commercial-property-investor-loan-checklist" className="text-accent underline">
                  commercial property investor loan checklist
                </Link>
                {" "}and the{" "}
                <Link to="/resources/guides/commercial-property-due-diligence-finance-checklist" className="text-accent underline">
                  due diligence finance checklist
                </Link>
                . Mixed-use purchases have their own document split: see{" "}
                <Link to="/resources/guides/mixed-use-commercial-property-purchase-finance-australia" className="text-accent underline">
                  mixed-use purchase finance
                </Link>
                . Use the{" "}
                <Link to="/resources/tools/commercial-real-estate-calculator" className="text-accent underline">
                  commercial real estate calculator
                </Link>
                {" "}to test rent, costs and cash flow on the same assumptions. Outputs are modelled, not a quote.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Refinancing existing commercial property debt
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                A commercial refinance replaces an existing facility that is maturing, mispriced for
                the hold, too restrictive, or no longer matching the occupancy. The useful work is to
                explain the current debt, the reason for change, the available security and the exit
                before a lender has to ask. Start before the facility expires. A target date is not a
                guaranteed settlement date.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Three refinance patterns show up most often. First, an expiring bank or non-bank
                facility that needs a takeout before the review date. Second, a short-lease or short
                WALE (weighted average lease expiry) transition, where the remaining term is too short
                for the incumbent lender and the file needs a renewed lease, a re-tenanting plan, or a
                different lender category. Third, equity release for a defined business purpose, which
                only works if the valuation, occupancy and existing ranking still support the extra
                debt.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If the current lender has already declined a rollover, identify whether the issue was
                policy, valuation, lease profile, trading evidence, conduct or timing. A non-bank or
                private takeout can be compared only after that diagnosis. Direct refinance, a second
                mortgage behind a facility worth keeping, and a short-term bridge to the next facility
                are different tools. Compare total cost, ranking and the evidence for repayment, not
                speed alone.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Work through{" "}
                <Link to="/services/refinancing-solutions" className="text-accent underline">
                  commercial property refinancing
                </Link>
                ,{" "}
                <Link to="/resources/guides/commercial-loan-maturity-refinance-australia" className="text-accent underline">
                  commercial loan maturity refinance
                </Link>
                , and{" "}
                <Link to="/resources/guides/commercial-property-refinance-after-a-bank-decline-in-australia" className="text-accent underline">
                  refinance after a bank decline
                </Link>
                . Short remaining leases and expired income are covered in{" "}
                <Link to="/resources/guides/refinancing-commercial-property-with-a-short-lease-remaining" className="text-accent underline">
                  refinancing with a short lease remaining
                </Link>
                {" "}and{" "}
                <Link to="/resources/guides/commercial-property-equity-release-when-leases-have-expired-australia" className="text-accent underline">
                  equity release when leases have expired
                </Link>
                .
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Valuation shortfalls and tight settlement timelines
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Sometimes the property and the borrower are sound, but the number or the date is not.
                A lender valuation can come in below the contract price, the purchase price, or the
                figure the incumbent facility was written on. That is a shortfall: the lender will
                advance less than the file assumed, and the gap has to be filled with extra equity, a
                smaller facility, a second-ranking loan, a delayed settlement, or not proceeding.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Do not treat a borrower-supplied appraisal as the lender's number. The valuer,
                instructions and reliance are usually the lender's. Specialised use, short leases,
                vacancy, deferred maintenance and limited comparable sales are the usual reasons a
                report comes in low. If the gap is identified early, the shortlist can include lenders
                that will consider the same asset on different terms. If it is identified after
                exchange, the conversation becomes whether a settlement extension, extra cash, or a
                short-term structure can hold the date.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Tight settlement is a separate problem. A bank approval that will not finish before
                the date, a valuation or lease query that has paused the main lender, a vendor or
                auction contract that will not move, or an outgoing lender that needs repayment first,
                can all make timing the real constraint. A short-term bridge or private first mortgage
                can hold the transaction only when the delay is about timing, not about whether the
                facility can be repaid.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                For the timetable itself, see the{" "}
                <Link to="/resources/guides/commercial-property-settlement-process-finance-timeline" className="text-accent underline">
                  commercial property settlement timeline
                </Link>
                {" "}and{" "}
                <Link to="/resources/guides/commercial-property-valuation-for-finance-lender-requirements" className="text-accent underline">
                  commercial property valuation for finance
                </Link>
                . Where a dated sale or refinance repays a short-term facility, compare{" "}
                <Link to="/services/bridging-finance" className="text-accent underline">
                  commercial bridging finance
                </Link>
                . If a notice to complete has already issued, read{" "}
                <Link to="/resources/guides/notice-to-complete-commercial-property-finance" className="text-accent underline">
                  notice to complete on a commercial property
                </Link>
                {" "}the same day you speak to your solicitor. The{" "}
                <Link to="/resources/tools/bridging-loan-calculator" className="text-accent underline">
                  bridging loan calculator
                </Link>
                {" "}shows interest on the term you enter. It excludes fees and is not a quote.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Lease risk: vacant possession, short remaining term, tenant concentration
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Lease risk is why two similar buildings can attract completely different lender lists.
                Vacant possession, a short remaining lease, and tenant concentration each change
                valuation, serviceability and refinance appetite. Banks usually want longer unexpired
                terms and diversified income. Non-bank and private lenders may still consider the
                asset if the borrower can carry a vacancy, the rent is supportable, and the exit is
                clear.
              </p>
              <ul className="space-y-3 text-muted-foreground mb-6">
                <li>
                  <span className="font-medium text-foreground">Vacant possession. </span>
                  A vacant investment is assessed on alternative use, time to re-let, incentives and
                  whether the borrower can meet interest without rent. Some lenders will not treat
                  projected rent as income until a lease is signed. See{" "}
                  <Link to="/resources/guides/vacant-commercial-property-refinance-in-australia-what-lenders-look-for" className="text-accent underline">
                    vacant commercial property refinance
                  </Link>
                  .
                </li>
                <li>
                  <span className="font-medium text-foreground">Short remaining lease or short WALE. </span>
                  Weighted average lease expiry measures how long contracted income has to run. A short
                  WALE raises vacancy, valuation and refinance risk even when the current tenant is
                  paying. A renewed or extended lease before the refinance often widens the shortlist
                  more than any lender comparison. See{" "}
                  <Link to="/resources/guides/commercial-property-finance-short-wale-assets-australia" className="text-accent underline">
                    commercial property finance for short-WALE assets
                  </Link>
                  .
                </li>
                <li>
                  <span className="font-medium text-foreground">Tenant concentration. </span>
                  One tenant paying most of the rent concentrates default and vacancy risk. Lenders
                  then look harder at that tenant's covenant, the remaining term, and whether the
                  borrower can carry the building if that tenant leaves. Re-tenanting first, then
                  refinancing, is sometimes the cleaner path: see{" "}
                  <Link to="/resources/guides/re-tenant-then-refinance-commercial-property-finance" className="text-accent underline">
                    re-tenant then refinance
                  </Link>
                  .
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                Say the occupancy position in the first conversation, including holdover, options,
                arrears and any works that stop a tenant occupying. Guessing a lease that is not
                signed wastes a valuation and a week.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Lender and facility assessment
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Bank, non-bank and private commercial property pathways are different tools, not a
                quality ranking. The comparison below is typical only. It is not a rate, fee, LVR or
                timing promise. Actual policy depends on the property, occupancy, borrower and date.
                For a fuller lender-type discussion, see{" "}
                <Link to="/resources/guides/bank-vs-non-bank-commercial-lending-in-australia-which-borrowers-get-approved" className="text-accent underline">
                  bank versus non-bank commercial lending
                </Link>
                . Compare modelled structures in the{" "}
                <Link to="/resources/tools/loan-comparison-tool" className="text-accent underline">
                  loan comparison tool
                </Link>
                . If a bank has already declined the property or the borrower, start with{" "}
                <Link to="/resources/guides/commercial-property-loan-after-bank-decline-non-bank-options-australia" className="text-accent underline">
                  commercial property finance after a bank decline
                </Link>
                .
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <caption className="text-left text-sm text-muted-foreground mb-3">
                    Typical bank, non-bank and private commercial property pathways. Documentation, lease appetite and speed vary by lender and file. No rate, fee or LVR is implied.
                  </caption>
                  <thead>
                    <tr className="border-b">
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">Pathway</th>
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">Documentation profile</th>
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">Lease and tenancy expectations</th>
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">Speed in practice</th>
                      <th scope="col" className="text-left py-3 font-semibold">Typical use case</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">Bank</td>
                      <td className="py-3 pr-4">Full financials, tax returns, BAS, entity papers, valuation on the bank's panel, and legal due diligence</td>
                      <td className="py-3 pr-4">Prefers longer unexpired leases, diversified tenants and assets with alternative use. Vacant or specialised property is often declined or heavily conditioned</td>
                      <td className="py-3 pr-4">Usually the slowest path because valuation, credit and legal run in sequence. A complete file still waits on those third parties</td>
                      <td className="py-3">Owner-occupied premises or a leased investment where trading or rent evidence is clean and the settlement date allows a full assessment</td>
                    </tr>
                    <tr className="border-b align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">Non-bank</td>
                      <td className="py-3 pr-4">Still needs identity, entity, security and purpose evidence. May accept a tighter trading history or a more specialised asset than a bank, without skipping valuation or legal work</td>
                      <td className="py-3 pr-4">May consider shorter remaining leases, mixed occupancy or a narrower tenant mix if the borrower can carry vacancy and the rent is supportable</td>
                      <td className="py-3 pr-4">Often faster than a bank once the pack is complete, still gated by valuation, solicitors and any priority or consent issues</td>
                      <td className="py-3">A bank policy mismatch, a specialised asset, or a refinance the incumbent will not extend on acceptable terms</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-3 pr-4 font-medium text-foreground">Private</td>
                      <td className="py-3 pr-4">Security, ranking, purpose and exit sit in front of a standard bank policy pack. Identity, title, existing debt and a documented repayment event are still required</td>
                      <td className="py-3 pr-4">Can consider vacant possession, short WALE or single-tenant risk where the exit is evidenced and the borrower can service or capitalise interest through a vacancy</td>
                      <td className="py-3 pr-4">Can move when the date is the constraint, provided the file is complete. Speed is not a substitute for a missing exit</td>
                      <td className="py-3">A dated settlement, a valuation or lease delay, or a takeout that will not finish before the current facility expires. See{" "}
                        <Link to="/services/private-lending" className="text-accent underline">
                          private lending
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                How Emet works a commercial property file
              </h2>
              <ol className="grid gap-4 mb-8">
                {processSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 font-semibold text-accent">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{step.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-muted-foreground leading-relaxed">
                Files are reviewed by{" "}
                <Link to="/about/ben" className="text-accent underline">
                  Ben
                </Link>
                , a commercial finance broker at Emet Capital.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Commercial property finance document checklist
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                A complete pack moves faster than a fast lender. Have these ready before the first
                broker conversation. Approximate figures are enough at enquiry. Missing items are
                normal at intake. Flag conflicting balances rather than smoothing them. Send
                identification and sensitive financial records only through an appropriate secure
                process.
              </p>
              <div className="space-y-6">
                {documentChecklist.map((group) => (
                  <div key={group.title}>
                    <h3 className="font-semibold text-foreground mb-3">{group.title}</h3>
                    <ul className="grid md:grid-cols-2 gap-3">
                      {group.items.map((item) => (
                        <li key={item}>
                          <Card>
                            <CardContent className="p-4 text-sm text-muted-foreground leading-relaxed flex gap-3">
                              <Shield className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{item}</span>
                            </CardContent>
                          </Card>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground leading-relaxed mt-6">
                A lender may pause or decline when title, trust or corporate authority is unclear,
                existing debts or caveats consume the usable equity, the requested amount is too high
                for the accepted valuation, there is no practical repayment path, or documents are
                still incomplete close to settlement. Consumer-purpose use sits outside this service.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Illustrative scenarios</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                These scenarios illustrate how we work a file. They are not Emet Capital clients,
                completed transactions or indications that a lender would approve similar facts. No
                dollar figures, rates, fees or LVRs are shown because those are file-specific.
              </p>
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">Illustrative scenario</Badge>
                    </div>
                    <CardTitle className="text-lg">Buying the warehouse the business already leases</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                    <p>
                      <span className="font-semibold text-foreground">Situation: </span>
                      A manufacturing business has the chance to buy the warehouse it rents. Its bank
                      is interested, but the business had one weaker trading year during a plant
                      upgrade.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">What we checked: </span>
                      Whether the weaker year has a documented cause and recovery, which entity should
                      own the property, and whether a related-party lease from the operating company
                      to the property owner would be put in place.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">What decided the path: </span>
                      If recent trading supports repayments, a bank facility is compared first. If the
                      bank wants more history, a non-bank loan with a planned refinance is compared
                      against waiting another year, including the cost of each.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">Illustrative scenario</Badge>
                    </div>
                    <CardTitle className="text-lg">Investment property with a lease expiring soon</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                    <p>
                      <span className="font-semibold text-foreground">Situation: </span>
                      An investor wants to refinance a strip shop whose main tenant has less than a
                      year left on its lease.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">What we checked: </span>
                      Whether the tenant has an option to renew, what rent the market supports if it
                      leaves, and whether the borrower can carry the loan through a vacancy.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">What decided the path: </span>
                      Lenders treat a short remaining lease as a risk. A renewed or extended lease
                      before refinancing can widen the shortlist more than any lender comparison can.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">Illustrative scenario</Badge>
                    </div>
                    <CardTitle className="text-lg">Valuation shortfall against a tight settlement date</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                    <p>
                      <span className="font-semibold text-foreground">Situation: </span>
                      A business has exchanged on premises. The incoming lender's valuation comes in
                      below the contract price, and the remaining conditions will not finish by the
                      settlement date.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">What we checked: </span>
                      Whether the valuation gap is about the asset or about the instructions, whether
                      extra equity or a smaller facility closes the gap, the cost of a vendor
                      extension, and whether a short-term facility could be repaid by the bank path
                      once the query is cleared.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">What decided the path: </span>
                      A short-term facility is only compared when the bank process is genuinely under
                      way and the shortfall can be funded. If the query is about the borrower's ability
                      to repay, a bridge would just move the problem.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Related structures to compare</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Building2 className="mr-2 h-5 w-5 text-accent" />
                      Bridging finance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Short-term funding used to bridge a settlement, sale, refinance, or another defined
                      timing gap.
                    </p>
                    <Link to="/services/bridging-finance" className="text-accent hover:underline text-sm inline-flex items-center">
                      Commercial bridging finance <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Landmark className="mr-2 h-5 w-5 text-accent" />
                      Private lending
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Non-bank or private credit where property security and commercial rationale may carry
                      more weight than standard bank policy.
                    </p>
                    <Link to="/services/private-lending" className="text-accent hover:underline text-sm inline-flex items-center">
                      Private lending <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Shield className="mr-2 h-5 w-5 text-accent" />
                      Second mortgage
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Additional property-backed funding behind an existing first mortgage where the first
                      facility should not be disturbed.
                    </p>
                    <Link to="/services/first-second-mortgages" className="text-accent hover:underline text-sm inline-flex items-center">
                      First and second mortgages <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Building2 className="mr-2 h-5 w-5 text-accent" />
                      Development finance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Project funding for land, construction, stalled works, or development timing gaps
                      where feasibility and exit need to be assessed together.
                    </p>
                    <Link to="/services/commercial-property-development" className="text-accent hover:underline text-sm inline-flex items-center">
                      Commercial property development <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Calculators and core guides</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Use the tools to pressure-test assumptions, then read the guide that matches the actual
                constraint on the file. Calculator outputs are modelled. They are not a quote, an
                approval or a comparison of live lender pricing.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  {
                    label: "Commercial property loan calculator",
                    href: "/resources/tools/commercial-property-loan-calculator",
                    text: "Model repayments, term and contribution on a premises or investment purchase.",
                  },
                  {
                    label: "Commercial real estate calculator",
                    href: "/resources/tools/commercial-real-estate-calculator",
                    text: "Test rent, operating costs and cash flow against a modelled debt service.",
                  },
                  {
                    label: "Loan comparison tool",
                    href: "/resources/tools/loan-comparison-tool",
                    text: "Put two modelled structures on the same amount, term and cost assumptions.",
                  },
                  {
                    label: "Bridging loan calculator",
                    href: "/resources/tools/bridging-loan-calculator",
                    text: "See interest over the term you enter when a short-term facility is in play.",
                  },
                  {
                    label: "Commercial property loans guide",
                    href: "/resources/guides/commercial-property-loans-australia-complete-guide",
                    text: "Eligibility, structure, assessment and documents for Australian commercial property loans.",
                  },
                  {
                    label: "Owner-occupier commercial loans",
                    href: "/resources/guides/owner-occupier-commercial-loans-buy-your-business-premises",
                    text: "Deposit, serviceability and ownership structure when buying premises for your business.",
                  },
                  {
                    label: "Commercial property loan after a bank decline",
                    href: "/resources/guides/commercial-property-loan-after-bank-decline-non-bank-options-australia",
                    text: "Non-bank options when a bank will not fund the property or the borrower.",
                  },
                  {
                    label: "Commercial property loan serviceability",
                    href: "/resources/guides/commercial-property-loan-serviceability-how-much-can-you-borrow",
                    text: "How income, expenses, debt and lender policy shape borrowing capacity.",
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="block p-4 border border-border rounded-lg hover:border-accent/40 hover:bg-accent/5 transition-all"
                  >
                    <h3 className="font-semibold text-foreground mb-2">{item.label}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{item.text}</p>
                    <span className="text-accent text-sm inline-flex items-center">
                      View resource <ArrowRight className="ml-1 h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Risks and disclaimers</h2>
              <div className="bg-muted/30 rounded-lg p-6">
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Short-term and private commercial property facilities can be useful where timing is the real problem, but they may involve higher costs, shorter terms, more concentrated exit risk and stricter legal or security requirements than standard commercial lending.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  This page is general information only and does not take into account your objectives,
                  financial situation, or needs. Borrowers should obtain legal, tax, accounting, and financial
                  advice before entering any commercial finance arrangement.
                </p>
              </div>
            </ServiceChapter>

            <ServiceChapter id="enquire" className="scroll-mt-24">
              <h2 className="text-3xl font-bold text-foreground mb-4">Send a short enquiry</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">Two steps: the transaction, then your contact details. Approximate figures are enough. Emet Capital is a broker, not a lender, and an enquiry is not an application or an approval.</p>
              <TransactionEnquiryForm formName="contact" initialPurpose="purchase" className="max-w-2xl" />
              <EnquiryCta variant="band" heading="Prefer to talk first?" hideEnquire />
            </ServiceChapter>

            <FAQSection faqs={faqs} />

            <ServiceChapter className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">Reviewed by Ben, Commercial Finance Broker</p>
              <p className="mt-2">
                Reviewed 25 November 2026. General commercial finance information only, not personal financial, legal, tax or credit advice. Criteria and availability vary by lender and transaction.
              </p>
              <div className="mt-4 flex flex-wrap gap-4">
                <Link to="/about/ben" className="text-accent underline">Reviewer credentials</Link>
                <Link to="/editorial-standards" className="text-accent underline">Editorial standards</Link>
                <Link to="/resources/tools" className="text-accent underline">Property calculators</Link>
                <Link to="/resources/case-studies" className="text-accent underline">Property scenarios</Link>
              </div>
            </ServiceChapter>
          </div>

          <DiscoveryGuides service="commercial-property-finance" />

          <RelatedReading
            articles={[
              {
                title: "Commercial Property Settlement Process: Finance Timeline",
                slug: "commercial-property-settlement-process-finance-timeline",
                description: "Understand the commercial settlement timeline and finance coordination milestones.",
              },
              {
                title: "Bridging Finance Australia: Complete Property Guide",
                slug: "bridging-finance-australia-complete-property-guide",
                description: "How bridging finance works for commercial and investment property timing gaps.",
              },
              {
                title: "Commercial Property Refinance After a Bank Decline",
                slug: "commercial-property-refinance-after-a-bank-decline-in-australia",
                description: "When a direct refinance or a transitional structure may fit after a bank decline.",
              },
            ] as RelatedArticle[]}
          />
        </div>
      </div>
    </>
  );
};

export default CommercialPropertyFinance;
