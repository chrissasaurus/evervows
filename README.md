# EverVows website: launch and search checklist

## 1. Before you upload, replace the placeholders
WhatsApp is already set to +91 92076 07454 (quote form, footers and Google business details).
| Find | Replace with | Where |
|---|---|---|
| `https://www.evervows.in` | your real domain | every .html, sitemap.xml, robots.txt |

One command from this folder (edit the right-hand values first):
```
grep -rl 'https://www.evervows.in' . | xargs sed -i 's#https://www.evervows.in#https://YOURDOMAIN#g'
```

## WhatsApp logo
`assets/whatsapp.svg` is a plain chat-bubble icon used next to both WhatsApp links. To show the real WhatsApp logo, download it from Meta's official WhatsApp brand resources and save it over this file with the same name (an SVG or PNG renamed to match). It then appears in the footer and on the quote button of every page.

## 2. Host it
Static files only: Cloudflare Pages, Netlify or Vercel (all free) or any shared hosting. Point your domain at it and force HTTPS.
Folder URLs (`/nikah-invitations-kerala/`) work as-is on all of them. Set `404.html` as the not-found page.

## 3. Get indexed (week 1)
1. Google Search Console: add the domain, verify it, submit `/sitemap.xml`, then use URL Inspection → Request indexing for all 4 pages.
2. Bing Webmaster Tools: import from Search Console (one click).
3. Test: Rich Results Test (FAQ, Breadcrumb) and PageSpeed Insights on mobile.

## 4. Local presence (week 1–2, biggest impact)
- **Google Business Profile**: category “Wedding invitation designer” or similar, *service-area business* (hide address), areas Kerala cities. Add photos of real invites (with permission), services, and the website link.
- Ask every past client for a Google review. Reviews drive local ranking more than anything on the site.
- List on WedMeGood, WeddingBazaar and WeddingWire India under Kerala → invitations. These pages already rank for “wedding invitations Kerala” and link back to you.

## 5. Keep feeding it (monthly)
- One new page per real need, each with unique copy: engagement invitations, Kochi / Kozhikode city pages only once you have local work to show.
- A gallery or case-study page per client who agrees, e.g. “A church-door opening for a Vaduthala engagement”.
- Instagram reels of the opening animations, every post linking to the site.

## Searches these pages target
- Home: digital wedding invitation Kerala, custom e-invite, wedding invitation website, save the date website
- /christian-wedding-invitations-kerala/: Christian wedding e-invite Kerala, church wedding invitation digital
- /hindu-wedding-invitations-kerala/: Hindu wedding invitation Kerala, kalyanam e-invite, muhurtham invitation
- /nikah-invitations-kerala/: Nikah invitation Kerala, Muslim wedding e-invite, Walima invitation

## The 3D parts (home page only)
- `assets/scenes.js` draws two 3D views through one shared WebGL canvas: the rings in the hero and the globe in the hosting section. Each view only renders while it is on screen and pauses when the tab is hidden.
- Three.js r170 loads from jsDelivr through the import map at the bottom of `index.html` (about 170 KB compressed, cached after the first visit). To self-host it, download `three.module.min.js` and `examples/jsm/environments/RoomEnvironment.js` and point the import map at your copies.
- No WebGL, or motion turned off: flat SVG rings and globe are shown, or a single still frame is drawn. The text never depends on the 3D.
- The Christian, Hindu and Muslim pages stay plain HTML on purpose, so they load fastest for people arriving from Google.

## Equal treatment of every faith
- The Christian, Hindu and Muslim pages are built from the same template, with the same sections, depth and number of FAQs. Menus and footers list them alphabetically.
- The sample phone opens on a random style each visit, so no tradition is always first.
- Don't add caste-specific pages or wording to the site. If a family wants community wording on their own invitation, that's their choice for that invitation only.
