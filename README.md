# christophkronenberg.github.io

Personal academic website, built by GitHub Pages with plain Jekyll (no theme, no plugins).

## Editing

| What | File |
|---|---|
| Bio, selected work, news, contact | `index.html` (titles and links of the two selected papers come from `_data/papers.yml`) |
| Publications and working papers | `_data/papers.yml` (one block per paper; the text above the list is in `research.md`) |
| Teaching | `teaching.md` |
| Workshop page | `workshop/index.md` |
| Workshop archive (one entry per year) | `_data/emhw.yml`, flyer in `assets/img/emhw/emhw-YEAR.jpg` |
| Resources | `resources.md` |
| Navigation, site title, email | `_config.yml` |
| Preview image of shared links | `_data/share.yml`, images in `assets/img/share/` (1200 × 630 px) |
| Layout and styling | `_layouts/default.html`, `assets/css/style.css` |
| CV | replace `files/CV_Kronenberg.pdf` (keep the file name) |

The teaching tools are licensed under CC BY-SA 4.0, see `LICENSE.md`.

Edit a file on github.com (pencil icon) and commit. The site rebuilds within about a minute.

## Local preview (optional)

```
gem install jekyll
jekyll serve
```

Then open http://localhost:4000.
