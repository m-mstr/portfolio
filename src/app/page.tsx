import { Opening } from "@/components/Opening";
import { SECTIONS } from "@/content/site";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <Opening />

      {SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-heading`}
          className="border-t border-line py-16"
        >
          <h2
            id={`${section.id}-heading`}
            className="text-2xl font-semibold tracking-tight text-ink"
          >
            {section.label}
          </h2>
          <p className="mt-3 text-muted">In progress.</p>
        </section>
      ))}
    </div>
  );
}
