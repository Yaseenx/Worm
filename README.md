# LifeLine — Pitch Website

A single-page pitch website for **LifeLine: Automated Green Corridors for Emergency Medical Response**, a proposal for a supervised pilot in Chennai.

> Today, 108 plans *around* traffic. With LifeLine, traffic yields to 108.

The site presents the case made in the proposal deck (`LifeLine_Verified_Deck1.pptx`): every road-safety and EMS figure is sourced on its card and summarised in the on-page Claims Verification Register.

## What's here

```
index.html          # the whole page (semantic sections, no build step)
css/styles.css      # design system — traffic-signal + ECG heartbeat motif
js/main.js          # sticky nav, scroll-reveal, count-up stats, SVG survival curve
.github/workflows/deploy-pages.yml   # GitHub Pages deploy
```

### Sections

1. **Hero** — the one-line thesis and headline figures
2. **Executive summary** — five facts, one decision
3. **The gap** — the unmeasured scene→hospital half + five verified shortcomings
4. **Geography of emergency** — a schematic map of the black-spot corridors and the
   government ED cluster, plus the eight recurring accident corridors
5. **The clock** — cardiac-arrest survival vs minutes to treatment (animated SVG)
6. **The platform** — call → dispatch → green wave → hospital
7. **Safety by construction** — the fail-to-red table
8. **Governance** — kill switch, audit log, removable hardware
9. **Measured effect** — projected gains, each labelled and falsifiable
10. **Destination network** — the government ED cluster every 108 trip ends at
11. **The pilot** — the three-part ask
12. **Verification annexure** — the Claims Register

## Running it

No build, no dependencies. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Fonts load from Google Fonts (Fraunces / Inter / JetBrains Mono); everything else is local.

## Deployment (GitHub Pages)

The repo ships a workflow at `.github/workflows/deploy-pages.yml` that publishes the
static site on every push to `main`. **One-time setup:** in the repository, go to
**Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
After that, each merge to `main` deploys automatically; you can also trigger it manually
from the **Actions** tab ("Deploy to GitHub Pages" → *Run workflow*).

## Design notes

- **Motif:** the traffic signal (red → amber → green) and an ECG heartbeat line — the two ideas the product joins.
- **Palette:** near-black base, emergency red, corridor green, signal amber.
- **Accessibility:** respects `prefers-reduced-motion`, uses semantic landmarks, and keeps text/background contrast high in both the dark and light bands.

## Source material

Content is drawn from the verified proposal deck and its Claims Register. Figures marked *refresh pending* on the page are the ones to re-confirm with the issuing agency before formal submission.
