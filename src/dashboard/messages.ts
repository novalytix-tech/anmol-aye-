/**
 * WhatsApp message templates for reception, in the portal's chosen language. The wording is in
 * src/dashboard/locales/*.json ("messages"). Clinic name and phone always come from the booking's own
 * branch (clinicFor), so Kidwai Nagar bookings say "Hemlata Clinic, Kidwai Nagar".
 */
import { clinicFor } from '../context/BranchContext';
import type { BranchId } from '../data/clinicData';
import type { AdminBooking } from '../types';
import { useRT } from './i18n';

/** The booking fields the templates use */
export type MessageBooking = Pick<
  AdminBooking,
  'bookingId' | 'name' | 'phone' | 'locationId' | 'date' | 'dateLabel' | 'slotLabel' | 'status' | 'waitlistPos'
>;

export type TemplateId = 'confirmation' | 'reminder' | 'rescheduled' | 'cancelled' | 'promoted';

export const TEMPLATE_ORDER: TemplateId[] = ['confirmation', 'reminder', 'rescheduled', 'cancelled', 'promoted'];

/** wa.me link to the patient's Indian mobile number */
export const whatsappLink = (phone: string, text: string) =>
  `https://wa.me/91${phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`;

/** Template labels and wa.me links in the chosen language */
export function useMessages() {
  const { t, lang, fmtDate } = useRT();

  const build = (template: TemplateId, b: MessageBooking) => {
    const c = clinicFor((b.locationId === 'kidwai' ? 'kidwai' : 'yashoda') as BranchId, lang);
    const values = {
      name: b.name,
      clinic: `${c.name}, ${c.area}`,
      phone: c.phones[0].number,
      date: b.date ? fmtDate(b.date, { weekday: 'long', day: 'numeric', month: 'long' }) : b.dateLabel,
      time: b.slotLabel,
      id: b.bookingId,
      pos: b.waitlistPos ?? '',
    };
    const key = template === 'confirmation' && b.status === 'Waitlisted' ? 'waitlisted' : template;
    return t(`messages.${key}`, values);
  };

  return {
    label: (template: TemplateId) => t(`templates.${template}`),
    link: (template: TemplateId, b: MessageBooking) => whatsappLink(b.phone, build(template, b)),
  };
}
