import React, { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutDoctor } from './components/AboutDoctor';
import { ServicesSection } from './components/ServicesSection';
import { AppointmentSection } from './components/AppointmentSection';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { FloatingQuickContact } from './components/FloatingQuickContact';
import { BottomTabBar } from './components/BottomTabBar';
import { FloatingCallButton } from './components/FloatingCallButton';
import { CampaignCard } from './components/campaign/CampaignCard';
import { GalleryPage } from './components/pages/GalleryPage';
import { ContactPage } from './components/pages/ContactPage';
import { BranchProvider } from './context/BranchContext';
import { usePage, useInitialHashScroll, type PageId } from './lib/router';
import { ServicePage } from './components/pages/seo/ServicePage';
import { ClinicPage } from './components/pages/seo/ClinicPage';
import { BookPage } from './components/pages/seo/BookPage';
import { NotFoundPage } from './components/pages/seo/NotFoundPage';
import { useRouteMeta } from './seo/useRouteMeta';
import { useGaPageViews } from './lib/ga';

/** Every page except home is one existing section (content unchanged, just moved off the home page) */
const PAGES: Record<Exclude<PageId, 'home'>, React.FC> = {
  about: AboutDoctor,
  services: ServicesSection,
  gallery: GalleryPage,
  locations: ContactSection,
  faq: FaqSection,
  contact: ContactPage,
  cataract: () => <ServicePage page="cataract" />,
  eyeTest: () => <ServicePage page="eyeTest" />,
  glaucoma: () => <ServicePage page="glaucoma" />,
  retina: () => <ServicePage page="retina" />,
  squint: () => <ServicePage page="squint" />,
  yashodaClinic: () => <ClinicPage page="yashodaClinic" />,
  kidwaiClinic: () => <ClinicPage page="kidwaiClinic" />,
  book: BookPage,
  notFound: NotFoundPage,
};

export const App: React.FC = () => {
  const page = usePage();
  useInitialHashScroll();
  // Title, description and canonical for the page shown (the prerendered HTML already has them)
  useRouteMeta(page);
  // GA4 page_view on every page change (only when VITE_GA_ID is set)
  useGaPageViews(page);
  // The header's menu drawer
  const [menuOpen, setMenuOpen] = useState(false);

  // A new page closes the menu
  useEffect(() => setMenuOpen(false), [page]);

  const Page = page === 'home' ? null : PAGES[page];

  return (
    <BranchProvider>
    {/* pb-tabbar: below 1024px, room for the fixed tab bar so the footer and form aren't hidden */}
    <div className="min-h-screen flex flex-col text-body bg-white pb-tabbar selection:bg-blue selection:text-white">
      <Navbar menuOpen={menuOpen} onMenuChange={setMenuOpen} page={page} />

      <main id="main-content" className="flex-1">
        {Page ? (
          <Page />
        ) : (
          <>
            {/* Home: the doctor, then straight to booking */}
            <Hero />
            <AppointmentSection />
          </>
        )}
      </main>

      <Footer />

      {/* Desktop: floating Call / WhatsApp / Book; phones use the tab bar instead */}
      <FloatingQuickContact />
      {/* Phones/tablets: round call button just above the tab bar */}
      <FloatingCallButton />
      <BottomTabBar page={page} />

      {/* December offer pop-up (only while a campaign is active, once per session) */}
      <CampaignCard />

      {/* Vercel Web Analytics and Speed Insights: production builds only, so local development sends nothing */}
      {import.meta.env.PROD && (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      )}
    </div>
    </BranchProvider>
  );
};

export default App;
