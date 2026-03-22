import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { verifyAuth } from '../_shared/auth.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  try {
    const auth = await verifyAuth(req);
    if (auth instanceof Response) return auth;

    const { content } = await req.json();
    const result = await callGroq([
      { role: 'system', content: 'You are a note labeling assistant. Return ONLY a JSON array of 1-4 short label strings (no explanation).' },
      { role: 'user', content: `Suggest labels for this note:\n\n${content}` },
    ]);

    let labels: string[] = [];
    try { labels = JSON.parse(result); } catch { labels = []; }

    return new Response(JSON.stringify({ labels }), {
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }
});
