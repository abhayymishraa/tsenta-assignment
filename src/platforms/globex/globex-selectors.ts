// All CSS selectors for Globex Corp form, isolated for maintainability

export const GLOBEX = {
  // Accordion sections
  sectionHeader: (section: string) =>
    `.application-section[data-section="${section}"] .section-header`,
  sectionBody: (section: string) =>
    `.application-section[data-section="${section}"] .section-body`,

  // Section 1: Contact Details
  firstName: "#g-fname",
  lastName: "#g-lname",
  email: "#g-email",
  phone: "#g-phone",
  city: "#g-city",
  linkedIn: "#g-linkedin",
  website: "#g-website",

  // Section 2: Qualifications
  resume: "#g-resume",
  experience: "#g-experience",
  degree: "#g-degree",
  school: "#g-school",
  schoolSpinner: "#g-school-spinner",
  schoolResults: "#g-school-results",
  schoolResultItem: "#g-school-results li:not(.typeahead-no-results)",
  skillChip: (skill: string) => `#g-skills .chip[data-skill="${skill}"]`,

  // Section 3: Additional Info
  workAuthToggle: "#g-work-auth-toggle",
  visaBlock: "#g-visa-block",
  visaToggle: "#g-visa-toggle",
  startDate: "#g-start-date",
  salary: "#g-salary",
  source: "#g-source",
  sourceOtherBlock: "#g-source-other-block",
  sourceOther: "#g-source-other",
  motivation: "#g-motivation",

  // Submit
  consent: "#g-consent",
  submitButton: "#globex-submit",

  // Confirmation
  confirmation: "#globex-confirmation",
  referenceNumber: "#globex-ref",
} as const;
