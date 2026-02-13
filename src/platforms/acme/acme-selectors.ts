// All CSS selectors for Acme Corp form, isolated for maintainability

export const ACME = {
  // Step 1: Personal Info
  firstName: "#first-name",
  lastName: "#last-name",
  email: "#email",
  phone: "#phone",
  location: "#location",
  linkedIn: "#linkedin",
  portfolio: "#portfolio",

  // Step 2: Experience & Education
  resume: "#resume",
  experienceLevel: "#experience-level",
  education: "#education",
  school: "#school",
  schoolDropdown: "#school-dropdown",
  schoolDropdownItem: "#school-dropdown li",
  skillCheckbox: (value: string) => `input[name="skills"][value="${value}"]`,

  // Step 3: Additional Questions
  workAuthRadio: (value: string) => `input[name="workAuth"][value="${value}"]`,
  visaSponsorshipGroup: "#visa-sponsorship-group",
  visaRadio: (value: string) =>
    `input[name="visaSponsorship"][value="${value}"]`,
  startDate: "#start-date",
  salaryExpectation: "#salary-expectation",
  referral: "#referral",
  coverLetter: "#cover-letter",

  // Step 4: Review
  termsCheckbox: "#terms-agree",
  submitButton: "#submit-btn",

  // Navigation
  continueButton: (step: number) => `button[onclick="nextStep(${step})"]`,

  // Success
  successPage: "#success-page",
  confirmationId: "#confirmation-id",
} as const;
