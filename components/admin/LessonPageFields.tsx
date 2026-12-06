import { Field, StatusSelect, inputClass } from "./fields";

export type LessonPageValues = {
  title: string;
  teaching_text: string;
  practical_example: string | null;
  activity: string | null;
  key_point: string | null;
  formula: string | null;
  printed_page_ref: string | null;
  content_status: string;
};

const area = `${inputClass} min-h-24`;

/** The inputs of a lesson page, shared by the add and edit forms. */
export function LessonPageFields({ page }: { page?: LessonPageValues }) {
  return (
    <>
      <Field label="Page title" className="basis-full">
        <input name="title" required maxLength={160} defaultValue={page?.title} className={inputClass} />
      </Field>
      <Field label="Teaching text" className="basis-full">
        <textarea name="teachingText" required maxLength={8000} rows={6} defaultValue={page?.teaching_text} className={area} />
      </Field>
      <Field label="Practical example (optional)" className="basis-full">
        <textarea name="practicalExample" maxLength={4000} defaultValue={page?.practical_example ?? ""} className={area} />
      </Field>
      <Field label="Try this activity (optional)" className="basis-full">
        <textarea name="activity" maxLength={4000} defaultValue={page?.activity ?? ""} className={area} />
      </Field>
      <Field label="Key point (optional)" className="basis-full">
        <input name="keyPoint" maxLength={1000} defaultValue={page?.key_point ?? ""} className={inputClass} />
      </Field>
      <Field label="Formula (optional)" className="min-w-56 flex-1">
        <input name="formula" maxLength={400} defaultValue={page?.formula ?? ""} className={inputClass} />
      </Field>
      <Field label="Textbook page (optional)">
        <input name="printedPageRef" maxLength={40} defaultValue={page?.printed_page_ref ?? ""} className={`${inputClass} w-32`} />
      </Field>
      <Field label="Visibility">
        <StatusSelect defaultValue={page?.content_status ?? "draft"} />
      </Field>
    </>
  );
}
