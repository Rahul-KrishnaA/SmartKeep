import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { transcript } = await req.json();
  const cleaned = await callGroq([
    { role: 'system', content: 'Clean up this voice transcription: remove filler words (um, uh, like, you know), fix punctuation, and fix obvious speech recognition errors. Return only the cleaned text.' },
    { role: 'user', content: transcript },
  ]);

  return new Response(JSON.stringify({ cleaned }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
