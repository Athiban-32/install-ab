# install-ab: which install instructions get developers to copy the command?

An A/B/C test of the **Get started / Install** section of a developer tool's landing page,
run with [Flagsmith Experimentation](https://docs.flagsmith.com/experimentation).
Built for *Toggle Wars: The Flagsmith Experimentation Hackathon* (WeMakeDevs), Track 01 "Test Something Real".

The product on the page, **Tern CLI**, is fictional. The experiment pipeline is real:
a Flagsmith multivariate flag picks the version, and Flagsmith joins exposures to
conversion events per visitor and reports the chance that each version is best.

## The experiment

| | |
|---|---|
| **Question** | Developers bounce when install instructions don't match their machine. Which install section gets the most visitors to copy the install command? |
| **Hypothesis** | An OS picker with the visitor's OS preselected and a native command (Homebrew, winget, curl) gets more copies than a single universal `curl \| sh` line. Numbered steps add reading time and get fewer copies. |
| **Flag** | `install_section` (multivariate) |
| **Control** | `one_liner`: one universal `curl … \| sh` command |
| **Variation A** | `steps`: three numbered steps, only step 2 is the install |
| **Variation B** | `os_picker`: macOS / Windows / Linux tabs, OS auto-detected |
| **Primary metric** | `install_command_copied`, aggregation *Occurrence*, direction *increase* |
| **Why this metric** | The hackathon runs for four days. A copy fires in the first seconds of a visit, so data builds up fast. Sign-ups or installs would not. |

## How Flagsmith is used

- **Multivariate flag as the switch.** `src/main.js` calls `flagsmith.getExperimentFlag('install_section')`
  and renders the matching version from `src/variants.js`. That call also records the
  `$flag_exposure` event for enrolled visitors. To ship the winner later, change the flag's
  value. No deploy needed.
- **Identities.** Every visitor gets a stable anonymous id (`localStorage`), passed as
  `identity` to `flagsmith.init`. Flagsmith buckets by identity and joins exposures and conversions on it.
- **Conversion events.** The Copy button on the install command calls
  `flagsmith.trackEvent('install_command_copied', { metadata: { variant, os } })`.
- **Server SDK traffic.** `scripts/simulate.mjs` uses `@flagsmith/nodejs` (`getExperimentFlag` +
  `trackEvent` per identity) to send simulated visitors through the same flag and event.
- **Results.** Flagsmith's Bayesian analysis gives the win probability, lift and credible interval for each version.
- **Safe fallback.** If Flagsmith can't be reached, the page shows the control.

## Setup

Requires Node 20+ (tested on Node 22.11).

```bash
npm install
cp .env.example .env      # then paste your client-side environment key
npm run check             # confirms the key works and shows the flag per identity
npm run dev               # http://localhost:5173  (add ?debug to see the variant, ?visitor=new for a fresh visitor)
```

In dev mode, `?variant=steps` (or `one_liner`, `os_picker`) previews one version without
calling Flagsmith, so nothing is recorded. This is useful for showing all three in the demo video.

### Flagsmith dashboard setup (one time)

1. Create a free account and project at [Flagsmith Cloud](https://app.flagsmith.com). Then
   copy the **client-side environment key** from *Environment → SDK Keys* into `.env`.
2. *Environment Settings → Warehouse* → select **Flagsmith** → **Enable**. Experiments
   cannot be created without this. The first event can take a while to process.
3. Create feature **`install_section`**, *multivariate*, enabled, value **`one_liner`**.
   Add two variations, each with a key: value `steps` (key `steps`) and value `os_picker`
   (key `os_picker`). Variations without a key record no exposures.
4. *Metrics → Create Metric*: name `Install command copied`, event **`install_command_copied`**
   (exact match, case-sensitive), aggregation **Occurrence**, direction **increase**.
5. *Experiments → Create Experiment*: flag `install_section`, paste the hypothesis above,
   rollout **100%**, variation split **Split evenly**, primary metric from step 4. Launch.

### Generate traffic

```bash
npm run simulate                                   # 300 visitors, default rates
npm run simulate -- --visitors 600 --seed 42
npm run simulate -- --rates one_liner=0.30,steps=0.24,os_picker=0.38
```

The simulated copy rates are an **assumed behaviour model**, set from the hypothesis.
They are not measurements, and the script prints them on every run. Simulated visitors
have ids starting `sim-` and carry `simulated: true` in event metadata. Real visitors
to `npm run dev` (or a deployed build) go through the same flag and event, so their data
is added to the same experiment. Flagsmith shows *Collecting data* until each version has
at least 50 identities and 5 conversions. Use **Refresh results** on the experiment page
(once every 5 minutes at most).

## Project layout

```
index.html              landing page shell
src/experiment.js       flag key, variant values, metric event name (shared by app + scripts)
src/variants.js         the three install-section versions
src/main.js             Flagsmith init, identity, exposure, conversion tracking
scripts/check-flag.mjs  connectivity check
scripts/simulate.mjs    traffic simulator (Node server SDK)
```

## Self-hosted Flagsmith

Set `VITE_FLAGSMITH_API_URL=http://localhost:8000/api/v1/` and
`VITE_FLAGSMITH_EVENTS_URL=http://localhost:8000/api/` in `.env`.

## License

MIT
