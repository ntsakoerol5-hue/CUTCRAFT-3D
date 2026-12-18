# CUTCRAFT 3D

A browser-based furniture planning tool for carpenters and cabinet makers.

## Current features
- Interactive Three.js 3D cabinet preview (orbit by dragging, zoom by scrolling).
- Adjustable project dimensions in millimetres.
- Starter designs: base cabinet, wall cabinet, wardrobe, bookshelf, desk and custom carcass.
- Automatic preliminary cutting list for carcass panels, shelves, back panel and doors.
- Editable board dimensions, board thickness, material and saw kerf settings.
- Estimated board area and area-based board count.
- Save a project locally in the current browser.
- Export the cutting list to CSV and print/save the project as PDF.

## Run locally
Open `index.html` in a modern browser with an internet connection (Three.js is loaded from jsDelivr).

## Publish with GitHub Pages
1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then save.
4. Wait for GitHub Pages to publish the site.

## Important workshop note
Generated dimensions are preliminary planning calculations, not certified engineering drawings or an optimised nesting solution. Verify all measurements, construction method, clearances, joinery allowances, board thickness, grain direction, edging and machine kerf before cutting. Area-based sheet estimates do not guarantee that every part fits on the stated number of boards.

## Technology
HTML, CSS, JavaScript and Three.js. No account, backend or paid API is required for the current version.
