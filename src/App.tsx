import React from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TrustStrip } from './components/TrustStrip';
import { AboutDoctor } from './components/AboutDoctor';
import { ServicesSection } from './components/ServicesSection';
import { PatientGuide } from './components/PatientGuide';
import { VisionChecklist } from './components/VisionChecklist';
import { AppointmentSection } from './components/AppointmentSection';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { FloatingQuickContact } from './components/FloatingQuickContact';
import { useScrollReveal } from './hooks/useScrollReveal';
import { BranchProvider } from './context/BranchContext';
import { OfferBanner } from './components/campaign/OfferBanner';
import { CampaignPopup } from './components/campaign/CampaignPopup';

export const App: React.FC = () => {
  useScrollReveal();

  return (
    <BranchProvider>
    <div className="min-h-screen flex flex-col text-ink selection:bg-teal selection:text-white">
      {/* 0. Offer strip from the Campaigns tab (scrolls away above the sticky navbar) */}
      <OfferBanner />

      {/* 1. Primary Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main id="main-content" className="flex-1">
        {/* 3. Hero Section (Warm Ivory + 2-Column Composition) */}
        <Hero />

        {/* 4. Trust Strip (Pure White + Understated Typography) */}
        <TrustStrip />

        {/* 5. About Dr. Deepa Tewari (Deep Navy Authority) */}
        <AboutDoctor />

        {/* 6. Eye Care Services (Warm Ivory + Varied Layouts) */}
        <ServicesSection />

        {/* 7. Patient Guide & Emergency Notice (Pale Blue-Grey) */}
        <PatientGuide />

        {/* 8. Interactive Pre-Visit Symptom Checklist */}
        <VisionChecklist />

        {/* 9. Appointment Booking Form (Dark Teal + Refined Glass Panel) */}
        <AppointmentSection />

        {/* 10. Contact, Address & Directions (Warm Ivory + Interactive Maps) */}
        <ContactSection />

        {/* 11. Frequently Asked Questions (Pale Blue-Grey Accordion) */}
        <FaqSection />
      </main>

      {/* 12. Footer (Deep Navy-Dark) */}
      <Footer />

      {/* 13. Floating Quick Contact for Mobile & Scroll Navigation */}
      <FloatingQuickContact />

      {/* 14. Awareness pop-up from the Campaigns tab (once per session) */}
      <CampaignPopup />
    </div>
    </BranchProvider>
  );
};

export default App;

