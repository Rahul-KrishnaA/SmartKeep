import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { verifyAuth } from '../_shared/auth.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  try {
    const auth = await verifyAuth(req);
    if (auth instanceof Response) return auth;

    const { content, tone } = await req.json();
    const toneInstructions: Record<string, string> = {
      formal: 'Rewrite in a formal, professional tone.',
      casual: 'Rewrite in a casual, friendly tone.',
      shorter: 'Make this significantly shorter while keeping all key points.',
      bullets: 'Convert this into a clean bullet-point list.',
    };

    const instruction = toneInstructions[tone] ?? 'Rewrite this note.';
    const rewritten = await callGroq([
      { role: 'system', content: instruction + ' Return only the rewritten text, no preamble.' },
      { role: 'user', content },
    ]);

    return new Response(JSON.stringify({ rewritten }), {
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }
});
