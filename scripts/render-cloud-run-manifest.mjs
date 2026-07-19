import { readFileSync } from 'node:fs';

const required = [
  'PROJECT_ID',
  'REGION',
  'SERVICE_NAME',
  'REPOSITORY',
  'IMAGE_NAME',
  'IMAGE_TAG',
  'RUNTIME_SERVICE_ACCOUNT',
  'OPENAI_SECRET_NAME',
  'OPENAI_SECRET_VERSION',
];

const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length) {
  console.error(`Missing deployment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const template = readFileSync(new URL('../deploy/cloud-run-service.template.yaml', import.meta.url), 'utf8');
const rendered = template.replace(/\$\{([A-Z0-9_]+)\}/g, (token, name) => process.env[name] ?? token);
const unresolved = [...rendered.matchAll(/\$\{([A-Z0-9_]+)\}/g)].map((match) => match[1]);
if (unresolved.length) {
  console.error(`Unresolved deployment variables: ${[...new Set(unresolved)].join(', ')}`);
  process.exit(1);
}

process.stdout.write(rendered);
