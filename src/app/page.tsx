import { SECTIONS, SITE } from "@/content/site";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      {/* Simple intro for now; the animated opening replaces it later. */}
      <section className="py-24">
        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-6xl">
          {SITE.name}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted sm:text-xl">
          {SITE.tagline}
        </p>
      </section>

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
