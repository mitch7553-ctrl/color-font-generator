# Hue & Type

**An interactive color and typography studio built with vanilla HTML, CSS, and JavaScript.**

Hue & Type helps designers and developers discover cohesive color palettes, experiment with font pairings, and see their design choices in realistic interface previews. Built as a front-end portfolio project, it combines creative exploration with practical design tools in a responsive, framework-free application.

## Features

### Color palette generator

- Start with three curated presets: Minimal, Playful, and Bold.
- Explore 17 curated palettes or generate new palettes using HSL-based color harmonies and styles.
- Choose between 3 and 8 swatches, edit individual HEX colors, and copy them to the clipboard.
- Lock individual colors to preserve them during shuffles and global adjustments.
- Customize the base color, saturation, and lightness, or reset the palette.
- Shuffle colors independently of typography.
- Compare each swatch against black and white using WCAG AA normal-text contrast ratios (4.5:1 minimum).

Available generation modes include monochromatic, analogous, complementary, split-complementary, triadic, tetradic, pastel, earthy, vibrant, and neutral, plus curated and random-harmony modes.

### Typography studio

- Explore 18 Google Fonts and 12 curated heading/body pairings.
- Select heading and body fonts independently, or shuffle curated pairings.
- Adjust heading size and weight, body size, line height, letter spacing, and alignment.
- Edit the sample headline and paragraph to preview your own content.
- Load selected font families dynamically, with system-font fallbacks.

### Live design previews

- Neutral typography preview with a headline, paragraph, and sample button.
- Practical color previews with five illustrative templates: Landing Page, Dashboard, E-commerce, Editorial, and Portfolio.
- Assign palette colors to the background, navigation, primary action, secondary action, and card surface.
- Automatically select readable black or white foreground text and display contrast results.

### Productivity and personalization

- Save, reapply, and delete favorite color and font combinations using browser localStorage.
- Undo and redo design changes during the current session, with up to 100 history snapshots.
- Copy CSS custom properties or download a JSON representation of the current aesthetic.
- Switch between persistent light and dark UI themes.
- Use keyboard shortcuts with an option to disable them.
- Responsive desktop and mobile layouts with keyboard focus indicators and reduced-motion support.

## Getting started

No installation, package manager, backend, or build process is required.

1. Download or clone this repository.
2. Open `index.html` in a modern web browser.
3. Select a preset or click **Shuffle** to explore a new aesthetic.
4. Customize the palette and typography, preview your design, and save or export your favorite combinations.

For a more consistent local development environment, optionally serve the project with Python from the project directory:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser. Internet access is needed to load Google Fonts; the application otherwise uses browser-native functionality.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Shuffle colors and fonts |
| S | Save the current combination |
| C | Copy CSS variables |

Shortcuts can be disabled in the application. They do not override normal typing in form fields or native Space-key activation of buttons. Shortcut hints are hidden on narrow screens.

## Export formats

### CSS custom properties

Use **Copy CSS** to copy design tokens for use in another project. Example:

```css
:root {
  --color-1: #F5F5F4;
  --color-2: #D6D3D1;
  --color-3: #A8A29E;
  --color-4: #57534E;
  --color-5: #1C1917;
  --font-heading: "Inter", sans-serif;
  --font-body: "Source Sans 3", sans-serif;
}
```

Load the corresponding font families in the destination website to reproduce the typography.

### JSON

Use **Export JSON** to download the current palette and font families in a portable format:

```json
{
  "palette": ["#F5F5F4", "#D6D3D1", "#A8A29E", "#57534E", "#1C1917"],
  "fonts": {
    "heading": "Inter",
    "body": "Source Sans 3"
  }
}
```

Favorites and exports preserve the palette and font family names, not the additional typography controls or preview template settings.

## Technology stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic page structure and native form controls |
| CSS3 | Responsive layouts, themes, custom properties, transitions |
| Vanilla JavaScript | State management, generation algorithms, DOM rendering, history and exports |
| Google Fonts | Dynamically loaded typography |
| Web Storage API | Local favorites and preferences |
| Clipboard API | Copying colors and CSS, with fallback behavior |
| Blob and Object URL APIs | Client-side JSON downloads |

## Project structure

```text
.
├── index.html      # Application markup, styles and JavaScript
├── favicon.png     # Browser tab icon
└── README.md       # Project documentation
```

The application is intentionally self-contained in one HTML file. The favicon uses a relative path (`./favicon.png`) for compatibility with project-based GitHub Pages URLs.

## Deploying to GitHub Pages

1. Push `index.html`, `favicon.png`, and `README.md` to your GitHub repository.
2. Open the repository's **Settings → Pages**.
3. Choose **Deploy from a branch** and select your publishing branch (typically `main`) and `/ (root)`.
4. Save the configuration and use the site URL provided by GitHub Pages once deployed.

## Accessibility and limitations

Hue & Type calculates relative luminance and contrast ratios for palette colors against black and white, and uses the WCAG AA normal-text threshold of 4.5:1. These checks are design aids, not a certification of full WCAG conformance. Preview components are illustrative rather than fully functioning websites.

Favorites and preferences are stored locally in the current browser; they are not synchronized across devices. Undo and redo history is session-only. Browser storage or clipboard restrictions may limit persistence or automatic copying. External fonts may fall back to system fonts when unavailable.

## Engineering objectives

This project demonstrates practical front-end engineering skills: procedural color generation, RGB/HSL conversion, accessible contrast calculations, responsive interface design, dynamic typography, client-side state management, browser persistence, and portable data exports — without relying on a JavaScript framework.

## Credits and licensing

Typography is provided by [Google Fonts](https://fonts.google.com/). Individual font licenses are available from their respective font pages. No project source-code license is specified here; add a `LICENSE` file if you intend to grant reuse rights.

---

Made for the creatively curious.
