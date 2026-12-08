import React from 'react';
import PrivateLendingCityPage from '@/components/PrivateLendingCityPage';

export default function PrivateLendingBrisbane() {
  return (
    <PrivateLendingCityPage
      city="Brisbane"
      state="QLD"
      canonical="/services/private-lending/cities/brisbane"
      title="Private Lenders Brisbane | Business Loans via a Broker | Emet Capital"
      h1="Private Lenders Brisbane: Compared and Arranged by a Broker"
      description="Compare private lenders in Brisbane and Queensland for business loans secured by commercial or investment property. Emet Capital is a broker and does not lend."
      localIntro="Private lenders in Brisbane include private credit managers, non-bank funds, and private investors who lend on property. They usually take a registered first or second mortgage over commercial or investment security, and the purpose must be business."
      localFocus="Brisbane private lender files often involve South East Queensland industrial warehouses, inner-ring mixed-use buildings, and owner-occupied trade premises. Assessment usually looks at the title recorded with Titles Queensland, first or second mortgage ranking, and a defined repayment path."
      marketOverview="Comparisons in Brisbane often cover southside warehouses, inner mixed-use buildings, and owner-occupied commercial sites across South East Queensland. Those files concern industrial and mixed-use security, not a consumer home loan."
      timingPressures="In Brisbane, private lenders often appear when a sale contract is due before bank credit is complete, when an outgoing facility must be repaid before takeout documents are done, or when a business needs property-backed funds during a restructure."
      suburbCoverage={[
        {
          title: 'CBD and inner-ring mixed-use precincts',
          text: 'Brisbane CBD, South Brisbane, Fortitude Valley, Newstead, Teneriffe, and Woolloongabba often produce office, hospitality, and mixed-use files. Those deals usually turn on tenancy, title, and whether a first or second mortgage over the mixed-use security is workable.'
        },
        {
          title: 'Southside and western trade corridors',
          text: 'Rocklea, Acacia Ridge, Coopers Plains, Darra, Richlands, and Wacol are southside and western warehouse precincts. Industrial security there is often the main underwriting focus.'
        },
        {
          title: 'Northern and outer growth markets',
          text: 'North Lakes, Chermside, Eagle Farm, Pinkenba, Logan, and airport-linked precincts can produce acquisition and refinance files. Vendor dates and outgoing-loan maturities are the usual pressure points.'
        }
      ]}
      localUseCases={[
        {
          title: 'Acquisition funding in active growth markets',
          text: 'A Brisbane buyer with industrial or mixed-use security may use a private lender to complete a purchase while a longer-term commercial loan is still being documented.'
        },
        {
          title: 'Refinance gap funding',
          text: 'If a Queensland facility is due for repayment before the replacement loan can draw, a short private mortgage can sit on the same commercial or industrial title until takeout is ready.'
        },
        {
          title: 'Development and repositioning transitions',
          text: 'Developers and investors may use a private lender while planning, valuation, lease-up, or takeout work is unfinished on a South East Queensland site.'
        },
        {
          title: 'Business liquidity against property',
          text: 'Some Brisbane operators raise business funds against a warehouse or mixed-use building to complete a restructure or shareholder change.'
        }
      ]}
      scenarios={[
        {
          title: 'Rocklea warehouse refinance bridge',
          scenario: 'A transport operator owned a Rocklea warehouse and needed to repay an outgoing lender before the replacement refinance completed contract and legal review.',
          solution: 'The outgoing Rocklea debt was repaid with a private first mortgage, then the transport operator completed takeout legal work on the same industrial title.',
          outcomes: [
            { label: 'Leverage', value: 'Assessed case by case' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'South Brisbane mixed-use acquisition',
          scenario: 'An investor exchanged on a South Brisbane mixed-use property with a short settlement while their long-term lender was still completing due diligence.',
          solution: 'Private acquisition funding let the South Brisbane mixed-use purchase settle, then the borrower refinanced once the long-term lender finished due diligence.',
          outcomes: [
            { label: 'Contract pressure', value: 'Short settlement window' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'North Lakes business expansion event',
          scenario: 'A business owner needed short-term capital against a North Lakes commercial property to complete an expansion and equity reshuffle before bank debt could be reset.',
          solution: 'The North Lakes title supported a private facility so the owner could finish the expansion and equity reshuffle, then move the debt onto a longer-term loan.',
          outcomes: [
            { label: 'Commercial purpose', value: 'Expansion and equity reshuffle' },
            { label: 'Planned term', value: 'Short term, set by the exit' }
          ]
        }
      ]}
      relatedLinks={[
        {
          title: 'Private Lending service page',
          href: '/services/private-lending',
          description: 'National private lending overview with lender types and use cases.'
        },
        {
          title: 'Bridging Finance in Australia',
          href: '/resources/guides/bridging-finance-australia-complete-property-guide',
          description: 'Relevant when the Brisbane transaction is driven by timing pressure around property.'
        },
        {
          title: 'What Is Private Lending in Australia?',
          href: '/resources/guides/what-is-private-lending-australia',
          description: 'Foundational guide to how private debt works in the Australian market.'
        },
        {
          title: 'First and second mortgages through a broker',
          href: '/services/first-second-mortgages',
          description: 'First and second mortgage security over business-purpose property, compared and arranged through a broker.'
        },
        {
          title: 'Commercial property loans in Brisbane and Queensland',
          href: '/resources/guides/commercial-property-loans-brisbane-queensland-market-guide',
          description: 'Background on commercial property loans for Brisbane and Queensland business-purpose borrowers.'
        }
      ]}
      faqs={[
        {
          question: 'Does Emet Capital lend money in Brisbane?',
          answer: 'No. Emet Capital is a commercial finance broker. We compare and arrange loans from third-party private and non-bank lenders for business-purpose borrowers in Brisbane, and the lender makes its own credit decision. We do not lend, fund or guarantee approval.'
        },
        {
          question: 'When do Brisbane borrowers use private lenders?',
          answer: 'Borrowers look at private lenders when a Brisbane warehouse, mixed-use building, or owner-occupied commercial site can support the debt, but settlement or an outgoing facility will not wait for a standard bank credit process. Industrial purchases, inner-ring mixed-use contracts, and business-purpose draws against Queensland title are the usual prompts.'
        },
        {
          question: 'Can private lending work for Brisbane warehouse or mixed-use property?',
          answer: 'Potentially, yes. South East Queensland warehouses, mixed-use buildings, and some owner-occupied commercial sites can support a first or second mortgage if the title is clear and repayment is defined.'
        },
        {
          question: 'Why do Brisbane borrowers use private lenders if banks are available?',
          answer: 'Banks remain available for many commercial files. Private lenders are compared when the bank timetable does not fit the contract date, or when mixed-use or industrial security needs a specialist reading of the Queensland title.'
        },
        {
          question: 'Does private lending require a clear exit?',
          answer: 'Yes, in most cases. Private lenders usually want a believable repayment path, such as a takeout loan, a sale of the security, or another defined commercial event.'
        },
        {
          question: 'Is private lending in Brisbane only for distressed borrowers?',
          answer: 'No. A workable Brisbane file can still have strong industrial or mixed-use security. Borrowers use private lenders when the structure or the settlement date does not match a standard bank process, not because the asset is distressed.'
        }
      ]}
    />
  );
}
