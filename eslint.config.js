import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist/**', 'test-results/**', 'playwright-report/**', 'coverage/**']),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/{statistics,core}/**/*.{ts,tsx}', 'src/museum/{generator,layout,physics,architecture,rooms}/**/*.{ts,tsx}', 'src/museum/exhibits/definitions/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        { group: ['react', 'react/**', 'react-dom', 'react-dom/**', 'three', 'three/**', '@react-three/*', '@react-three/**', '@types/react*', '@types/three', '@types/web', 'jsdom', 'happy-dom', '@testing-library/dom', '**/rendering/**', '**/controls/**', '**/app/**'], message: 'Rdzeń działa bez renderera i DOM.' }
      ] }],
      'no-restricted-globals': ['error', 'window', 'document', 'navigator', 'localStorage', 'performance', 'fetch'],
    },
  },
])
