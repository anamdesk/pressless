import type { APIRoute } from 'astro';
import settings from '../data/settings.json';

export const GET: APIRoute = async () => {
  const body = (settings.adsTxtContent || '').trim();
  return new Response(body ? body + '\n' : '# No ads.txt entries configured yet.\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
