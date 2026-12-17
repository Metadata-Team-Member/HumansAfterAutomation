# Humans After Automation

A calm, optimistic guide for people moving from a money-first life to a people-first one, as automation gives us our time back.

**Live site:** https://humans.proteastar.com/

The old preview address, https://metadata-team-member.github.io/HumansAfterAutomation/, redirects to https://humans.proteastar.com/.

## The idea

Automation isn't the end of human value. It's the beginning of getting our time back.

The site walks visitors through four **Tiers of Realisation**:

1. **Reframing the Narrative** – money is a tool we invented; we are social animals.
2. **Untangling Worth from Work** – dignity and identity are not a job title or a paycheque.
3. **Rebuilding Our Social Muscle** – investing reclaimed time in people.
4. **Living After Automation** – shared abundance and human-first communities.

It also has a "two stories" reframe toggle, a gentle this-week checklist, and a "Grounded in Research" section. Every link there was opened and checked before publishing. Please keep it that way: no invented quotes, stats or citations.

## Ask anything (guided search)

Just under the three-card strip there is a question box. Visitors can type in their own words or tap a starter question. Answers appear instantly as they type: the best match in full, with a few related questions they can open by click, tap or arrow keys (Esc clears, `/` focuses the box). "Browse all questions" lists everything.

- Content lives in `knowledge.js` (plain data, 22 questions). Each answer has a short warm lead, up to three "voices" (thinker, work, year, a short paraphrase, optional verbatim quote and a source link), a "Try this" line and a related Tier.
- **Truthfulness rule:** a quote only goes in if it was checked word-for-word against a public text; everything else is a clearly attributed paraphrase. Check every link loads before adding it.
- Search logic is in `search.js`: tokenising, light stemming, synonyms, partial-word and typo matching, with weights for question, keywords and thinker names.

## Design principles

- Calm, short, spacious. Australian English.
- Colour-blind safe: state is never shown by colour alone (numbers, shapes, labels, borders and icons always accompany colour).
- Keyboard accessible; respects `prefers-reduced-motion`.
- Works without JavaScript (all tiers and both stories remain readable).

## Files

```
index.html   page content
styles.css   all styling (system fonts, no external requests)
app.js       tiers, reframe toggle, checklist (vanilla JS)
favicon.svg  icon
.nojekyll    tells GitHub Pages to serve files as-is
```

There is no build step and no dependencies. Every path is **relative** (`./styles.css`, `./app.js`) and there is no hard-coded base path, so the same files work at `https://metadata-team-member.github.io/HumansAfterAutomation/`, at the root of your own domain, or on any static host.

## Run locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Domain: live on humans.proteastar.com

The site is live at **https://humans.proteastar.com/**, served by GitHub Pages from the `main` branch (root). The old `github.io` address, https://metadata-team-member.github.io/HumansAfterAutomation/, redirects there.

`proteastar.com` hosts each site on its own subdomain. Each GitHub repo can have its own subdomain through a `CNAME` to `metadata-team-member.github.io`, so the root domain and `www` stay free for other uses.

How this site is set up:

- The `CNAME` file in the repo root contains `humans.proteastar.com`, which is the GitHub Pages custom domain.
- DNS for `proteastar.com` is managed in Cloudflare. The only record for this site is a **DNS only** (proxy off, grey cloud) `CNAME` record: `humans.proteastar.com` points to `metadata-team-member.github.io`.
- Keep the `CNAME` file and that DNS record as they are, or the custom domain will stop working. HTTPS is enforced in **Settings → Pages** once GitHub has issued the certificate.
- The social preview tags (`og:url`, `og:image`, `twitter:image`) in `index.html` use the full `https://humans.proteastar.com/` address.

The site's own paths are still relative (`./styles.css`, `./app.js`), so the files can also be served from any static host if the site ever moves.

GitHub's docs for custom domains: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

## Contributing

Keep it short, warm and well sourced. If you add a research link, open it first and make sure it loads.
