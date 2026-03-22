import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content } = await req.json();
  const summary = await callGroq([
    { role: 'system', content: 'Summarize the given note into 3-5 bullet points. Use "• " for each bullet. Be concise.' },
    { role: 'user', content },
  ]);

  return new Response(JSON.stringify({ summary }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
