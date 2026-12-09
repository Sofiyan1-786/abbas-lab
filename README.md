# Dr. Qamar’s Lab — Electrochemistry & Energy Storage

**Live site:** <https://sofiyan1-786.github.io/abbas-lab/>
**Repository:** <https://github.com/Sofiyan1-786/abbas-lab>

Professional portfolio website for **dr hab. Qamar Abbas** and his research group at the
Faculty of Chemical Technology, Poznań University of Technology (PUT).

The site is a dependency-free static build: plain HTML, CSS and JavaScript. No build step,
no framework and no external database are required.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: hero, research pillars, selected papers, group, milestones |
| `research.html` | Research themes, methods, current NCN project, collaborations |
| `team.html` | Group leader biography, doctoral researchers, collaborators, alumni |
| `publications.html` | Selected papers, searchable complete journal-article record, patents |
| `contact.html` | Contact details, map, email form, joining the lab |
| `404.html` | Branded not-found page |

## Run locally

Any static server works. From this directory:

```bash
python3 -m http.server 8099
```

Then open `http://localhost:8099/`.

## Deploy

### GitHub Pages

1. Create a repository and upload the contents of this directory.
2. Go to **Settings → Pages**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`.
4. Save. The site will be published at `https://<username>.github.io/<repository>/`.

If the site lives in a subdirectory, all links are relative, so they work without changes.

### Netlify / Vercel / Cloudflare Pages

Drag the folder into Netlify Drop, or connect the repository. No build command is needed;
set the publish directory to the repository root.

### Traditional hosting

Upload the whole folder to any web server. The contact page uses an OpenStreetMap iframe,
so the server must allow normal outbound browser requests.

## Editing content

### Publications

The complete journal-article list is generated from:

```
assets/js/publications.js
```

`window.ABBAS_PUBLICATIONS` is an array of objects:

```js
{
  "title": "Paper title",
  "authors": "A. Author; Qamar Abbas; B. Author",
  "journal": "Journal name",
  "year": 2026,
  "doi": "10.1016/j.example.2026.123456",
  "cites": 12,
  "kind": "Article" // "Article", "Review" or "Editorial"
}
```

The page filters, sorts and highlights **Qamar Abbas** automatically. Add new entries at
the top of the array; sorting is handled client-side.

Selected papers on the home and publications pages are written directly in the HTML so
that they can be curated editorially.

### Metrics

Citation counts, h-index and i10-index are hard-coded snapshots from **Google Scholar,
December 2026**. Update the numbers in:

- `index.html` (hero stats, stats strip, `data-count` attributes)
- `publications.html` (stats strip and page hero)
- `team.html` (biography)
- `assets/js/publications.js` (`cites` fields, if desired)

### Team

Team members, roles and focus areas are in `team.html`. Profile links point to PUT SIN,
ORCID, Google Scholar and Scopus where available. Please confirm roles and titles before
publishing an update.

### Colours and typography

All design tokens live at the top of `assets/css/style.css`:

```css
--navy-900: #000049;  /* PUT deep blue */
--blue-500: #00aaff;  /* PUT electric blue */
--blue-400: #61ccff;
--ice-50:   #f5fbff;
```

Fonts are loaded from Google Fonts (`Inter` and `Source Serif 4`). To work fully offline,
download the WOFF2 files and replace the Google Fonts `<link>` in each page with local
`@font-face` declarations.

## Sources used

- **PUT Faculty of Chemical Technology profile** — position, contact details, scientific
  development, research interests, collaborations and selected publications:
  <https://fct.put.poznan.pl/en/node/3773>
- **PUT SIN research database** — full publication record, patents, doctoral supervision,
  discipline information, Google Scholar/Scopus IDs:
  <https://sin.put.poznan.pl/people/details/qamar.abbas>
- **Google Scholar** — citation metrics and co-author network (December 2026):
  <https://scholar.google.co.uk/citations?user=Hvi-KF4AAAAJ&hl=en>
- **ORCID** — employment history and verified email:
  <https://orcid.org/0000-0002-1169-1906>
- **OpenAlex / Crossref** — DOI verification and bibliographic metadata.
- **PUT project register** — NCN project title and duration (2024–2027).
- **OpenStreetMap / Nominatim** — campus coordinates, postal address and embedded map.
- **PUT visual identity** — deep blue `#000049` and electric blue `#00aaff`, university
  emblem from the official site.

## Accessibility and performance notes

- Semantic landmarks, skip link, visible focus styles and keyboard-operable navigation.
- All decorative SVG is marked `aria-hidden`; the portrait has descriptive alt text.
- `prefers-reduced-motion` disables the ion canvas, counters and reveal animations.
- The publication filter is client-side, so the page works without a server.
- The contact form intentionally uses `mailto:` — it does not store or transmit form data.
- The site sets no first-party cookies or analytics. The embedded OpenStreetMap map and
  Google Fonts are third-party requests and are subject to their own privacy policies.
  For a fully self-contained build, self-host the fonts and replace the map with a static
  image or a plain address card.

## Structure

```
.
├── index.html
├── research.html
├── team.html
├── publications.html
├── contact.html
├── 404.html
├── README.md
└── assets
    ├── css
    │   └── style.css
    ├── js
    │   ├── main.js
    │   ├── publications.js
    │   └── publications-page.js
    └── img
        ├── qamar.jpg / qamar.webp
        ├── put-logo-white.svg / put-logo-navy.svg
        ├── og-image.jpg
        └── favicon / app icons
```

## Before publishing

1. Confirm the current phone number, room/address and preferred contact email.
2. Confirm the current group members and their titles.
3. Confirm the NCN project call name if you want to display it explicitly.
4. Replace the hard-coded citation metrics with the latest Google Scholar snapshot.
5. Add an absolute canonical URL and absolute `og:image` URL once the final domain is known.
