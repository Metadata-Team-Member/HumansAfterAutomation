# Humans After Automation

A calm, optimistic guide for people moving from a money-first life to a people-first one, as automation gives us our time back.

**Live preview:** https://metadata-team-member.github.io/HumansAfterAutomation/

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

## Move it to your own domain

Pick one option.

### Option A: keep GitHub Pages, add a custom domain

1. In this repo go to **Settings → Pages → Custom domain**, enter your domain (for example `www.example.com`) and save. GitHub adds a `CNAME` file to the repo. (You can also create a file named `CNAME` in the repo root containing only the domain.)
2. At your DNS provider add records:
   - **Subdomain such as `www`:** a `CNAME` record pointing `www` to `metadata-team-member.github.io`.
   - **Apex/root domain such as `example.com`:** four `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and optionally four `AAAA` records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`).
3. Wait for DNS to update (minutes to hours), then tick **Enforce HTTPS** in Settings → Pages.

See GitHub's docs for the current records: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

### Option B: any static host

Upload the files in this folder (`index.html`, `styles.css`, `app.js`, `favicon.svg`) to the web root of Cloudflare Pages, Netlify, Vercel, S3 + CloudFront, or any web server, then point your domain at it using that host's instructions. No build command is needed; the output directory is the repo root.

## Contributing

Keep it short, warm and well sourced. If you add a research link, open it first and make sure it loads.
