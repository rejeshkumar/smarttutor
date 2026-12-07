-- Lesson visuals: each lesson page can carry an icon, a simple diagram and a built-in
-- animation, stored as data (never SVG or HTML) and rendered by the app in its own style.
-- Shape (validated by the app, lib/lesson/visual.ts):
--   {"icon": "🔬", "animation": "distillation" | null,
--    "diagram": {"kind": "steps|cycle|compare|facts|labels", "title": "...",
--                "columns": ["A", "B"] | null, "items": [{"emoji", "label", "detail"}]} | null}
-- Learners read it through the existing lesson_pages policies (published pages only).

alter table public.lesson_pages
  add column visual jsonb
  constraint lesson_pages_visual_is_object check (visual is null or jsonb_typeof(visual) = 'object');

-- import_chapter_draft now also saves each page's "visual" (still everything as a draft).
create or replace function public.import_chapter_draft(p_chapter_id uuid, p_draft jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_section jsonb;
  v_page jsonb;
  v_question jsonb;
  v_section_id uuid;
  v_next_section int;
  v_next_page int;
  v_next_question int;
  v_sections_created int := 0;
  v_pages_created int := 0;
  v_questions_created int := 0;
begin
  if not public.has_role(array['curriculum_approver','admin']::public.app_role[]) then
    raise exception 'only admins can import a chapter draft' using errcode = '42501';
  end if;
  if not exists (select 1 from public.chapters where id = p_chapter_id) then
    raise exception 'chapter not found' using errcode = 'P0002';
  end if;

  select coalesce(max(sequence), 0) into v_next_section
  from public.sections where chapter_id = p_chapter_id;

  for v_section in select * from jsonb_array_elements(coalesce(p_draft->'sections', '[]'::jsonb))
  loop
    select id into v_section_id from public.sections
    where chapter_id = p_chapter_id and section_code = v_section->>'code';

    if v_section_id is null then
      v_next_section := v_next_section + 1;
      insert into public.sections (chapter_id, section_code, title, sequence,
                                   source_page_start, source_page_end)
      values (p_chapter_id, v_section->>'code', v_section->>'title', v_next_section,
              nullif(v_section->>'page_start', '')::int, nullif(v_section->>'page_end', '')::int)
      returning id into v_section_id;
      v_sections_created := v_sections_created + 1;
    end if;

    select coalesce(max(sequence), 0) into v_next_page
    from public.lesson_pages where section_id = v_section_id;

    for v_page in select * from jsonb_array_elements(coalesce(v_section->'pages', '[]'::jsonb))
    loop
      v_next_page := v_next_page + 1;
      insert into public.lesson_pages (section_id, sequence, title, teaching_text, practical_example,
                                       activity, key_point, formula, printed_page_ref,
                                       visual, content_status, source)
      values (v_section_id, v_next_page, v_page->>'title', v_page->>'teaching_text',
              v_page->>'practical_example', v_page->>'activity', v_page->>'key_point',
              v_page->>'formula', v_page->>'printed_page_ref',
              case when jsonb_typeof(v_page->'visual') = 'object' then v_page->'visual' end,
              'draft', 'ai_draft');
      v_pages_created := v_pages_created + 1;
    end loop;
  end loop;

  select coalesce(max(sequence), 0) into v_next_question
  from public.quiz_questions where chapter_id = p_chapter_id;

  for v_question in select * from jsonb_array_elements(coalesce(p_draft->'questions', '[]'::jsonb))
  loop
    v_next_question := v_next_question + 1;
    insert into public.quiz_questions (chapter_id, section_id, sequence, prompt, options,
                                       correct_option, explanation, difficulty,
                                       content_status, source)
    values (p_chapter_id,
            (select id from public.sections
             where chapter_id = p_chapter_id and section_code = v_question->>'section_code'),
            v_next_question, v_question->>'prompt', v_question->'options',
            (v_question->>'correct_option')::int, v_question->>'explanation',
            v_question->>'difficulty', 'draft', 'ai_draft');
    v_questions_created := v_questions_created + 1;
  end loop;

  return jsonb_build_object('sections', v_sections_created, 'pages', v_pages_created,
                            'questions', v_questions_created);
end;
$$;

