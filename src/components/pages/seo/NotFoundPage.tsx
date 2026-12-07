import React from 'react';
import { hrefFor, linkTo } from '../../../lib/router';
import { CtaRow } from './SeoParts';

/** Unknown address: served as 404.html with a real 404 status (not indexed) */
export const NotFoundPage: React.FC = () => (
  <section lang="en" className="bg-page">
    <div className="site-container max-w-[720px] py-16 sm:py-24 text-center">
      <p className="text-[15px] font-bold uppercase tracking-wider text-blue">404</p>
      <h1 className="mt-2 font-display text-[30px] sm:text-[38px] font-bold text-heading">Page not found</h1>
      <p className="mt-3 text-[17px] text-body">
        This page does not exist or has moved. Go to the{' '}
        <a href={hrefFor('home')} onClick={linkTo('home')} className="font-semibold text-blue underline underline-offset-2">
          home page
        </a>{' '}
        or book an appointment.
      </p>
      <CtaRow className="mt-6 justify-center" />
    </div>
  </section>
);
