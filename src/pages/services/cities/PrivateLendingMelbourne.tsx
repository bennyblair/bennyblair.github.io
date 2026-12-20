import ServiceChapter from "@/components/ServiceChapter";
import { isDesignPreview } from "@/lib/design-preview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ArrowRight, FileText, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { generateFAQPageSchema, generateServiceSchema } from "@/lib/schema-utils";
import PropertyFinanceDisclosure from "@/components/PropertyFinanceDisclosure";
import CallbackEnquiryForm from "@/components/CallbackEnquiryForm";
import { EMET_PHONE_DISPLAY, EMET_PHONE_HREF, EnquiryCta } from "@/components/EnquiryCta";

const CANONICAL = "/services/private-lending/cities/melbourne";
const PAGE_TITLE = "Private Lenders Melbourne | Broker for VIC Borrowers | Emet Capital";
const PAGE_DESCRIPTION =
  "Emet Capital brokers private commercial lending for Melbourne and Victorian business borrowers when banks cannot meet the date, documents or asset. We do not lend.";
const H1 = "Private Lenders Melbourne for Victorian commercial borrowers";

const faqs = [
  {
    question: "Does Emet Capital lend money in Melbourne?",
    answer:
      "No. Emet Capital is an Australian commercial finance broker, not a lender. For Melbourne and Victorian business-purpose files it compares third-party private and non-bank lenders, helps package security and exit evidence, and coordinates the process. The lender that issues a facility, if any, is a third party and makes its own credit decision. Emet Capital does not lend, fund, or guarantee approval.",
  },
  {
    question: "What does a Victorian Section 32 Vendor's Statement change on a private-lending file?",
    answer:
      "On a Victorian purchase, the Section 32 Vendor's Statement is the prescribed disclosure the vendor must give before the purchaser signs. It usually carries title, mortgage, planning, building, and related particulars that a bank credit team and a private lender will both want reconciled. An incomplete or late Section 32 review is a common reason a Melbourne commercial settlement date arrives before a major-bank process is finished. Your Victorian solicitor or conveyancer reviews the statement. Emet Capital does not give legal advice.",
  },
  {
    question: "Can a Melbourne private facility settle through PEXA?",
    answer:
      "Victorian commercial settlements are commonly completed electronically through PEXA, with the borrower's solicitor or conveyancer coordinating funds, discharges, and lodgement with the Victorian titles register. A private lender still needs its own valuation, mortgage documents, and any priority arrangements ready. PEXA is the settlement rail, not a shortcut around those steps.",
  },
  {
    question: "When do Melbourne borrowers compare private lenders instead of a bank or non-bank?",
    answer:
      "Usually when the commercial case is workable but the bank timetable, document profile, or asset type does not fit. Typical Melbourne and Victorian triggers include a contracted settlement date, an outgoing facility that must be repaid before takeout documents are done, residual stock or project-completion timing, and a business-purpose second mortgage behind an existing first. Private credit is not a substitute for a weak title, an unexplained purpose, or a missing exit.",
  },
  {
    question: "Do Victorian land transfer duty and funds-to-complete need to be planned before a lender is approached?",
    answer:
      "Yes. On a Victorian purchase, land transfer duty (stamp duty) and other settlement adjustments sit in the cash required at PEXA, alongside the balance of price, lender fees, and legal costs. Duty settings depend on the transaction and on whether the asset sits in the State's commercial and industrial property tax reform. Do not guess a rate from a brochure. Your solicitor and accountant should confirm the duty treatment; a broker file should show how the remaining funds will actually complete.",
  },
  {
    question: "Can a private lender take a second mortgage over Melbourne commercial property?",
    answer:
      "Some private lenders will consider a business-purpose second mortgage where there is enough equity after the first loan and any first-mortgagee consent or priority arrangement can be obtained. Others lend only in first ranking. The Victorian title search, existing mortgage statements, and the exit decide which lenders can be compared. See first and second mortgages if ranking is the main issue.",
  },
];

