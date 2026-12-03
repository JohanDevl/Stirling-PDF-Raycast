# Stirling PDF for Raycast

Source of the [Stirling PDF](https://stirling.com) Raycast extension.

- [`extension/`](extension) is the extension itself, published to the Raycast Store. Its
  [README](extension/README.md) is the Store page.
- [`test/`](test) holds the unit tests, and [`docs/`](docs) the scope and API notes. They
  stay out of the Store package.

## Development

```bash
cd extension
npm install
npm run dev
```

Before publishing, from `extension/`:

```bash
npm run lint && npm run build
```

Unit tests run from the repository root:

```bash
npm install
npm test
```

Publish with `npm run publish` from `extension/`.
