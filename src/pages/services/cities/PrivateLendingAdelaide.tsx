import React from 'react';
import PrivateLendingCityPage from '@/components/PrivateLendingCityPage';

export default function PrivateLendingAdelaide() {
  return (
    <PrivateLendingCityPage
      city="Adelaide"
      state="SA"
      canonical="/services/private-lending/cities/adelaide"
      title="Private Lenders Adelaide | Business Loans via a Broker | Emet Capital"
      h1="Private Lenders Adelaide: Compared and Arranged by a Broker"
      description="Compare private lenders in Adelaide and SA for business loans secured by commercial or investment property. Emet Capital is a broker and does not lend."
      localIntro="Private lenders in Adelaide are non-bank funds, private credit managers and private investors who lend against property. They typically take commercial or investment property as registered first or second mortgage security, and the borrower's purpose must be business."
      localFocus="Adelaide private lender files often involve owner-occupied commercial assets, warehousing and trade property, mixed-use holdings, and business restructures where the borrower has a plan but the bank timetable does not fit the deal."
      marketOverview="Adelaide private lenders are compared for owner-occupied commercial premises, industrial and trade property, and mixed-use holdings where the asset is sound but the structure needs to fit the file rather than a generic bank policy box."
      timingPressures="In Adelaide, private lenders commonly come up when a settlement date sits ahead of a bank timetable, when an existing lender wants repayment before a refinance is complete, or when a business owner needs temporary liquidity against commercial property to finish a broader strategic move."
      suburbCoverage={[
        {
          title: 'CBD and inner commercial ring',
          text: 'Adelaide CBD, North Adelaide, Kent Town, Norwood, and Mile End can produce office, mixed-use, and business-premises transactions where the lender needs to understand the asset and the exit.'
        },
        {
          title: 'Western and northern industrial precincts',
          text: 'Thebarton, Wingfield, Regency Park, Gepps Cross, and nearby industrial precincts often generate warehouse and trade-property finance scenarios.'
        },
        {
          title: 'Southern commercial corridors',
          text: 'Edwardstown, Lonsdale, and surrounding areas can involve owner-occupied commercial assets and industrial property where a flexible lender fit is useful.'
        }
      ]}
      localUseCases={[
        {
          title: 'Owner-occupied business property funding',
          text: 'Private lenders may help Adelaide business owners secure or refinance premises when the bank timetable does not fit the contract date.'
        },
        {
          title: 'Refinance gap solutions',
          text: 'A short-term private structure can buy time when a current lender matures before a replacement facility is fully ready.'
        },
        {
          title: 'Mixed-use and specialist property files',
          text: 'Some assets are commercially workable but sit outside easy bank appetite, especially where tenancy mix or property use adds complexity.'
        },
        {
          title: 'Property-backed liquidity events',
          text: 'Borrowers may use private lenders during shareholder exits, restructures, or other time-sensitive business events supported by commercial property security.'
        }
      ]}
      scenarios={[
        {
          title: 'Wingfield warehouse refinance gap',
          scenario: 'A logistics operator owned a Wingfield warehouse and needed to repay a maturing facility before its incoming refinance could finish due diligence.',
          solution: 'A private first mortgage stabilised the position and gave the borrower time to complete the longer-term refinance properly.',
          outcomes: [
            { label: 'Leverage', value: 'Assessed case by case' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'Mile End owner-occupied acquisition',
          scenario: 'A business owner secured a Mile End commercial property but faced a tighter settlement date than their preferred lender could accommodate.',
          solution: 'A private facility allowed settlement first and refinance later once the long-term lender was ready to proceed.',
          outcomes: [
            { label: 'Pressure point', value: 'Short settlement' },
            { label: 'Expected exit', value: 'Takeout refinance' }
          ]
        },
        {
          title: 'Norwood mixed-use restructure',
          scenario: 'A borrower needed temporary property-backed liquidity against a Norwood mixed-use asset while finalising a partner separation and broader debt restructure.',
          solution: 'A private facility created time to complete the restructure before moving into a cleaner long-term debt arrangement.',
          outcomes: [
            { label: 'Commercial purpose', value: 'Partner separation' },
            { label: 'Planned term', value: 'Short term, set by the exit' }
          ]
        }
      ]}
      relatedLinks={[
        {
          title: 'Private Lending service page',
          href: '/services/private-lending',
          description: 'National overview of private lending for commercial borrowers.'
        },
        {
          title: 'What Is Private Lending in Australia?',
          href: '/resources/guides/what-is-private-lending-australia',
          description: 'Background guide to how private debt works and where it fits.'
        },
        {
          title: 'Commercial Property Refinancing Solutions',
          href: '/services/refinancing-solutions',
          description: 'Useful if the Adelaide scenario centres on refinance timing.'
        },
        {
          title: 'First and second mortgages through a broker',
          href: '/services/first-second-mortgages',
          description: 'Registered first and second mortgage security compared and arranged for business-purpose borrowing.'
        }
      ]}
      faqs={[
        {
          question: 'Does Emet Capital lend money in Adelaide?',
          answer: 'No. Emet Capital is a commercial finance broker. We compare and arrange loans from third-party private and non-bank lenders for business-purpose borrowers in Adelaide, and the lender makes its own credit decision. We do not lend, fund or guarantee approval.'
        },
        {
          question: 'When do Adelaide borrowers use private lenders?',
          answer: 'Usually when there is a commercial timing or structure issue such as a short settlement, refinance maturity, mixed-use complexity, or a property-backed liquidity need for a business purpose.'
        },
        {
          question: 'Can private lending suit owner-occupied commercial property in Adelaide?',
          answer: 'Potentially, yes. Owner-occupied commercial premises can suit private lenders when the security is sound and the borrower has a clear repayment pathway.'
        },
        {
          question: 'Is private lending only relevant for distressed files?',
          answer: 'No. Many files are viable commercial transactions that simply need a lender whose process fits the timetable and structure, rather than a generic bank policy box.'
        },
        {
          question: 'What will an Adelaide private lender usually care about most?',
          answer: 'Security quality, leverage, document readiness, and exit strategy are usually central. If those are clear, the file is easier to assess and place.'
        },
        {
          question: 'Can private debt be transitional rather than permanent?',
          answer: 'Yes, potentially. It is often used as interim capital before refinance, sale, or another defined commercial event.'
        }
      ]}
    />
  );
}
