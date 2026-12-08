import React from 'react';
import PrivateLendingCityPage from '@/components/PrivateLendingCityPage';

export default function PrivateLendingPerth() {
  return (
    <PrivateLendingCityPage
      city="Perth"
      state="WA"
      canonical="/services/private-lending/cities/perth"
      title="Private Lenders Perth | Business Loans via a Broker | Emet Capital"
      h1="Private Lenders Perth: Compared and Arranged by a Broker"
      description="Compare private lenders in Perth and WA for business loans secured by commercial or investment property. Emet Capital is a broker and does not lend."
      localIntro="Private lenders in Perth are non-bank funds, private credit managers and private investors who lend against property. They usually take commercial or investment property as registered first or second mortgage security, and the loan purpose must be business."
      localFocus="Perth private lender files often centre on industrial and logistics assets, owner-occupied trade property, mixed-use holdings, and business-backed transactions where the borrower needs flexibility while a sale, refinance, or operating milestone catches up."
      marketOverview="Perth private lenders are often compared for industrial, logistics, and trade-linked property. Lender appetite varies by asset class, and files come up when a bank timetable does not fit the contract date."
      timingPressures="Private lenders in Perth commonly come up when an acquisition window is short, an existing facility is maturing before the replacement loan is ready, or a business owner needs temporary liquidity against commercial property during a restructuring event."
      suburbCoverage={[
        {
          title: 'CBD and inner commercial precincts',
          text: 'Perth CBD, West Perth, East Perth, Subiaco, Osborne Park, and Leederville regularly produce office, mixed-use, and business-property lending scenarios.'
        },
        {
          title: 'Southern and port-linked industrial markets',
          text: 'Welshpool, Kewdale, Canning Vale, Bibra Lake, and Fremantle often involve warehouses, trade property, and logistics-linked assets where the settlement date may not fit a longer bank process.'
        },
        {
          title: 'Northern growth and owner-occupier corridors',
          text: 'Joondalup, Wangara, Malaga, and nearby precincts can produce owner-occupied and industrial transactions where flexible structuring is useful.'
        }
      ]}
      localUseCases={[
        {
          title: 'Industrial acquisition funding',
          text: 'Private lenders may suit Perth industrial or trade-property acquisitions where a buyer needs to settle when the bank timetable does not fit the contract date.'
        },
        {
          title: 'Refinance transition on commercial assets',
          text: 'A short-term private structure can help where an existing loan matures before a longer-term replacement facility is ready.'
        },
        {
          title: 'Liquidity for business restructuring',
          text: 'Some Perth borrowers use private lenders against commercial or investment property to support shareholder changes, expansion events, or time-sensitive working-capital requirements.'
        },
        {
          title: 'Mixed-use and non-standard commercial files',
          text: 'Where a property or borrower profile sits outside straightforward bank policy, private lenders may provide a workable interim path.'
        }
      ]}
      scenarios={[
        {
          title: 'Welshpool warehouse refinance deadline',
          scenario: 'A transport-linked business owned a Welshpool warehouse and needed to repay its current lender before the replacement refinance could settle.',
          solution: 'A private first mortgage created enough runway for the borrower to complete valuation, legal, and takeout documentation.',
          outcomes: [
            { label: 'Leverage', value: 'Assessed case by case' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'West Perth office acquisition',
          scenario: 'An investor secured a West Perth office asset on a compressed settlement timetable while mainstream finance was still moving through due diligence.',
          solution: 'A private facility preserved the purchase and allowed the borrower to refinance later into a longer-term office loan.',
          outcomes: [
            { label: 'Pressure point', value: 'Compressed settlement' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'Fremantle mixed-use restructure',
          scenario: 'A business owner needed temporary liquidity against a Fremantle mixed-use property while completing a corporate restructure and debt cleanup.',
          solution: 'A private property-backed facility gave the borrower enough time to complete the restructure before moving to a cleaner long-term facility.',
          outcomes: [
            { label: 'Commercial purpose', value: 'Corporate restructure' },
            { label: 'Planned term', value: 'Short term, set by the exit' }
          ]
        }
      ]}
      relatedLinks={[
        {
          title: 'Private Lending service page',
          href: '/services/private-lending',
          description: 'National private lending overview for commercial borrowers.'
        },
        {
          title: 'What Is Private Lending in Australia?',
          href: '/resources/guides/what-is-private-lending-australia',
          description: 'Foundational guide to private credit structures and borrower fit.'
        },
        {
          title: 'Commercial Property Loans in Australia',
          href: '/resources/guides/commercial-property-loans-australia-complete-guide',
          description: 'Useful if the Perth transaction may still suit a longer-term commercial mortgage.'
        },
        {
          title: 'First and second mortgages through a broker',
          href: '/services/first-second-mortgages',
          description: 'Registered first and second mortgage security compared and arranged for business-purpose borrowing.'
        }
      ]}
      faqs={[
        {
          question: 'Does Emet Capital lend money in Perth?',
          answer: 'No. Emet Capital is a commercial finance broker. We compare and arrange loans from third-party private and non-bank lenders for business-purpose borrowers in Perth, and the lender makes its own credit decision. We do not lend, fund or guarantee approval.'
        },
        {
          question: 'When do Perth borrowers use private lenders?',
          answer: 'Often when there is a genuine timing or structuring issue such as an industrial acquisition, refinance maturity, mixed-use asset, or short-term business liquidity need supported by property.'
        },
        {
          question: 'Can private lending suit Perth industrial property?',
          answer: 'Potentially, yes. Warehouses, trade premises, and logistics assets can suit private lenders where the security is strong and the repayment path is clear.'
        },
        {
          question: 'Is private lending only for borrowers who cannot get bank finance?',
          answer: 'No. Some borrowers use private lenders because they need a more bespoke structure, or because the bank timetable does not fit the contract date, not because the asset would never suit a bank later.'
        },
        {
          question: 'What is the main underwriting focus for Perth private lenders?',
          answer: 'Security quality, leverage, legal clarity, and exit strategy usually sit at the centre of the credit view.'
        },
        {
          question: 'Can private lending be used before a later refinance?',
          answer: 'Potentially, yes. That is common when the lender and borrower both understand the private debt is solving a timing gap rather than replacing long-term strategy.'
        }
      ]}
    />
  );
}
