import { CLINIC_INFO } from '../data/clinicData';

/**
 * WhatsApp click-to-chat link (official wa.me format) to the clinic's one number, 9454077294.
 * Opens the chat directly (the app on phones, WhatsApp Web / Desktop on computers) with the text filled in.
 */
export const whatsappUrl = (text?: string) =>
  `https://wa.me/${CLINIC_INFO.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
