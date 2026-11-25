// Connectivity check: evaluates the experiment flag for a few throwaway identities and
// prints what each one would see. Run with `npm run check`.
import { FLAG_KEY } from '../src/experiment.js';
import { createClient } from './flagsmith-client.mjs';

const flagsmith = createClient();
try {
  for (let i = 0; i < 6; i++) {
    const id = `check-${Date.now()}-${i}`;
    const flag = await flagsmith.getIdentityFlags(id).then((f) => f.getFlag(FLAG_KEY));
    console.log(
      `${id.padEnd(22)} enabled=${flag.enabled} value=${JSON.stringify(flag.value)}` +
        ` variant=${flag.variant ?? '-'} default=${flag.isDefault}`,
    );
  }
  console.log('\nConnected to Flagsmith. If every value is the same, check that');
  console.log(`"${FLAG_KEY}" is multivariate and an experiment is running on it.`);
} catch (err) {
  console.error('Flagsmith request failed:', err.message ?? err);
  process.exitCode = 1;
} finally {
  await flagsmith.close(5000);
}
