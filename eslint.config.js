import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/purity': 'off',
    },
  },
  // Cô lập tầng Mock: Chặn mọi file ngoài src/mocks/ và src/services/adapters/index.js import từ src/mocks/
  {
    files: ['src/**/*.{js,jsx}'],
    ignores: ['src/mocks/**', 'src/services/adapters/index.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/mocks/**', '**/mocks', '../*mocks*'],
              message:
                'Không được import trực tiếp từ src/mocks/. Chỉ src/services/adapters/index.js được import mockAdapter.',
            },
          ],
        },
      ],
    },
  },
])
