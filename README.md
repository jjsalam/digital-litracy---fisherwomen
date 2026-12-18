# SheConnects

A Tamil-first digital literacy course for fisherwomen. Five interactive modules cover smartphone basics, UPI practice, WhatsApp Business, digital safety and product promotion. All payment activities are simulations. Learning progress stays in the current browser on this device.

[Open the course](https://jjsalam.github.io/digital-litracy---fisherwomen/)

## Development

Use Node.js 22.12 or newer. Run `npm ci`, then `npm run dev`.
For browser tests, run `npm run build` and then `npm test` with Chrome or Edge installed on Windows.

## Publish

Run `npm run build -- --base=/digital-litracy---fisherwomen/ --outDir docs` and commit the updated docs folder. GitHub Pages serves main /docs.
