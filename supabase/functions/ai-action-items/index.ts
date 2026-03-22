import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content } = await req.json();
  const result = await callGroq([
    { role: 'system', content: 'Extract action items from the note. Return ONLY a JSON array of strings. Empty array if none found.' },
    { role: 'user', content },
  ]);

  let items: string[] = [];
  try { items = JSON.parse(result); } catch { items = []; }

  return new Response(JSON.stringify({ items }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
