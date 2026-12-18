# CUTCRAFT 3D

A browser-based furniture planning and quotation tool for carpenters, cabinet makers and furniture workshops.

## Current features
- Interactive Three.js 3D cabinet preview (orbit by dragging, zoom by scrolling).
- Adjustable project dimensions in millimetres.
- Starter designs: base cabinet, wall cabinet, wardrobe, bookshelf, desk and custom carcass.
- Automatic preliminary cutting list for carcass panels, shelves, back panel and doors.
- Editable board dimensions, board thickness, material and saw kerf settings.
- Kerf-aware first-pass board layout with visual sheet diagrams, part rotation, sheet counts and estimated waste.
- Editable ZAR quotation calculator for board costs, hardware, labour, delivery, wastage and profit markup.
- Optional 15% VAT line for VAT-registered businesses.
- Client quotation with print / Save as PDF.
- Save a project locally in the current browser.
- Export the cutting list to CSV.

## Run locally
Open `index.html` in a modern browser with an internet connection (Three.js is loaded from jsDelivr).

## Publish with GitHub Pages
1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then save.
4. Wait for GitHub Pages to publish the site.

## Quotation notes
Default board, hardware and labour figures are sample inputs only. Replace them with actual supplier and workshop costs before issuing a quotation. Board quantities in the quotation are estimated from cutting-list area plus the selected wastage allowance, separated by board thickness; they are not guaranteed to match the optimiser's sheet layouts. VAT is not applied unless the user explicitly selects it and should only be charged by a VAT-registered business.

## Important workshop note
Generated dimensions and cutting layouts are preliminary planning calculations, not certified engineering drawings or a guaranteed optimal CNC nesting solution. Verify measurements, construction method, clearances, joinery allowances, board thickness, grain direction, edging, defects and machine kerf before cutting. Confirm final prices, scope, installation and delivery terms before sending a client quotation.

## Technology
HTML, CSS and JavaScript with Three.js. No account, backend or paid API is required for the current version.
