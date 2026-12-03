/**
 * Shared header pill sizing/shape so white pills and the blue Book button never conflict over
 * background or text colors.
 */
export const HEADER_PILL_BASE =
  'inline-flex items-center justify-center gap-1.5 h-8 min-[390px]:h-[34px] lg:h-[38px] px-2.5 min-[390px]:px-3 lg:px-3.5 ' +
  'rounded-full border text-[13px] min-[390px]:text-sm lg:text-sm font-semibold whitespace-nowrap transition-all duration-200';

export const HEADER_PILL =
  `${HEADER_PILL_BASE} border-[#D7E4F5] bg-white text-[#102B60] shadow-[0_1px_3px_rgba(16,43,96,0.06)] hover:bg-[#EAF3FF] hover:border-[#9CC2F6] hover:text-[#102B60] hover:shadow-[0_3px_10px_rgba(8,102,233,0.14)]`;
