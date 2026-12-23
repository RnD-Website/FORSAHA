# FORSAHA

Static website for FORSAHA, a sculptural lighting and mouth-blown glass atelier.

Plain HTML, CSS and JavaScript with no build step. Smooth scrolling uses Lenis from unpkg.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Files

- `index.html`: page markup and the inline logo sprite
- `styles.css`: all styles
- `main.js`: loader, hero slideshow, collections gallery, process scroll, forms
- `anim.js`: cursor, scroll reveals and extra motion
- `logo/`: traced FORSAHA logo as SVG
- `img/`: photos (Unsplash)

The contact and newsletter forms only check input; they don't send anything yet.
