# CSS computed style investigation

## selected element 

- **Element**: Post card in the feed (`<article class="post" id="post-cedar-mist">`)
- **Selector path (dev tools)**: `html > body > div.app > main.layout > section.feed > div.posts > article.post#post-1`
- **Why it's non-trivial**: The final look of the card combines:
  - theme variables from `:root` in `src/styles/base.css`
  - structural and visual rules from `src/styles/gallery.css`
  - animation rules from `src/styles/animations.css`
  - inline CSS custom properties (`--accent`, `--delay`) from `src/App.jsx`
  - inheritance from `body`

## property analysis

For each property, I started from the **Computed** tab in Chrome dev tools, then used **Styles** and source maps to trace back to the authored source.

### 1) `animation-name`

- **Computed value**: `rise`
- **Computed view**: under `animation-name`, dev tools shows `rise` coming from a rule on `.post`.
- **Winning rule (in styles panel)**:  
  `.post { animation: rise 0.8s ease var(--delay, 0ms) both; }`
- **Generated CSS location**: `base.css:1`
- **Source map trace (original source)**:  
  `src/styles/animations.css:29–31`
- **Notes**:  
  - there is another `.post` rule that also sets `animation` in `src/styles/gallery.css:14`.  
  - in the Styles panel, both rules appear; the one from `animations.css` wins because it’s loaded later in the compiled CSS.

### 2) `animation-delay`

- **Computed value**: `0ms` for the first card (`first post`), larger values (e.g. `30ms`, `60ms') for later cards.
- **Computed view**: `animation-delay` shows the final millisecond value.
- **Winning rule**:  
  `.post { animation: rise 0.8s ease var(--delay, 0ms) both; }`
- **Generated CSS location**: `base.css:1`
- **Source map trace (original source)**:
  - `src/styles/animations.css:29–31` (the `animation` shorthand using `var(--delay, 0ms)`)
  - `src/App.jsx:44–47` (inline style: `style={{ '--accent': post.accent, '--delay': \`\${index * 80}ms\` }}`)
- **Notes**:  
  - The computed numeric delay is not written directly in any CSS file; it is derived at runtime from the inline `--delay` variable multiplied by the post index.
  - dev tools makes the chain visible, but you have to click from the computed value → shorthand rule → inline style to see the full story.

### 3) `box-shadow`

- **Computed value**: `rgba(31, 37, 36, 0.1) 0px 18px 36px 0px`
- **Winning rule (styles panel)**:  
  `.post { box-shadow: var(--shadow); }`
- **Generated CSS location**: `base.css:1`
- **Source map trace (original source)**:
  - `src/styles/gallery.css:11` (usage: `box-shadow: var(--shadow);`)
  - `src/styles/base.css:12` (definition: `--shadow: 0 18px 36px rgba(31, 37, 36, 0.1);` on `:root`)
- **Notes**:  
  - The computed value is an explicit `rgba(...)` box shadow, but there is no literal `box-shadow: 0 18px 36px ...` rule on `.post` in the authored CSS.  
  - The actual numbers live inside the `--shadow` variable on `:root`, which is then reused for buttons and posts

### 4) `background`

- **Computed value**: `rgba(255, 255, 255, 0.88)` (background-color of card)
- **Winning rule (styles panel)**:  
  `.post { background: rgba(255, 255, 255, 0.88); }`
- **Generated CSS location**: `base.css:1`  
  (the compiled CSS shows this as `background: #ffffffe0;`)
- **Source map trace (original source)**:  
  `src/styles/gallery.css:7`
- **Notes**:  
  build pipeline rewrites the authored rgba into hex in the generated file.  

### 5) `color`

- **Computed value**: `rgb(31, 37, 36)`
- **Computed view**: on the post card, `color` is shown as inherited from `body`.
- **Winning rule (Styles panel)**:  
  `body { color: var(--ink); }`
- **Generated CSS location**: `base`.css:1`
- **Source map trace (original source)**:
  - `src/styles/base.css:24` (`body { color: var(--ink); }`)
  - `src/styles/base.css:8` (`--ink: #1f2524;` on `:root`)
- **Notes**:  
  - The `article.post` element doesn’t set `color` it inherits from `body`.  
  - dev tools shows the inherited rule in the Styles panel, and the source map lets you jump from the bundle back to `base.css`.

## ambiguous / breakdown cases

1. **Sourcemap loses file-level precision after bundling**  
   - When inspecting CSS rules in dev tools, both the **Styles panel** and **Computed panel** show `base.css:1` for **all** properties, regardless of which source file the rule actually came from.  
   - For example, `animation-name` and `animation-delay` are authored in `src/styles/animations.css:29`, `box-shadow` and `background` come from `src/styles/gallery.css:7` and `gallery.css:11`, yet dev tools attributes them all to `base.css:1` in both panels.  
   - while the actual source files (`animations.css`, `gallery.css`, `base.css`) are all visible in the **Sources panel**, sourcemap mapping is not precise enough to correctly attribute each rule to its original file when displayed in Styles/Computed. This makes it appear as if everything originated from `base.css`, requiring manual navigation to the Sources panel to find the true source files.

2. **CSS variables (`--shadow`, `--ink`, `--delay`) require multi-hop tracing**  
   - for `box-shadow`, `color`, and `animation-delay`, the authored CSS on the element only contains `var(...)` references ( `box-shadow: var(--shadow)`)
   - the computed values show the actual resolved numbers/colors, but to find where those values were originally defined, you must trace backwards: from the usage site → variable definition on `:root` in `base.css` or inline style in `App.jsx`.  
   - sourcemap shows `base.css:1` for everything in Styles/Computed panels, clicking on a rule like `box-shadow: var(--shadow)` takes you to `base.css` instead of the actual usage site (`gallery.css:11`). To find the variable definition (`base.css:12` for `--shadow: 0 18px 36px ...`), you must manually navigate through the Sources panel, requiring multiple hops between files to complete the trace

3. **Inheritance and shorthand properties obscure the exact source of computed values**  
   - computed `color` on `.post` is inherited from `body`, and all `animation-*` sub-properties (name, duration, delay) come from a single `animation` shorthand property.  
   - When clicking on `color` or `animation-delay` in the Computed tab, dev tools jumps to the rule where the browser *assembled* the property (`body` for `color`, `.post` for `animation`), but not to where the underlying values were actually set.  
   - for `color`, you must then trace from `body { color: var(--ink); }` `:root { --ink: #1f2524; }`. For `animation-delay`, you must trace from the `animation` shorthand the inline `--delay` variable in `App.jsx`.  
   - this creates indirect mapping: dev tools shows where the browser *combined* the property, but finding the exact source of each numeric or color value requires additional manual investigation through the cascade and variable resolution chain.

