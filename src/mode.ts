// Pages is an explicit guest-only build; local development retains the real API.
export const mockOnly = import.meta.env.MODE === 'pages'
