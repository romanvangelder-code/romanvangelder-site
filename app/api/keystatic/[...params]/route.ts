import { makeRouteHandler } from '@keystatic/next/route-handler';
import config from '../../../../keystatic.config';

// Op Vercel heeft het beheerscherm een GitHub App nodig (zie README, "Beheerscherm").
// Zolang die sleutels er niet zijn, blijft de rest van de site gewoon werken.
const configured =
  config.storage.kind === 'local' ||
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET);

const notConfigured = () =>
  new Response('Het beheerscherm is nog niet gekoppeld aan GitHub. Zie README.md, "Beheerscherm".', { status: 503 });

const handler = configured ? makeRouteHandler({ config }) : { GET: notConfigured, POST: notConfigured };

export const { GET, POST } = handler;
