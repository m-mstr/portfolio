export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

export interface Project {
  readonly title: string;
  /** Takes a full row with a larger title and highlighted tools. */
  readonly featured?: boolean;
  readonly summary: string;
  readonly details: readonly string[];
  readonly stack: readonly string[];
  readonly links: readonly ProjectLink[];
  /** What's coming: shown as a "Next" line. */
  readonly next?: string;
}

/** Also the subject of the case study at /projects/headache-weather. */
export const HEADACHE_WEATHER: Project = {
  title: "Headache & Weather Trigger Tracker",
  featured: true,
  summary:
    "A data pipeline that pairs headache logs with hourly weather to test whether pressure, humidity or temperature changes act as triggers.",
  details: [
    "Python ELT from the Open-Meteo API into DuckDB, with a backfill of two years and incremental loads that pull the last 7 days again to catch revised values.",
    "Validates the headache log before loading (UTC offsets, value ranges, duplicates, location references). Loads run in a transaction, so a bad file never reaches the database. Covered by pytest.",
    "dbt models in three layers (staging, intermediate, marts) form a small star schema. They remove duplicate hours from repeated pulls (newest load wins) and compute pressure changes over 3, 12 and 24 hours.",
    "Each headache is matched with weather by the local date in the location's time zone, not UTC.",
    "dbt tests check the grain of every model, required columns, value ranges and that every fact row points to a real dimension row.",
    "Synthetic sample data with a planted trigger (35% vs 5% on days with a pressure drop of at least 8 hPa) lets the analysis be checked against a known answer. In the sample, the actual rates came out at 30% and 5%. Real health data stays local and is never committed.",
  ],
  stack: ["Python", "uv", "pandas", "DuckDB", "dbt", "pytest"],
  links: [
    { label: "Case study", href: "/projects/headache-weather" },
    { label: "Source", href: "https://github.com/m-mstr/headache-weather" },
  ],
  next: "Adding CI and scheduled runs, then learning statistics for the analysis phase.",
};

export const PROJECTS: readonly Project[] = [
  HEADACHE_WEATHER,
  {
    title: "Automated KPI reporting system",
    featured: true,
    summary:
      "The reporting system behind daily operations for a 400+ person organization, which I designed and built on my own.",
    details: [
      "Source data lands in Snowflake (ingestion owned by data engineering). All business logic lives in SQL views I write and maintain.",
      "A star schema model in Power BI with row-level security feeds 6+ daily dashboards.",
      "Fast changing dimensions (team rosters and goals) stay in Excel on purpose, because the people who own them work in Excel. They're joined in Power BI.",
      "Numbers are validated against source data with test queries before release.",
    ],
    stack: ["SQL", "Snowflake", "Power BI", "DAX", "Power Query", "Excel"],
    links: [],
  },
  {
    title: "This website",
    summary: "My personal site, built the way I'd build software on a team.",
    details: [
      "Next.js App Router, React and strict TypeScript, styled with Tailwind.",
      "Unit and component tests with Vitest and React Testing Library. Browser and accessibility tests with Playwright and axe.",
      "Every pull request runs lint, type checks, tests, a build and a Lighthouse audit before it can merge.",
      "pnpm with a supply chain policy for dependencies.",
      "Respects reduced motion settings, with a static version of the opening and a switch to pause motion.",
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Vitest",
      "Playwright",
      "GitHub Actions",
    ],
    links: [{ label: "Source", href: "https://github.com/m-mstr/portfolio" }],
  },
];
