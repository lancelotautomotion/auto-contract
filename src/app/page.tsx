import type { Metadata } from 'next';
import PublicShell from '@/components/public/PublicShell';
import Hero from '@/components/public/home/Hero';
import LiveFlow from '@/components/public/home/LiveFlow';
import Metrics from '@/components/public/home/Metrics';
import BeforeAfter from '@/components/public/home/BeforeAfter';
import Journey from '@/components/public/home/Journey';
import Bento from '@/components/public/home/Bento';
import Pricing from '@/components/public/home/Pricing';
import Testimonials from '@/components/public/home/Testimonials';
import FinalCta from '@/components/public/home/FinalCta';
import { HOME_FAQ } from '@/components/public/home/faq';

export const metadata: Metadata = {
  title: { absolute: 'Kordia — Contrats de location pour gîtes, automatisés' },
  description: 'Automatisez vos contrats de location saisonnière en 2 minutes. Génération PDF, envoi email, suivi acompte. 30 jours gratuits, sans CB.',
  verification: {
    google: 's8tzRANeIeeYGfzPyfBWYA8XmqXBZP6A_clfEpNRKIA',
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://kordia.fr/#website",
      "url": "https://kordia.fr",
      "name": "Kordia",
      "description": "Automatisez vos contrats de location saisonnière en 2 minutes.",
      "inLanguage": "fr-FR",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://kordia.fr/?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://kordia.fr/#organization",
      "name": "Kordia",
      "url": "https://kordia.fr",
      "logo": "https://kordia.fr/logotype_KORDIA.svg",
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "contact@kordia.fr",
        "contactType": "customer support",
        "availableLanguage": "French",
      },
      "sameAs": [],
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://kordia.fr/#app",
      "name": "Kordia",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "EUR",
        "description": "1 mois gratuit, sans carte bancaire",
      },
      "description": "Logiciel de gestion de contrats de location saisonnière pour gîtes. Génération PDF, signature eIDAS, envoi email automatisé.",
      "url": "https://kordia.fr",
      "publisher": { "@id": "https://kordia.fr/#organization" },
    },
    {
      "@type": "FAQPage",
      "mainEntity": HOME_FAQ.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <LiveFlow />
      <Metrics />
      <BeforeAfter />
      <Journey />
      <Bento />
      <Pricing />
      <Testimonials />
      <FinalCta />
    </PublicShell>
  );
}
