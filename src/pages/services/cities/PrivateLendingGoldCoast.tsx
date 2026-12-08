import React from 'react';
import PrivateLendingCityPage from '@/components/PrivateLendingCityPage';

export default function PrivateLendingGoldCoast() {
  return (
    <PrivateLendingCityPage
      city="Gold Coast"
      state="QLD"
      canonical="/services/private-lending/cities/gold-coast"
      title="Private Lenders Gold Coast | Business Loans via a Broker | Emet Capital"
      h1="Private Lenders Gold Coast: Compared and Arranged by a Broker"
      description="Compare private lenders on the Gold Coast for business loans secured by commercial or investment property. Emet Capital is a broker and does not lend."
      localIntro="Private lenders on the Gold Coast are non-bank funds, private credit managers and private investors who lend against property. They usually take commercial or investment property as registered first or second mortgage security, and the borrower's purpose must be business."
      localFocus="Gold Coast private lender files often involve mixed-use assets, hospitality-linked commercial property, trade and industrial premises, and investment or business-property transactions where local use and a believable exit matter more than a generic policy box."
      marketOverview="Gold Coast private lenders are compared for mixed-use, commercial, and investor-owned assets. Lender appetite varies by asset type and suburb, and files come up when a bank timetable does not fit the contract date."
      timingPressures="Private lenders on the Gold Coast commonly come up when an acquisition deadline sits ahead of a bank timetable, when an existing lender wants repayment before the replacement facility is ready, or when a borrower needs temporary liquidity against a commercial property during a restructure or transition."
      suburbCoverage={[
        {
          title: 'Southport, Surfers Paradise, and central mixed-use markets',
          text: 'Southport, Surfers Paradise, Bundall, and nearby precincts can produce mixed-use, office, and commercial investment files where lender appetite varies asset by asset.'
        },
        {
          title: 'Broadbeach, Mermaid, and hospitality-linked zones',
          text: 'Broadbeach, Mermaid Beach, and adjacent commercial zones often involve hospitality-linked or investor-held assets where flexibility around structure matters.'
        },
        {
          title: 'Molendinar, Burleigh, and trade corridors',
          text: 'Molendinar, Burleigh Heads, Arundel, and surrounding trade and industrial precincts regularly generate warehouse and owner-occupied commercial lending scenarios.'
        }
      ]}
      localUseCases={[
        {
          title: 'Short-settlement acquisitions',
          text: 'Private lenders may help secure a Gold Coast commercial or mixed-use asset when the bank timetable does not fit the contract date.'
        },
        {
          title: 'Refinance pressure on commercial property',
          text: 'A short-term private loan can reduce pressure where a current lender matures before the next refinance is properly ready.'
        },
        {
          title: 'Mixed-use and hospitality-adjacent assets',
          text: 'Some Gold Coast assets need a lender willing to understand local use and resale depth rather than relying on a narrow policy view.'
        },
        {
          title: 'Property-backed business events',
          text: 'Borrowers may use private lenders against commercial property for restructures, acquisitions, partner exits, or other time-sensitive business-purpose needs.'
        }
      ]}
      scenarios={[
        {
          title: 'Southport mixed-use refinance transition',
          scenario: 'An investor owned a Southport mixed-use asset and needed to repay a maturing lender before the replacement refinance had completed tenancy and legal review.',
          solution: 'A private first mortgage created enough runway for the refinance to complete without forced pressure on the asset.',
          outcomes: [
            { label: 'Leverage', value: 'Assessed case by case' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'Burleigh commercial acquisition',
          scenario: 'A business owner exchanged on a Burleigh commercial asset with a settlement date too tight for the preferred mainstream lender to meet.',
          solution: 'A private facility allowed the purchase to settle on time while the longer-term debt solution continued in parallel.',
          outcomes: [
            { label: 'Pressure point', value: 'Tight settlement timeline' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'Bundall property-backed restructure',
          scenario: 'A borrower needed temporary liquidity against a Bundall office asset while finalising a shareholder restructure and debt realignment.',
          solution: 'A private facility created the required liquidity and gave the borrower time to move into a cleaner long-term facility afterward.',
          outcomes: [
            { label: 'Commercial purpose', value: 'Shareholder restructure' },
            { label: 'Planned term', value: 'Short term, set by the exit' }
          ]
        }
      ]}
      relatedLinks={[
        {
          title: 'Private Lending service page',
          href: '/services/private-lending',
          description: 'National private lending overview for commercial borrowers and investors.'
        },
        {
          title: 'What Is Private Lending in Australia?',
          href: '/resources/guides/what-is-private-lending-australia',
          description: 'Guide to how private credit works and how it differs from standard lending.'
        },
        {
          title: 'Bridging Finance in Australia',
          href: '/resources/guides/bridging-finance-australia-complete-property-guide',
          description: 'Useful when the Gold Coast scenario is mainly a short-term timing issue.'
        },
        {
          title: 'First and second mortgages through a broker',
          href: '/services/first-second-mortgages',
          description: 'Registered first and second mortgage security compared and arranged for business-purpose borrowing.'
        }
      ]}
      faqs={[
        {
          question: 'Does Emet Capital lend money on the Gold Coast?',
          answer: 'No. Emet Capital is a commercial finance broker. We compare and arrange loans from third-party private and non-bank lenders for business-purpose borrowers on the Gold Coast, and the lender makes its own credit decision. We do not lend, fund or guarantee approval.'
        },
        {
          question: 'When do Gold Coast borrowers use private lenders?',
          answer: 'Usually when a borrower has a genuine timing, policy-fit, or structure problem around a commercial or mixed-use property transaction. Common triggers include short settlements, refinance pressure, and business-purpose liquidity needs.'
        },
        {
          question: 'Can private lending work for mixed-use property on the Gold Coast?',
          answer: 'Potentially, yes. Mixed-use assets can suit private lenders where the security, local resale depth, leverage, and exit strategy are all strong enough.'
        },
        {
          question: 'Is private lending only for distressed situations?',
          answer: 'No. It is often used by capable borrowers who need a lender more comfortable with the exact asset and timeline, or whose bank timetable does not fit the contract date.'
        },
        {
          question: 'What matters most to a Gold Coast private lender?',
          answer: 'Security quality, leverage, documentation readiness, and a realistic exit usually matter most. Local market understanding also helps where the asset type is less generic.'
        },
        {
          question: 'Can private debt be refinanced later?',
          answer: 'Potentially, yes. Many private lending structures are transitional and are expected to exit through refinance, sale, or another defined commercial event.'
        }
      ]}
    />
  );
}
