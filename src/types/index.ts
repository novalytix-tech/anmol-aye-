export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  detailedDesc: string;
  category: 'primary' | 'specialty' | 'diagnostic';
  icon: string;
  tag?: string;
  keyBenefits?: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface AppointmentFormData {
  patientName: string;
  phoneNumber: string;
  preferredDate: string;
  preferredTime: string;
  reasonForVisit: string;
  additionalMessage?: string;
  consent: boolean;
}