const documentChecklist = [
  {
    title: "Security details",
    text: "Property address, registered proprietor, Victorian title particulars, current ranking, existing debt, occupancy, and a plain description of the asset (warehouse, mixed-use, office, industrial yard, or regional commercial holding). Include any easement, overlay, or owners-corporation notes your solicitor has already flagged.",
  },
  {
    title: "Contract of Sale and Section 32 (purchases)",
    text: "If you are buying, provide the Victorian Contract of Sale, the special conditions, the settlement date, and the Section 32 Vendor's Statement. Those documents show what must be true at PEXA. A bank file that is still waiting on lease or overlay questions will not move the contract date.",
  },
  {
    title: "Exit strategy",
    text: "Name the event that is meant to repay the private facility: a contracted sale, a takeout refinance already in motion, residual-stock settlement, or another dated commercial receipt. Hoped-for refinance with no work underway is not an exit.",
  },
  {
    title: "Entity and ASIC details",
    text: "Company, trust, and guarantor names as they will appear on title and on loan documents, plus ASIC extracts, trust deeds, and identification for the people who will sign. Victorian title and the borrower entity need to match.",
  },
  {
    title: "Existing mortgage statements",
    text: "Current loan statements, payout figures, review or maturity dates, and any known consent or priority issues on the first mortgage. Second-ranking private credit cannot be compared until the first mortgage position is explained.",
  },
];

const scenarios = [
  {
    title: "Dandenong South warehouse with a fixed Victorian settlement date",
    body: "A manufacturer exchanges on a Dandenong South warehouse under a Victorian Contract of Sale. The Section 32 is in hand, but the preferred bank is still waiting on lease abstracts and a valuation instruction. The special conditions do not give the buyer a long finance window. A broker tests whether a short private first mortgage can complete at PEXA, then refinance once the bank pack is finished. If the exit is only an intention, the file stops. Illustration only. Not a completed client deal.",
  },
  {
    title: "Collingwood mixed-use purchase delayed by lease and overlay questions",
    body: "An investor is buying a Collingwood mixed-use building. The Victorian planning overlay and the commercial lease schedule are taking longer to reconcile than the contracted settlement date. A major bank treats that as a policy pause. Private lenders can still be compared where the title is clear, leverage is conservative, and a later takeout or sale is documented. The solicitor, not the broker, interprets the overlay and the leases. Illustration only.",
  },
  {
    title: "Truganina residual stock while takeout debt is unfinished",
    body: "A developer holds completed industrial stock in Truganina and needs a short facility while titles, remaining sales, or takeout debt catch up. Private credit is compared as a residual-stock or project-completion tool, not as permanent development funding. The exit has to be the remaining sales or a named takeout, with a plan if those events run late. Illustration only.",
  },
  {
    title: "Geelong business-purpose second mortgage behind an existing first",
    body: "A regional Victorian operator owns a Geelong trade premises with a performing first mortgage and needs business-purpose funds for a partner exit. Unwinding the first loan would cost time the transaction does not have. A private second mortgage is compared only if the Victorian title search, first-mortgage statements, and a consent or priority path can be explained. Illustration only.",
  },
];

const relatedGuides = [
  {
    title: "Private lending service page",
    href: "/services/private-lending",
    description: "How Emet Capital brokers property-secured private credit nationally, including intake, security and exit tests, and settlement coordination.",
  },
  {
    title: "What is private lending in Australia?",
    href: "/resources/guides/what-is-private-lending-australia",
    description: "Plain-English definition of private lending for business borrowers, and where it sits next to bank and non-bank debt.",
  },
  {
    title: "Private lending mortgage",
    href: "/resources/guides/private-lending-mortgage",
    description: "Registered first and second mortgage security, documents, ranking, and exits on a property-secured private facility.",
  },
  {
    title: "Private lending vs bank lending",
    href: "/resources/guides/private-lending-vs-bank-lending-which-is-better",
    description: "Cost, term, evidence, and fit differences when a Melbourne file is being compared across lender types.",
  },
  {
    title: "Private lenders Australia",
    href: "/resources/guides/private-lenders-australia",
    description: "How business borrowers compare private lenders on security, purpose, cost, and exit before a broker approaches the market.",
  },
  {
    title: "First and second mortgages",
    href: "/services/first-second-mortgages",
    description: "Use this path when the Melbourne issue is ranking behind an existing first mortgage rather than a private-label search.",
  },
];

