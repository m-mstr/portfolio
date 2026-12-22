export interface SkillGroup {
  readonly name: string;
  readonly skills: readonly string[];
}

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    name: "Data & analytics engineering",
    skills: [
      "SQL (CTEs, window functions)",
      "Snowflake",
      "PostgreSQL",
      "DuckDB",
      "dbt",
      "Dimensional modeling (star schema)",
      "ELT pipelines",
      "Data validation and testing",
      "Row-level security",
    ],
  },
  {
    name: "BI & reporting",
    skills: [
      "Power BI",
      "DAX",
      "Power Query (M)",
      "Excel (pivot tables, XLOOKUP, data cleanup and modeling)",
      "KPI and dashboard design",
    ],
  },
  {
    name: "Programming",
    skills: [
      "Python",
      "pandas",
      "pytest",
      "TypeScript",
      "JavaScript",
      "React",
      "HTML/CSS",
    ],
  },
  {
    name: "Engineering practice",
    skills: [
      "Git and GitHub",
      "Pull requests and code review",
      "GitHub Actions CI",
      "Next.js",
      "Tailwind CSS",
      "Vitest",
      "Playwright",
      "Linux command line",
    ],
  },
];
