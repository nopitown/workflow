import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import turboPlugin from 'eslint-plugin-turbo';
import tseslint from 'typescript-eslint';

/** Blocks `../../x` style imports: use the app's `@/` alias or a workspace package (`@repo/ui`). */
export const noDeepRelativeImports = {
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['../../*'],
            message: 'Use the @/ alias or a workspace package instead of deep relative imports.',
          },
        ],
      },
    ],
  },
};

/** @type {import("eslint").Linter.Config[]} */
export const config = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    plugins: { turbo: turboPlugin },
    rules: { 'turbo/no-undeclared-env-vars': 'warn' },
  },
  noDeepRelativeImports,
  { ignores: ['dist/**', 'coverage/**', 'storybook-static/**', '.output/**', '.next/**'] },
];
