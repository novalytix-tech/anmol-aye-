/**
 * Smooth-scrolls to a section by id (sections have scroll-margin-top for the sticky header, see
 * index.css). Used by in-page links: pass the click event to keep the URL free of "#…".
 */
export const scrollToSection = (id: string, e?: { preventDefault: () => void }) => {
  e?.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};
