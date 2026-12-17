// Production values (used by `ng build`). Change apiBaseUrl to wherever the FastAPI backend is reachable.
// Only non-secret values belong here: this file is shipped to every browser. The OpenAI key lives ONLY in backend/.env.
export const environment = {
  production: true,
  apiBaseUrl: 'http://localhost:8000/api',
};
