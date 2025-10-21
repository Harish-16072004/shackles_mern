/**
 * ESLint Configuration for Accessibility
 * 
 * This configuration enables accessibility linting rules for React components
 * using eslint-plugin-jsx-a11y
 * 
 * File: .eslintrc.cjs
 */

module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended'  // ← Added accessibility rules
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh', 'jsx-a11y'],  // ← Added jsx-a11y plugin
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
    'react/prop-types': 'off',
    
    // Accessibility Rules (jsx-a11y)
    'jsx-a11y/alt-text': 'error',                    // Images must have alt text
    'jsx-a11y/anchor-has-content': 'error',          // Links must have content
    'jsx-a11y/anchor-is-valid': 'error',             // Links must be valid
    'jsx-a11y/aria-props': 'error',                  // ARIA props must be valid
    'jsx-a11y/aria-proptypes': 'error',              // ARIA prop types must be valid
    'jsx-a11y/aria-role': 'error',                   // ARIA roles must be valid
    'jsx-a11y/aria-unsupported-elements': 'error',   // ARIA not allowed on certain elements
    'jsx-a11y/click-events-have-key-events': 'warn', // Click handlers need keyboard events
    'jsx-a11y/heading-has-content': 'error',         // Headings must have content
    'jsx-a11y/html-has-lang': 'error',               // HTML must have lang attribute
    'jsx-a11y/img-redundant-alt': 'warn',            // Image alt text should not contain "image"
    'jsx-a11y/interactive-supports-focus': 'warn',   // Interactive elements must be focusable
    'jsx-a11y/label-has-associated-control': 'error', // Labels must be associated with controls
    'jsx-a11y/mouse-events-have-key-events': 'warn', // Mouse events need keyboard equivalents
    'jsx-a11y/no-access-key': 'warn',                // Avoid accesskey attribute
    'jsx-a11y/no-autofocus': 'warn',                 // Avoid autofocus
    'jsx-a11y/no-distracting-elements': 'error',     // No <marquee> or <blink>
    'jsx-a11y/no-interactive-element-to-noninteractive-role': 'error',
    'jsx-a11y/no-noninteractive-element-interactions': 'warn',
    'jsx-a11y/no-noninteractive-element-to-interactive-role': 'error',
    'jsx-a11y/no-noninteractive-tabindex': 'warn',
    'jsx-a11y/no-redundant-roles': 'warn',
    'jsx-a11y/no-static-element-interactions': 'warn',
    'jsx-a11y/role-has-required-aria-props': 'error',
    'jsx-a11y/role-supports-aria-props': 'error',
    'jsx-a11y/scope': 'error',
    'jsx-a11y/tabindex-no-positive': 'warn'
  }
}
