/**
 * WhatsApp message templates for reception. Edit the wording here.
 * Clinic name and phone always come from the booking's own branch (clinicFor), so Kidwai Nagar
 * bookings say "Hemlata Clinic, Kidwai Nagar".
 */
import { clinicFor } from '../context/BranchContext';
import type { BranchId } from '../data/clinicData';
import type { AdminBooking } from '../types';

/** The booking fields the templates use */
export type MessageBooking = Pick<
  AdminBooking,
  'bookingId' | 'name' | 'phone' | 'locationId' | 'dateLabel' | 'slotLabel' | 'status' | 'waitlistPos'
>;

export type TemplateId = 'confirmation' | 'reminder' | 'rescheduled' | 'cancelled' | 'promoted';

const clinicOf = (locationId: string) => {
  const c = clinicFor((locationId === 'kidwai' ? 'kidwai' : 'yashoda') as BranchId);
  return { name: `${c.name}, ${c.area}`, phone: c.phones[0].number };
};

export const TEMPLATES: Record<TemplateId, { label: string; build: (b: MessageBooking) => string }> = {
  confirmation: {
    label: 'Confirmation',
    build: b => {
      const clinic = clinicOf(b.locationId);
      if (b.status === 'Waitlisted') {
        return (
          `Hello ${b.name}, you are #${b.waitlistPos ?? ''} on the waitlist at ${clinic.name} ` +
          `for ${b.dateLabel} at ${b.slotLabel}.\nBooking ID: ${b.bookingId}\n` +
          `We will contact you if this slot opens up.`
        );
      }
      return (
        `Hello ${b.name}, your appointment at ${clinic.name} is confirmed.\n` +
        `Booking ID: ${b.bookingId}\nDate: ${b.dateLabel}\nTime: ${b.slotLabel}\n` +
        `Please arrive 10 minutes early.`
      );
    },
  },
  reminder: {
    label: 'Reminder',
    build: b => {
      const clinic = clinicOf(b.locationId);
      return (
        `Hello ${b.name}. Reminder: your appointment at ${clinic.name} is on ${b.dateLabel} at ${b.slotLabel}.\n` +
        `Booking ID: ${b.bookingId}\nPlease arrive 10 minutes early.`
      );
    },
  },
  rescheduled: {
    label: 'Rescheduled',
    build: b => {
      const clinic = clinicOf(b.locationId);
      return (
        `Hello ${b.name}, your appointment at ${clinic.name} has been rescheduled.\n` +
        `New date: ${b.dateLabel}\nNew time: ${b.slotLabel}\nBooking ID: ${b.bookingId}\n` +
        `Please arrive 10 minutes early.`
      );
    },
  },
  cancelled: {
    label: 'Cancelled',
    build: b => {
      const clinic = clinicOf(b.locationId);
      return (
        `Hello ${b.name}, we are sorry to inform you that your appointment at ${clinic.name} ` +
        `on ${b.dateLabel} at ${b.slotLabel} (Booking ID ${b.bookingId}) has been cancelled.\n` +
        `Please call us on ${clinic.phone} and we will gladly find you another time.`
      );
    },
  },
  promoted: {
    label: 'Moved from waitlist',
    build: b => {
      const clinic = clinicOf(b.locationId);
      return (
        `Good news, ${b.name}! A slot has opened up at ${clinic.name}. Your appointment is now confirmed.\n` +
        `Date: ${b.dateLabel}\nTime: ${b.slotLabel}\nBooking ID: ${b.bookingId}\n` +
        `Please arrive 10 minutes early.`
      );
    },
  },
};

export const TEMPLATE_ORDER: TemplateId[] = ['confirmation', 'reminder', 'rescheduled', 'cancelled', 'promoted'];

/** wa.me link to the patient's Indian mobile number */
export const whatsappLink = (phone: string, text: string) =>
  `https://wa.me/91${phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`;

export const messageLink = (template: TemplateId, b: MessageBooking) => whatsappLink(b.phone, TEMPLATES[template].build(b));
