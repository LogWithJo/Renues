import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import importX from 'eslint-plugin-import-x';
const layers = ['shared', 'entities', 'features', 'widgets', 'pages', 'app'];

const fsdRules = layers.slice(0, -1).map((layer, i) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: layers.slice(i + 1).map((l) => `@/${l}/**`),
      },
    ],
  },
}));
export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/node_modules/**', 'src/app/routeTree.gen.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    plugins: { 'react-hooks': reactHooks, 'import-x': importX },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'import-x/no-relative-parent-imports': 'error',
    },
  },
  ...fsdRules,
);
