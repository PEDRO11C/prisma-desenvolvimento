import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
const publicFiles = [
  'index.html',
  'painel.html',
  'admin.html',
  'index (1).html',
  'privacidade.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'assets/site.js',
  'assets/painel.js',
  'assets/admin.js',
  'assets/favicon-48.png',
  'assets/apple-touch-icon.png',
  'assets/prisma-social.png',
];

await rm(output, { recursive: true, force: true });
await mkdir(new URL('assets/', output), { recursive: true });
await Promise.all(publicFiles.map(file => copyFile(new URL(file, root), new URL(file, output))));

await copyFile(new URL('assets/favicon-48.png', root), new URL('favicon.png', output));

if (!process.argv.includes('--vercel')) {
  const { headers } = JSON.parse(await readFile(new URL('vercel.json', root), 'utf8'));
  const common = headers.find(rule => rule.source === '/(.*)').headers;
  const lines = [
    '/*',
    ...common.map(({ key, value }) => `  ${key}: ${value}`),
    '/painel',
    '  X-Robots-Tag: noindex, nofollow',
    '/admin',
    '  X-Robots-Tag: noindex, nofollow',
  ];
  await writeFile(new URL('_headers', output), lines.join('\n') + '\n');
}
