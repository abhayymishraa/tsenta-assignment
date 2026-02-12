import type { UserProfile } from "@/types";

// Centralized value mappings from UserProfile to platform-specific form values.
// Each platform may use different option values for the same conceptual data.

type EducationMap = Record<UserProfile["education"], string>;
type ExperienceMap = Record<UserProfile["experienceLevel"], string>;
type SkillMap = Record<string, string>;

interface PlatformMappings {
  education: EducationMap;
  experience: ExperienceMap;
  skills: SkillMap;
  referral: Record<string, string>;
}

// Acme uses the same values as the profile for most fields
export const ACME_MAPPINGS: PlatformMappings = {
  education: {
    "high-school": "high-school",
    associates: "associates",
    bachelors: "bachelors",
    masters: "masters",
    phd: "phd",
  },

  experience: {
    "0-1": "0-1",
    "1-3": "1-3",
    "3-5": "3-5",
    "5-10": "5-10",
    "10+": "10+",
  },

  skills: {
    javascript: "javascript",
    typescript: "typescript",
    python: "python",
    react: "react",
    nodejs: "nodejs",
    sql: "sql",
    git: "git",
    docker: "docker",
  },

  referral: {
    linkedin: "linkedin",
    "company-website": "company-website",
    "job-board": "job-board",
    referral: "referral",
    university: "university",
    other: "other",
  },
};

// Globex uses abbreviated values for dropdowns and chip data attributes
export const GLOBEX_MAPPINGS: PlatformMappings = {
  education: {
    "high-school": "hs",
    associates: "assoc",
    bachelors: "bs",
    masters: "ms",
    phd: "phd",
  },

  experience: {
    "0-1": "intern",
    "1-3": "junior",
    "3-5": "mid",
    "5-10": "senior",
    "10+": "staff",
  },

  skills: {
    javascript: "js",
    typescript: "ts",
    python: "py",
    react: "react",
    nodejs: "node",
    sql: "sql",
    git: "git",
    docker: "docker",
    aws: "aws",
    graphql: "graphql",
  },

  referral: {
    linkedin: "linkedin",
    "company-website": "website",
    "job-board": "board",
    referral: "referral",
    university: "university",
    other: "other",
  },
};
