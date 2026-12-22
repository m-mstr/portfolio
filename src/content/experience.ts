// Dates are "YYYY-MM"; end null = current role.

export interface Role {
  readonly title: string;
  readonly start: string;
  readonly end: string | null;
  readonly points: readonly string[];
}

export interface Job {
  readonly organization: string;
  readonly note?: string;
  /** Newest first. */
  readonly roles: readonly Role[];
}

export const EXPERIENCE: readonly Job[] = [
  {
    organization: "Xactus",
    note: "Mortgage credit reporting · Promoted after 6 months",
    roles: [
      {
        title: "Data Insights and Reporting Specialist",
        start: "2025-12",
        end: null,
        points: [
          "Sole builder of the automated KPI reporting system for a 400+ employee operations organization. Cut manual reporting from 4–6 hours a day to near zero, saving 1,000+ hours a year.",
          "Taught myself every tool it uses (SQL modeling, Snowflake, Power Query, DAX, Power BI), then designed, built and maintain all of it on my own.",
          "Replaced 20+ daily reports cleaned by hand in Excel, first with Power Query, then by leading the move to a Snowflake data warehouse.",
          "Data engineering loads the source data. I own every layer above it: SQL views (CTEs, window functions) holding the business logic, a star schema model with row-level security, and 6+ daily Power BI dashboards.",
          "Validate every number against source data with test queries before it reaches leadership.",
          "Traced inaccurate phone metrics to how calls were attributed at the source and rebuilt them at the call segment level, with call outcome classifications built from raw data.",
          "Built an hourly call demand analysis by queue that leadership uses for capacity planning and scheduling.",
          "Found that ticket and file data missed work that changed hands between agents. Partnering with leadership and data engineering to bring in event level data.",
          "Leading the effort to standardize metric definitions across departments into a single KPI model.",
        ],
      },
      {
        title: "Customer Service Representative/Processor",
        start: "2025-06",
        end: "2025-12",
        points: [
          "Learned the operation from the inside before moving into analytics.",
        ],
      },
    ],
  },
  {
    organization: "Trike",
    note: "Volunteer",
    roles: [
      {
        title: "Full Stack Software Engineer",
        start: "2026-05",
        end: null,
        points: [
          "Build migration and import tooling in TypeScript and PostgreSQL that moves legacy data across platforms.",
          "Implement row-level security with PostgreSQL policies to enforce least privilege access to sensitive data.",
          "Ship features and bug fixes across the React frontend and backend, tracked in GitHub Issues and delivered through pull requests and code review.",
        ],
      },
    ],
  },
  {
    organization: "Self-employed",
    roles: [
      {
        title: "Freelance Web Developer",
        start: "2022-04",
        end: "2025-06",
        points: [
          "Built and maintained websites for small business clients with HTML, CSS and JavaScript.",
          "Managed client requirements and deadlines.",
        ],
      },
    ],
  },
];
