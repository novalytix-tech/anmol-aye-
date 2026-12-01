/** sessionStorage key for the reception dashboard's login token (shared by the site and the dashboard). */
export const STAFF_TOKEN_KEY = 'aec-reception-token';

/** True when a reception session token is stored in this tab */
export const hasStaffSession = () => {
  try {
    return !!window.sessionStorage.getItem(STAFF_TOKEN_KEY);
  } catch {
    return false;
  }
};
