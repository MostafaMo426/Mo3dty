// Auth input length caps, shared by the API schemas (server-side
// enforcement) and the form inputs (maxLength mirror). One constant so
// the browser and the server can never disagree about the limit.
export const AUTH_FIELD_LIMITS = {
  name: 120,
  email: 254,
  password: 200,
} as const;
