import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { verifyAuth } from '../_shared/auth.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  try {
    const auth = await verifyAuth(req);
    if (auth instanceof Response) return auth;

    const { content } = await req.json();
    const summary = await callGroq([
      { role: 'system', content: 'Summarize the given note into 3-5 bullet points. Use "• " for each bullet. Be concise.' },
      { role: 'user', content },
    ]);

    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }
});
