-- ═══════════════════════════════════════════════════════════════════════════
-- Adam RAG — migration Phase 2 (à exécuter UNE FOIS dans Supabase SQL Editor)
-- Corrige : contrainte source + fonction adam_search_knowledge (source, official)
-- ═══════════════════════════════════════════════════════════════════════════

-- 1) Autoriser les sources officielles et deprecated dans adam_knowledge_documents
ALTER TABLE public.adam_knowledge_documents
  DROP CONSTRAINT IF EXISTS adam_knowledge_documents_source_check;

ALTER TABLE public.adam_knowledge_documents
  ADD CONSTRAINT adam_knowledge_documents_source_check
  CHECK (source IN (
    'manual',
    'config_sync',
    'actu',
    'admin',
    'official_validated',
    'deprecated'
  ));

-- 2) Recréer la fonction RAG (DROP obligatoire si le type de retour change)
DROP FUNCTION IF EXISTS public.adam_search_knowledge(vector, integer, text);

CREATE OR REPLACE FUNCTION public.adam_search_knowledge(
  query_embedding vector(1536),
  match_count int DEFAULT 5,
  filter_category text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  content text,
  category text,
  title text,
  similarity float,
  source text,
  official boolean
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    c.id,
    c.document_id,
    c.content,
    d.category,
    d.title,
    1 - (c.embedding <=> query_embedding) AS similarity,
    d.source,
    COALESCE((d.metadata->>'official')::boolean, false) AS official
  FROM public.adam_knowledge_chunks c
  JOIN public.adam_knowledge_documents d ON d.id = c.document_id
  WHERE d.published = true
    AND c.embedding IS NOT NULL
    AND (filter_category IS NULL OR d.category = filter_category)
  ORDER BY c.embedding <=> query_embedding
  LIMIT match_count;
$$;
