import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) throw new Error('Missing Supabase environment variables');

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      });
    }

    const { query } = await req.json();

    // Expand query into semantic keywords
    const expanded = await callGroq([
      {
        role: 'system',
        content: 'Generate 5 alternative phrasings and related keywords for this search query. Return ONLY a JSON array of strings.',
      },
      { role: 'user', content: query },
    ]);

    let keywords: string[] = [query];
    try { keywords = [query, ...JSON.parse(expanded)]; } catch {}

    const searchPattern = keywords.slice(0, 3).join(' | ');
    const { data: notes } = await supabase
      .from('notes')
      .select('id, title, content')
      .eq('user_id', user.id)
      .eq('is_trashed', false)
      .textSearch('content', searchPattern, { type: 'websearch' });

    const rankedIds = (notes ?? []).map((n: any) => n.id);

    return new Response(JSON.stringify({ rankedIds }), {
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });
  }
});
