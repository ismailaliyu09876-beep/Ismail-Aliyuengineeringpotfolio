# Ranking Luxury Cloth

A lightweight static storefront MVP for a curated, numbered clothing collection. It uses plain HTML, CSS, and JavaScript and deploys to GitHub Pages when changes are pushed to `main`.

## What is included

- Six sample numbered collection pieces with four filterable design directions.
- Search, an interactive shortlist, and an enquiry message visitors can share from their device.
- A feedback form that creates a message for visitors to share manually. There is no backend, payment processing, or automatic data collection.
- Owner-supplied photographs stored locally in `assets/photos/`.

The collection names, numbered pieces, and illustrations are starter content. Confirm final designs, numbering, stock, and prices with the business before presenting them as confirmed inventory. Availability and pricing are handled by direct enquiry.

## Updating the collection

Edit product cards in `index.html` to change names, images, descriptions, and edition identifiers. Keep the matching entries in the `pieces` array in `script.js` in sync; the array supplies shortlist and share-message details. Add or edit design directions in both the filter buttons and the corresponding card `data-style` values.

Replace the owner and collection photos under `assets/photos/` when updated images are available. Keep filenames in `index.html` in sync with any rename.

## Feedback and enquiries

The feedback and selected-piece enquiry forms submit to Formspree (`https://formspree.io/f/xaejbgjl`), which processes entries and forwards them to the business email configured and verified in Formspree. Visitors provide their email address in the Reply-To field so the owner can respond directly. Selected-piece enquiries include links to the corresponding hosted product photos; images are not attached. The static site does not store submissions. Formspree is a third-party service; review its privacy terms and submission limits.

The on-page Style Assistant provides scripted answers for basic collection questions and can forward the chat transcript and visitor email to the same Formspree inbox. It is not generative AI and does not provide live agent chat; the owner replies asynchronously by email.

## Deployment

The workflow in `.github/workflows/pages.yml` publishes the repository root to GitHub Pages on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** if Pages has not been configured for the repository.
