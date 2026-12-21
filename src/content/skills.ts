// PLACEHOLDER: real list comes later.

export interface SkillGroup {
  readonly name: string;
  readonly skills: readonly string[];
}

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    name: "Placeholder group one",
    skills: [
      "Skill one",
      "Skill two",
      "A longer skill name",
      "Skill four",
      "Skill five",
      "Skill six",
    ],
  },
  {
    name: "Placeholder group two",
    skills: ["Skill one", "Skill two", "Skill three"],
  },
  {
    name: "Placeholder group three",
    skills: [
      "Skill one",
      "Skill two",
      "Skill three",
      "Skill four",
      "Skill five",
    ],
  },
  {
    name: "Placeholder group four",
    skills: ["Skill one", "Skill two"],
  },
];
