import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'

export default [
  { ignores: ['legacy/**', 'kit/**', 'dist/**', '.next/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**'] },
  ...next,
  ...ts,
]
