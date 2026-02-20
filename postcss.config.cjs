const postcssNesting = require('postcss-nesting')
const postcssPresetEnv = require('postcss-preset-env')

module.exports = {
  map: { inline: false, annotation: true },
  plugins: [
    postcssNesting(),
    postcssPresetEnv({
      stage: 1,
      autoprefixer: { grid: true }
    })
  ]
}