const otherCities = [
  ["Sydney", "/services/private-lending/cities/sydney"],
  ["Brisbane", "/services/private-lending/cities/brisbane"],
  ["Perth", "/services/private-lending/cities/perth"],
  ["Adelaide", "/services/private-lending/cities/adelaide"],
  ["Gold Coast", "/services/private-lending/cities/gold-coast"],
] as const;

export default function PrivateLendingMelbourne() {
  const serviceSchema = generateServiceSchema(
    "Private lending broker for Melbourne and Victoria",
    PAGE_DESCRIPTION,
    `https://emetcapital.com.au${CANONICAL}`,
  );

  return (
    <>
      <SEO
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonical={CANONICAL}
        keywords="private lenders Melbourne, private lending Melbourne, Victorian private lending, Melbourne commercial private lenders, private lenders Victoria"
        noindex={isDesignPreview}
        geo={false}
        schemas={[
          {
            ...serviceSchema,
            provider: {
              ...serviceSchema.provider,
              description: "Commercial finance broker",
            },
          },
          generateFAQPageSchema(faqs),
        ]}
      />

      <div className="location-page min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: "Private Lending", href: "/services/private-lending" },
              { label: "Melbourne" },
            ]}
          />

          <header className="page-header location-header max-w-4xl mx-auto text-center mb-12 pt-4">
            <Badge className="mb-4 bg-accent/10 text-accent">Melbourne and Victorian private lending</Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">{H1}</h1>
            <p className="text-lg text-foreground leading-relaxed mb-4">
              Emet Capital is an Australian commercial finance broker, not a lender. For Melbourne and
              Victorian business borrowers, developers, and property investors, it compares and
              arranges third-party private commercial lending when a major bank cannot meet the
              settlement date, will not accept the documentation profile, or will not treat the
              asset as a policy fit. An enquiry is a broker discussion of the transaction. It is not
              a lender application and not an approval.
            </p>
            <p className="text-base text-muted-foreground leading-relaxed mb-8">
              The work sits on Victorian title, a Victorian Contract of Sale where you are
              purchasing, and a defined exit. Suburb names do not place the loan. For the national
              process, start with the{" "}
              <Link to="/services/private-lending" className="text-accent underline">
                private lending service page
              </Link>
              .
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
                <Link
                  to="/contact?purpose=private_lending"
                  data-analytics-event="service_enquiry"
                  data-transaction-purpose="private_lending"
                >
                  <FileText className="mr-2 h-5 w-5" />
                  Discuss a Melbourne private-lending file
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href={EMET_PHONE_HREF}>
                  <Phone className="mr-2 h-5 w-5" />
                  Call {EMET_PHONE_DISPLAY}
                </a>
              </Button>
            </div>
          </header>

          <CallbackEnquiryForm initialPurpose="private_lending" />
          <PropertyFinanceDisclosure />

          <div className="service-body max-w-5xl mx-auto space-y-12 mb-16">
            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">How the broker works a Melbourne private-lending file</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Private lenders in this market are third-party funds, private credit managers, and
                private investors. They usually take a registered first or second mortgage over
                commercial or investment property, and the purpose must be business. Emet Capital
                does not advance the money. It tests security, ranking, purpose, and exit, then
                shortlists lenders that can actually consider that Victorian file.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Melbourne files often fail a bank process for reasons that have nothing to do with
                whether the warehouse in Dandenong South or the mixed-use building in Collingwood is
                a poor asset. The contract date is earlier than credit and legal can finish. The
                income presentation is not in the bank's preferred form. The asset is mixed-use,
                part-leased, or overlay-affected in a way the credit policy does not like. Private
                credit is a tool for those gaps when the title, leverage, and exit can still be
                explained. It is the wrong tool when those three points cannot.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Victorian contracts, Section 32, and PEXA settlement</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                A Melbourne commercial purchase runs on a Victorian Contract of Sale, not on a
                lender's indicative timeline. Special conditions, the settlement date, and any
                finance wording sit in that contract. Many commercial bargains leave little room for
                a slow major-bank credit process. Your Victorian solicitor or conveyancer should
                confirm what the contract actually requires before anyone talks about private credit
                as a settlement tool.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Before a purchaser signs, Victorian law requires a Section 32 Vendor's Statement.
                That statement is the vendor's prescribed disclosure of title, mortgages, planning,
                building, and related matters. Banks and private lenders both want those particulars
                reconciled with the security they are being asked to take. A late or incomplete
                Section 32 review is one of the most common reasons a Melbourne settlement date
                arrives before a bank pack is ready. The solicitor reviews the statement. A broker
                does not.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Settlement itself is usually electronic. Victorian solicitors and conveyancers
                commonly complete commercial settlements through PEXA, coordinating the balance of
                price, discharges, incoming mortgage lodgement, and adjustments. A private facility
                still needs lender legal documents, any first-mortgagee consent or priority deed,
                and cleared funds on the day. PEXA does not replace valuation, title due diligence,
                or a defined exit. Ask your solicitor how that settlement will actually be run.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Title, planning, and Melbourne commercial property</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Victorian title searches (typically through LANDATA against the Victorian Register)
                show the registered proprietor, mortgages, caveats, easements, restrictive
                covenants, and owners-corporation details where they exist. Private lenders read
                ranking from that search. A caveat already on title is a legal fact to be explained,
                not a product to shop. Do not treat a title problem as a reason to chase a retired
                caveat-loan pathway.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Planning sits in the Victorian planning scheme for that municipality: zoning plus
                overlays such as heritage, flooding, airport, or environmental significance. Inner
                mixed-use stock in Collingwood, Cremorne, Richmond, Brunswick, and South Melbourne
                often carries overlay or use questions. Industrial holdings in Truganina, Laverton
                North, Dandenong South, Keysborough, Epping, and Thomastown are usually simpler on
                use, but still need a clean title and a lease or occupancy story the valuer can
                support. Regional Victorian assets around Geelong, Ballarat, and Bendigo are
                assessed on the same title and exit tests, not on a Melbourne postcode.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Commercial lease schedules matter as much as the planning map. Rent, options,
                make-good, and remaining term feed valuation and lender appetite. Where the premises
                are retail, the Retail Leases Act 2003 (Vic) may also apply. That is a solicitor
                question. A broker file should include the lease abstracts the lender will actually
                read, not a suburb summary.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Victorian duty and funds-to-complete</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Buying Victorian land usually brings land transfer duty (stamp duty) assessed by the
                State Revenue Office. Commercial and industrial property may instead sit inside
                Victoria's commercial and industrial property tax reform, depending on the
                transaction and on whether the property has entered that scheme. Those settings
                change the cash required at settlement. They are not something a broker page can
                quote as a rate or a threshold.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Confirm the duty treatment with your solicitor and the{" "}
                <a
                  href="https://www.sro.vic.gov.au/buying-property/land-transfer-stamp-duty"
                  className="text-accent underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Victorian State Revenue Office land transfer duty guidance
                </a>
                . For commercial and industrial holdings, also read the SRO outline of the{" "}
                <a
                  href="https://www.sro.vic.gov.au/businesses-and-organisations/commercial-and-industrial-property-tax"
                  className="text-accent underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  commercial and industrial property tax
                </a>
                . A private-lending discussion should then show how the remaining funds, duty,
                adjustments, lender fees, and legal costs will actually complete at PEXA.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Funds-to-complete planning is qualitative until those figures are confirmed for the
                specific contract. Guessing a duty amount, an LVR, or a fee from a website is how
                Melbourne settlements miss. Bring the contract, the Section 32, and your solicitor's
                settlement statement rather than a round-number request.
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Melbourne private lending decision table</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Use this as a first filter, not as a credit decision. Bank and non-bank commercial
                finance remain the usual long-term home when the file fits policy and the date
                allows. Private lending is compared when those paths cannot meet the Victorian
                transaction in time, or will not consider the asset or document profile, and a
                defined exit still exists. See{" "}
                <Link to="/resources/guides/private-lending-vs-bank-lending-which-is-better" className="text-accent underline">
                  private lending versus bank lending
                </Link>{" "}
                for the cost trade-off.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <caption className="sr-only">
                    When private lending may fit a Melbourne or Victorian commercial file compared with bank or non-bank finance
                  </caption>
                  <thead>
                    <tr className="border-b">
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">
                        Situation
                      </th>
                      <th scope="col" className="text-left py-3 pr-4 font-semibold">
                        Bank or non-bank commercial finance
                      </th>
                      <th scope="col" className="text-left py-3 font-semibold">
                        Private lending may fit when
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b">
                      <th scope="row" className="py-3 pr-4 font-medium text-foreground align-top">
                        Contracted Victorian settlement date
                      </th>
                      <td className="py-3 pr-4 align-top">Fits if credit, valuation, and legal will finish before PEXA</td>
                      <td className="py-3 align-top">The Contract of Sale date will beat the bank process, and a later takeout or sale is documented</td>
                    </tr>
                    <tr className="border-b">
                      <th scope="row" className="py-3 pr-4 font-medium text-foreground align-top">
                        Section 32, overlay, or lease questions still open
                      </th>
                      <td className="py-3 pr-4 align-top">Often pauses until the solicitor pack is complete</td>
                      <td className="py-3 align-top">Title is still capable of supporting a mortgage, and the open items do not destroy the exit</td>
                    </tr>
                    <tr className="border-b">
                      <th scope="row" className="py-3 pr-4 font-medium text-foreground align-top">
                        Outgoing facility must be repaid
                      </th>
                      <td className="py-3 pr-4 align-top">Works when takeout documents will be done before maturity</td>
                      <td className="py-3 align-top">A short private mortgage can repay the outgoing lender while takeout legal work finishes</td>
                    </tr>
                    <tr className="border-b">
                      <th scope="row" className="py-3 pr-4 font-medium text-foreground align-top">
                        Residual stock or project completion
                      </th>
                      <td className="py-3 pr-4 align-top">May wait on titles, remaining sales, or construction conditions</td>
                      <td className="py-3 align-top">Completed or near-complete Melbourne stock can support a short facility against those remaining events</td>
                    </tr>
                    <tr className="border-b">
                      <th scope="row" className="py-3 pr-4 font-medium text-foreground align-top">
                        Business-purpose second mortgage
                      </th>
                      <td className="py-3 pr-4 align-top">Often declined if the bank wants to keep first ranking exclusive</td>
                      <td className="py-3 align-top">Equity after the first mortgage is clear and consent or priority can be obtained</td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-3 pr-4 font-medium text-foreground align-top">
                        Mixed-use or policy-edge Melbourne asset
                      </th>
                      <td className="py-3 pr-4 align-top">May fall outside standard commercial policy</td>
                      <td className="py-3 align-top">A specialist or private lender will assess the actual title, leases, and downside rather than a generic box</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Common Melbourne private lending scenarios</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                These sketches show the method. None is an Emet Capital customer, a completed
                transaction, or a promise that similar facts would be approved. Amounts, rates, and
                LVRs are not shown because those figures are lender- and file-specific.
              </p>
              <div className="space-y-6">
                {scenarios.map((item) => (
                  <article key={item.title} className="border-t border-border pt-6 first:border-t-0 first:pt-0">
                    <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.body}</p>
                  </article>
                ))}
              </div>
              <p className="text-muted-foreground leading-relaxed mt-6">
                Where the real problem is a dated sale or refinance gap rather than a private-credit
                structure, compare{" "}
                <Link to="/services/bridging-finance" className="text-accent underline">
                  bridging finance
                </Link>
                . Where the file is an outgoing commercial loan that should be reset rather than
                bridged, see{" "}
                <Link to="/services/refinancing-solutions" className="text-accent underline">
                  commercial refinancing
                </Link>
                .
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Melbourne commercial private lending document checklist</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Bring enough for a security and exit test before any lender is asked. Incomplete
                packs stall in due diligence. Do not invent balances, duty, or payout figures.
              </p>
              <ol className="space-y-6">
                {documentChecklist.map((item, index) => (
                  <li key={item.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-sm text-muted-foreground leading-relaxed mt-6">
                Identification and financial records should travel through an appropriate secure
                process. Low-doc language does not remove identity, security, purpose, or exit
                checks. For ranking and mortgage documents, read the{" "}
                <Link to="/resources/guides/private-lending-mortgage" className="text-accent underline">
                  private lending mortgage guide
                </Link>
                .
              </p>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Greater Melbourne and regional Victorian security</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Lender appetite still follows the asset, not a marketing precinct. The pockets below
                are where Melbourne and Victorian commercial files commonly arise. They are not a
                coverage claim and not a promise that a named suburb will be funded.
              </p>
              <ul className="space-y-4 text-muted-foreground leading-relaxed">
                <li>
                  <strong className="text-foreground">Inner mixed-use and city-fringe commercial:</strong>{" "}
                  Melbourne CBD, Docklands, Southbank, Collingwood, Cremorne, Richmond, Brunswick,
                  Fitzroy, Carlton, and South Melbourne. Files often turn on lease schedules,
                  overlay notes, and whether a first or second mortgage over mixed-use title is
                  workable.
                </li>
                <li>
                  <strong className="text-foreground">Western and northern industrial:</strong>{" "}
                  Laverton North, Truganina, Derrimut, Sunshine, Brooklyn, Epping, Somerton,
                  Campbellfield, and Thomastown. Warehouse and logistics security is usually the
                  underwriting focus, with contract dates the usual pressure point.
                </li>
                <li>
                  <strong className="text-foreground">South-east industrial and trade:</strong>{" "}
                  Dandenong South, Keysborough, Braeside, Moorabbin, Clayton, and Springvale.
                  Owner-occupied manufacturing and trade premises often need settlement or refinance
                  timing that a standard bank process will not meet.
                </li>
                <li>
                  <strong className="text-foreground">Inner east and Bayside commercial:</strong>{" "}
                  Hawthorn, Camberwell, Kew, South Yarra, Brighton, and Elsternwick. Higher-value
                  commercial or mixed-use holdings where structure and timing matter more than a
                  generic product comparison.
                </li>
                <li>
                  <strong className="text-foreground">Regional Victoria:</strong> Geelong, Ballarat,
                  Bendigo, and other regional commercial or industrial holdings. The same Victorian
                  title, duty, and PEXA mechanics apply. Distance from Melbourne is not a substitute
                  for a clear exit.
                </li>
              </ul>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Related private-lending guides</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                These pages are live service and guide URLs. Use them for the national method, then
                bring the Victorian contract and title facts to a Melbourne file discussion.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {relatedGuides.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="block p-5 border border-border rounded-lg hover:border-accent/40 hover:bg-accent/5 transition-all"
                  >
                    <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                    <span className="text-accent text-sm inline-flex items-center">
                      Open page <ArrowRight className="ml-1 h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </ServiceChapter>

            <ServiceChapter>
              <h2 className="text-3xl font-bold text-foreground mb-4">Melbourne private lending questions</h2>
              <dl className="space-y-6">
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-lg font-semibold text-foreground mb-2">{faq.question}</dt>
                    <dd className="text-muted-foreground leading-relaxed">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </ServiceChapter>
          </div>

          <section className="max-w-4xl mx-auto mb-12">
            <EnquiryCta
              purpose="private_lending"
              heading="Talk to a broker about a Melbourne or Victorian private-lending file"
              variant="band"
              enquireEvent="service_enquiry"
            />
          </section>

          <section className="max-w-4xl mx-auto mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">Private lenders in other cities</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              City pages add local contract and title context. Assessment still depends on the
              security and the exit, not on the city name. For the Australia-wide comparison method,
              see{" "}
              <Link to="/resources/guides/private-lenders-australia" className="text-accent underline">
                private lenders across Australia
              </Link>
              .
            </p>
            <div className="flex flex-wrap gap-3">
              {otherCities.map(([label, href]) => (
                <Link
                  key={href}
                  to={href}
                  className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                >
                  {label} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              ))}
              <Link
                to="/services/private-lending"
                className="inline-flex items-center px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
              >
                Private lending overview <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </section>

          <aside className="max-w-4xl mx-auto mb-8 rounded-lg border border-border bg-muted/30 p-5">
            <p className="text-sm text-muted-foreground leading-relaxed">
              General information only. This page is not financial, legal, or tax advice and is not
              a credit guide. Emet Capital is a commercial finance broker. It does not lend, fund,
              or decide credit. Victorian contract, title, planning, and duty questions belong with
              your solicitor, conveyancer, and accountant. Please consult a licensed financial
              adviser before making financial decisions.
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
