import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { verifyAuth } from '../_shared/auth.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  try {
    const auth = await verifyAuth(req);
    if (auth instanceof Response) return auth;

    const { content } = await req.json();
    const today = new Date().toISOString().split('T')[0];

    const result = await callGroq([
      {
        role: 'system',
        content: `Today is ${today}. Extract any reminders or time-sensitive tasks from the text. Return ONLY a JSON array of objects with "text" (string) and "due_at" (ISO 8601 datetime string). Empty array if none found.`,
      },
      { role: 'user', content },
    ]);

    let reminders: Array<{ text: string; due_at: string }> = [];
    try { reminders = JSON.parse(result); } catch { reminders = []; }

    return new Response(JSON.stringify({ reminders }), {
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }
});
