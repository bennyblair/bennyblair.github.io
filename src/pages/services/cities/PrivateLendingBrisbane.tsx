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
      localIntro="Private lenders in Brisbane are non-bank funds, private credit managers and private investors who lend against property. They usually take commercial or investment property as registered first or second mortgage security, and the borrower's purpose must be business."
      localFocus="Brisbane private lender files often involve mixed-use and owner-occupied commercial assets, warehouse and trade property, growth-corridor acquisitions, and transitional funding where the borrower has a plan but whose bank timetable does not fit the contract date. The right structure usually depends on security quality, leverage discipline, and a credible exit rather than generic consumer-style scoring."
      marketOverview="Brisbane private lenders are compared for industrial and trade property on the southside, mixed-use stock in the inner ring, and timing gaps around refinance, sale, or project milestones across growth corridors."
      timingPressures="In Brisbane, private lenders usually come up when a vendor deadline sits ahead of a bank timetable, when a current lender wants repayment before a takeout refinance is ready, or when a business owner needs a property-backed structure while a restructure, sale, or refinance is still progressing."
      suburbCoverage={[
        {
          title: 'CBD and inner-ring mixed-use precincts',
          text: 'Brisbane CBD, South Brisbane, Fortitude Valley, Newstead, Teneriffe, and Woolloongabba often produce office, hospitality, and mixed-use files where the lender needs to understand the asset rather than apply a generic policy box.'
        },
        {
          title: 'Southside and western trade corridors',
          text: 'Rocklea, Acacia Ridge, Coopers Plains, Darra, Richlands, and Wacol regularly generate warehouse and owner-occupied commercial transactions where the settlement date may not fit a longer bank process.'
        },
        {
          title: 'Northern and outer growth markets',
          text: 'North Lakes, Chermside, Eagle Farm, Pinkenba, Logan, and airport-linked precincts can produce acquisition and refinance files where the contract window sits ahead of a bank timetable.'
        }
      ]}
      localUseCases={[
        {
          title: 'Acquisition funding in active growth markets',
          text: 'Private lenders may suit Brisbane acquisitions where a borrower has strong security and a clear exit, but the transaction window does not fit a full mainstream credit process before settlement.'
        },
        {
          title: 'Refinance gap funding',
          text: 'When an existing lender has reached maturity before the next refinance can settle, a private lender can be used as a transitional structure rather than a permanent home for the loan.'
        },
        {
          title: 'Development and repositioning transitions',
          text: 'Developers may need a private lender while planning, valuation, lease-up, or takeout milestones are still catching up to the transaction timeline.'
        },
        {
          title: 'Business liquidity against property',
          text: 'Some Brisbane borrowers use private lenders against commercial or investment property to support restructures, shareholder events, or other time-sensitive business needs.'
        }
      ]}
      scenarios={[
        {
          title: 'Rocklea warehouse refinance bridge',
          scenario: 'A transport operator owned a Rocklea warehouse and needed to repay an outgoing lender before the replacement refinance completed contract and legal review.',
          solution: 'A private first mortgage created enough room to meet the maturity deadline and refinance later into a more conventional facility once documents were complete.',
          outcomes: [
            { label: 'Leverage', value: 'Assessed case by case' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'South Brisbane mixed-use acquisition',
          scenario: 'An investor exchanged on a South Brisbane mixed-use property with a short settlement while their long-term lender was still completing due diligence.',
          solution: 'A private facility allowed settlement first and refinance later once the permanent facility was ready to draw.',
          outcomes: [
            { label: 'Contract pressure', value: 'Short settlement window' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'North Lakes business expansion event',
          scenario: 'A business owner needed short-term capital against a North Lakes commercial property to complete an expansion and equity reshuffle before bank debt could be reset.',
          solution: 'A private property-backed facility created the required liquidity so the expansion and equity reshuffle could complete before the borrower moved to a longer-term facility.',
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
          description: 'Registered first and second mortgage security compared and arranged for business-purpose borrowing.'
        },
        {
          title: 'Commercial property loans in Brisbane and Queensland',
          href: '/resources/guides/commercial-property-loans-brisbane-queensland-market-guide',
          description: 'Useful if the Brisbane transaction may still suit a longer-term commercial property loan.'
        }
      ]}
      faqs={[
        {
          question: 'Does Emet Capital lend money in Brisbane?',
          answer: 'No. Emet Capital is a commercial finance broker. We compare and arrange loans from third-party private and non-bank lenders for business-purpose borrowers in Brisbane, and the lender makes its own credit decision. We do not lend, fund or guarantee approval.'
        },
        {
          question: 'When do Brisbane borrowers use private lenders?',
          answer: 'Usually when a Brisbane commercial borrower has a genuine timing, policy-fit, or structuring problem rather than a lack of asset quality. Common examples include short settlements, refinance maturities, development transitions, and business-purpose liquidity needs.'
        },
        {
          question: 'Can private lending work for Brisbane warehouse or mixed-use property?',
          answer: 'Potentially, yes. Warehouses, offices, mixed-use assets, and some owner-occupied commercial properties may suit private lenders if leverage is sensible and the exit is clear.'
        },
        {
          question: 'Why do Brisbane borrowers use private lenders if banks are available?',
          answer: 'Because the issue is not always bank availability. Sometimes the bank timetable simply does not fit the contract date or the structure the transaction needs.'
        },
        {
          question: 'Does private lending require a clear exit?',
          answer: 'Yes, in most cases. The lender will usually want to see how the facility is expected to be repaid, whether by sale, refinance, project milestone, or another defined event.'
        },
        {
          question: 'Is private lending only for distressed borrowers?',
          answer: 'No. Many private lender files involve strong assets and commercially capable borrowers who need a more flexible structure when the bank timetable does not fit the contract date.'
        }
      ]}
    />
  );
}
