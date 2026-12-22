// The headache-weather case study. Describe only what's merged to that repo's main.

export interface DiagramStage {
  readonly name: string;
  readonly items: readonly string[];
}

export interface Decision {
  readonly title: string;
  readonly choice: string;
  readonly why: string;
}

export interface CaseStudyContent {
  /** One string per paragraph. */
  readonly why: readonly string[];
  readonly stages: readonly DiagramStage[];
  readonly decisions: readonly Decision[];
  readonly testing: readonly string[];
  readonly next: readonly string[];
}

export const CASE_STUDY: CaseStudyContent = {
  why: [
    "I've dealt with headaches my whole life. When I was younger, there were times they kept me home from school once or twice a week. Going into my teen years and early adulthood, they came less often, and a few years ago I asked myself why. I was grateful, but curious. It didn't take long to figure out a few triggers, and one of the biggest was weather. Any time there was a major change in the weather over a few days, I would have a headache, especially in late fall and early winter, when cold fronts mean pressure drops dramatically.",
    "I looked for an app that would track the extra weather details for me, and even considered building my own. But that didn't answer my main question: what specific weather patterns show up when I have headaches? Is it just pressure, or a mix of weather and air quality? Working in data at Xactus, I knew what I needed to do, and that's why this project exists.",
  ],
  stages: [
    {
      name: "Sources",
      items: ["Open-Meteo API", "headaches.csv", "locations.csv"],
    },
    {
      name: "Python ingestion",
      items: ["Validate", "Load in a transaction"],
    },
    {
      name: "DuckDB raw",
      items: ["raw.weather_hourly", "raw.headaches", "raw.locations"],
    },
    {
      name: "dbt staging",
      items: ["stg_weather_hourly", "stg_headaches", "stg_locations"],
    },
    {
      name: "Intermediate",
      items: [
        "int_weather_hourly_pivoted",
        "int_weather_hourly_pressure_changes",
      ],
    },
    {
      name: "Marts",
      items: [
        "fct_headaches",
        "fct_weather_hourly",
        "dim_location",
        "dim_date",
        "dim_variable",
      ],
    },
  ],
  decisions: [
    {
      title: "A long raw weather table",
      choice:
        "Raw weather is stored as one row per location, hour and variable, and pivoted later in dbt.",
      why: "Adding a weather variable doesn't change the schema.",
    },
    {
      title: "Incremental loads that look back 7 days",
      choice:
        "Each run appends new hours and pulls the last 7 days again. Staging keeps only the newest load of each hour.",
      why: "The API revises recent values, and keeping the newest load removes the duplicates the re-pull creates.",
    },
    {
      title: "A full refresh for the headache log",
      choice:
        "Every run replaces the headache table with the file's contents, inside a transaction.",
      why: "The file is the source of truth, so edits and deletions must be picked up. A failed load leaves the old table intact.",
    },
    {
      title: "No timestamps without a UTC offset",
      choice: "A timestamp without an offset fails validation.",
      why: "Guessing the time zone could pair a headache with the wrong hours of weather.",
    },
    {
      title: "Matching on the local date",
      choice:
        "Both fact tables carry the date in the location's own time zone.",
      why: "An 11 PM headache pairs with that day's weather, not the next UTC day.",
    },
    {
      title: "A planted trigger in the sample data",
      choice:
        "The synthetic data has a known effect: a 35% chance of a headache on days with a pressure drop of at least 8 hPa, 5% otherwise.",
      why: "The analysis can be tested against a known answer before it's trusted on real data. The observed 30% and 5% show that even a real effect comes with noise.",
    },
    {
      title: "Private data stays local",
      choice:
        "A DATASET=private setting, with gitignored data folders and database files.",
      why: "Real health data never reaches the repo.",
    },
  ],
  testing: [
    "pytest covers the validation and the loads.",
    "dbt tests check the grain of every model (no duplicate keys), required columns, value ranges such as severity 1 to 10, and that every location, variable and date a fact points to exists in its dimension.",
    "The planted trigger tests the method itself: the analysis has to find an effect that's known to be there.",
  ],
  next: [
    "CI: tests, linting and dbt builds on every pull request.",
    "Analysis: do weather conditions predict headaches?",
    "A dashboard.",
    "Orchestration.",
    "An app for logging headaches, with forecast alerts.",
  ],
};
