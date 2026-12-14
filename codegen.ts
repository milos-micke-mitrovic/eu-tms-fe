import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  // The backend repo checked out next to this one, unless BE_SCHEMA_PATH says
  // where it is (e.g. when the folders are named differently).
  schema:
    process.env.BE_SCHEMA_PATH ??
    '../eu-tms-be/src/main/resources/graphql/schema.graphqls',
  documents: ['src/features/**/api/*.ts', '!src/test/**', '!src/**/*.test.*'],
  ignoreNoDocuments: true,
  generates: {
    'src/generated/graphql.ts': {
      plugins: ['typescript', 'typescript-operations'],
      config: {
        scalars: {
          Date: 'string',
          DateTime: 'string',
          BigDecimal: 'number',
          ID: 'string',
        },
        skipTypename: true,
        enumsAsTypes: true,
        avoidOptionals: false,
        maybeValue: 'T | null',
        // Skip validation for queries referencing future schema (dashboard)
        strictScalars: false,
      },
    },
  },
}

export default config
