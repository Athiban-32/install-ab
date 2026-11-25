import 'dotenv/config';
import { Flagsmith } from '@flagsmith/nodejs';

// The scripts reuse the browser app's .env so there is one key to manage.
export function createClient() {
  const environmentKey =
    process.env.FLAGSMITH_ENVIRONMENT_KEY || process.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;
  if (!environmentKey) {
    console.error('Missing VITE_FLAGSMITH_ENVIRONMENT_KEY (or FLAGSMITH_ENVIRONMENT_KEY) in .env');
    process.exit(1);
  }
  const apiUrl = process.env.VITE_FLAGSMITH_API_URL;
  const eventsApiUrl = process.env.VITE_FLAGSMITH_EVENTS_URL;
  return new Flagsmith({
    environmentKey,
    enableEvents: true,
    ...(apiUrl && { apiUrl }),
    ...(eventsApiUrl && { eventProcessorConfig: { eventsApiUrl } }),
  });
}
