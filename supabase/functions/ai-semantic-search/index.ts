import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { query, userId } = await req.json();

  // Step 1: Use Groq to expand query into semantic keywords
  const expanded = await callGroq([
    {
      role: 'system',
      content: 'Generate 5 alternative phrasings and related keywords for this search query. Return ONLY a JSON array of strings.',
    },
    { role: 'user', content: query },
  ]);

  let keywords: string[] = [query];
  try { keywords = [query, ...JSON.parse(expanded)]; } catch {}

  // Step 2: Full-text search Supabase with expanded terms
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  const searchPattern = keywords.slice(0, 3).join(' | ');
  const { data: notes } = await supabase
    .from('notes')
    .select('id, title, content')
    .eq('user_id', userId)
    .eq('is_trashed', false)
    .textSearch('content', searchPattern, { type: 'websearch' });

  const rankedIds = (notes ?? []).map((n: any) => n.id);

  return new Response(JSON.stringify({ rankedIds }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
