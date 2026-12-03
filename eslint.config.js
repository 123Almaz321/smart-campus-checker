// Minimal ESLint flat config (no plugins, so it runs without extra packages).
module.exports = [
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'script',
      globals: { window: 'readonly', document: 'readonly', URLSearchParams: 'readonly', module: 'writable' },
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-properties': ['error',
        { property: 'innerHTML', message: 'Use textContent (XSS).' },
        { property: 'outerHTML', message: 'Use textContent (XSS).' },
        { object: 'document', property: 'write', message: 'No document.write (XSS).' }],
      'no-undef': 'error',
      'no-unused-vars': 'error',
      eqeqeq: 'error',
    },
  },
];
