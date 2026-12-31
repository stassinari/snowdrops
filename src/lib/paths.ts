/** An address inside the site, which may live in a folder. */
export const path = (to = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${to}`
