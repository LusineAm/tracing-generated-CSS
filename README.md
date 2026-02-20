# Travel Photo Blog

## setup and run

1. `npm install`
2. `npm run dev` to start the Vite dev server
3. `npm run build` to create a production build
4. `npm run preview` to serve the production build locally

## how CSS is transformed

- authoring happens in `src/styles/*.css`, and those files are imported in `src/main.jsx`.
- Vite runs PostCSS using `postcss.config.cjs`. Plugins used are `postcss-nesting` (expands nested selectors) and `postcss-preset-env` stage 1 with Autoprefixer grid support (rewrites modern CSS for broader compatibility).
- during development, Vite injects the processed CSS into the page with HMR, and `css.devSourcemap: true` enables source maps in browser devtools.
- during production builds, Vite bundles and minifies the processed CSS.

## generated CSS and source maps

- dev server: CSS is served from memory; source maps are available in browser dev tools.
- production build CSS: `dist/assets/index-*.css`
- production build CSS source map: `dist/assets/index-*.css.map`
