import React from 'react';
import { AppointmentSection } from '../../AppointmentSection';
import { Breadcrumbs } from './SeoParts';

/** /book-appointment: a page heading, then the existing booking form (unchanged) */
export const BookPage: React.FC = () => (
  <>
    <div lang="en" className="bg-blue-soft border-b border-line">
      <div className="site-container max-w-[1120px] py-6 sm:py-8">
        <Breadcrumbs page="book" />
        <h1 className="mt-2 font-display text-[28px] sm:text-[34px] font-bold text-heading leading-tight">Book an Eye Appointment in Kanpur</h1>
        <p className="mt-2 text-[16px] text-body">
          Choose Yashoda Nagar or Kidwai Nagar, pick a date and time, and get your Booking ID straight away.
        </p>
      </div>
    </div>
    <AppointmentSection />
  </>
);
