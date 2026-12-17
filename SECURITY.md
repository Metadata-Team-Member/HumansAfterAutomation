# Security

Humans After Automation is a static site (plain HTML, CSS and JavaScript, no server code, no database, no accounts, no cookies, no third-party requests). It is served by GitHub Pages at **https://humans.proteastar.com/**, with Cloudflare in front as the DNS host and proxy.

Security here is layered. No public web page can be made completely impossible to scrape or copy: anything a browser can display, a determined client can read. The measures below raise the cost for bots and attackers and protect the domain and the accounts behind it.

## What is in place

### Site code
- [x] No inline scripts, no inline `style` attributes, no inline event handlers. The theme bootstrap lives in `theme-init.js`, so the Content-Security-Policy needs no `'unsafe-inline'`.
- [x] Search text typed by visitors is only ever written back into the page after HTML-escaping (`esc()` in `search.js`), and the "no match" message is the only place it is shown.
- [x] Values read from `localStorage` (theme choice, checklist ticks) are only used as booleans or compared with fixed strings. They are never inserted as HTML.
- [x] `robots.txt` allows normal search engines and asks known AI crawlers (GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-Web, anthropic-ai, Google-Extended, CCBot, PerplexityBot, Bytespider, Amazonbot, Applebot-Extended, meta-externalagent, FacebookBot, cohere-ai, Diffbot, ImagesiftBot, Omgilibot, Timpibot) not to crawl. `robots.txt` is voluntary: well-behaved crawlers obey it, malicious ones ignore it.
- [x] `<meta name="robots" content="noai, noimageai">` asks AI services not to use the page or its images for training.
- [x] `.nojekyll` keeps GitHub Pages from processing the files.

### DNS and hosting (Cloudflare zone `proteastar.com`)
- [x] Each site gets its own subdomain. This one uses a `CNAME` from `humans.proteastar.com` to `metadata-team-member.github.io`, proxied through Cloudflare once GitHub has issued the HTTPS certificate.
- [x] SSL/TLS mode **Full (strict)**, **Always Use HTTPS**, minimum **TLS 1.2**, **TLS 1.3** on, **Automatic HTTPS Rewrites** on.
- [x] **HSTS** for 6 months, including subdomains, without preload.
- [x] **Block AI bots**, **Bot Fight Mode**, managed `robots.txt` for AI crawlers where the plan offers it, security level **medium**, **Browser Integrity Check** on.
- [x] Response-header Transform Rule adding `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment and usb off), `Cross-Origin-Opener-Policy: same-origin` and the Content-Security-Policy below.
- [x] **DNSSEC** turned on in Cloudflare (17 Dec 2026; it showed *pending* straight afterwards, and the registrar is Cloudflare, which publishes the DS record itself).
- [x] **CAA** records limiting certificate issuance to Let's Encrypt, Google Trust Services and DigiCert (the authorities GitHub Pages and Cloudflare use).
- [x] Email spoofing protection when the domain sends no mail: SPF `v=spf1 -all` and DMARC `p=reject`.

Content-Security-Policy used for this site:

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests
```

### GitHub
- [ ] `proteastar.com` verified as a GitHub Pages domain for the `Metadata-Team-Member` account, so no other GitHub account can claim `proteastar.com` or its subdomains for its own Pages site.
- [x] `main` protected against force-pushes and deletion.
- [x] Secret scanning and push protection on.
- [ ] Content-Security-Policy with zero console violations. The site's own code passes, but with Bot Fight Mode on, Cloudflare injects its JavaScript-detection script (inline, plus an iframe) and a Web Analytics beacon from `static.cloudflareinsights.com` into HTML responses. The strict CSP blocks both, which shows up as CSP errors in the browser console. The site still works. Turning off Bot Fight Mode also switched off the AI-bot blocking when tested, and the beacon was still injected while Web Analytics reported "off".
- [ ] Two-factor authentication on the GitHub and Cloudflare accounts (check and turn on manually if it is off).

## Checklist for each new proteastar.com subdomain site

For a new site, for example `othersite.proteastar.com` in its own GitHub repo:

1. **Repo**: keep it static if possible. No inline scripts, styles or event handlers. Render anything a visitor types, or anything read from storage or the URL, with `textContent` or proper escaping, never raw `innerHTML`. Commit no secrets, tokens or keys.
2. **DNS**: in Cloudflare add a `CNAME` for the subdomain pointing to `<owner>.github.io`, **DNS only** (grey cloud) at first.
3. **Pages**: set the repo's custom domain to the subdomain (Settings → Pages). GitHub commits a `CNAME` file containing the subdomain.
4. **HTTPS**: wait until GitHub reports the certificate as approved, then tick **Enforce HTTPS**.
5. **Proxy**: after that, switch the subdomain's `CNAME` to proxied (orange cloud). The zone-wide settings (Full strict, HSTS, bot settings, header rule, CAA, DNSSEC) then apply to it automatically.
6. **CSP**: if the new site loads fonts, images, scripts or frames from other origins, adjust the Content-Security-Policy for that hostname only, and check the browser console for violations. Don't loosen it with `'unsafe-inline'` if moving the code into a file will do.
7. **Crawlers**: add a `robots.txt` with the AI-crawler list above and the `noai, noimageai` meta tag.
8. **GitHub**: protect the default branch against force-pushes and deletion, and keep secret scanning and push protection on.
9. **Don't** remove the `_github-pages-challenge-metadata-team-member` TXT record, the CAA records, or the SPF/DMARC records.
10. **Check**: `curl -sI https://<subdomain>.proteastar.com/` should show the security headers and `server: cloudflare`.

## Reporting a problem

Please open an issue in this repository, or use GitHub's private vulnerability reporting if it is enabled for the repo.
