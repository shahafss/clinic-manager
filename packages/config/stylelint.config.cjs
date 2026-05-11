/**
 * Stylelint config for apps/web and packages/ui.
 * Pushes all design constants through tokens.css (§5.3):
 *   - Raw hex colors forbidden outside tokens.css / globals.css.
 *   - Raw px values forbidden outside tokens.css / globals.css (use var(--space-*)).
 */
/** @type {import('stylelint').Config} */
module.exports = {
  extends: ['stylelint-config-standard'],
  rules: {
    'selector-class-pattern': '^[a-z][a-zA-Z0-9-]*$',
    'custom-property-pattern': '^[a-z][a-z0-9-]*$',
    'declaration-block-no-redundant-longhand-properties': null,
    'no-descending-specificity': null,
  },
  overrides: [
    {
      files: ['**/*.module.css'],
      rules: {
        // Force tokens — no raw hex / px in component modules.
        'color-no-hex': [true, { message: 'Use a token (var(--color-...)) instead of a raw hex.' }],
        'declaration-property-value-disallowed-list': {
          '/^(margin|padding|gap|width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|font-size|line-height|border-radius)/':
            [
              '/^-?[0-9]+(\\.[0-9]+)?(px|rem|em)$/',
            ],
        },
      },
    },
  ],
};
