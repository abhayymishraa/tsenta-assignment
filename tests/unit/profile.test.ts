import { test, expect } from "@playwright/test";
import { sampleProfile } from "@/profile";

test.describe("UserProfile Completeness", () => {
  test("has all required personal fields", () => {
    expect(sampleProfile.firstName).toBeTruthy();
    expect(sampleProfile.lastName).toBeTruthy();
    expect(sampleProfile.email).toContain("@");
    expect(sampleProfile.phone).toBeTruthy();
    expect(sampleProfile.location).toBeTruthy();
  });

  test("has valid education and experience", () => {
    const validEducation = [
      "high-school",
      "associates",
      "bachelors",
      "masters",
      "phd",
    ];
    const validExperience = ["0-1", "1-3", "3-5", "5-10", "10+"];

    expect(validEducation).toContain(sampleProfile.education);
    expect(validExperience).toContain(sampleProfile.experienceLevel);
  });

  test("has at least one skill", () => {
    expect(sampleProfile.skills.length).toBeGreaterThan(0);
  });

  test("has valid date format for start date", () => {
    expect(sampleProfile.earliestStartDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("has cover letter content", () => {
    expect(sampleProfile.coverLetter.length).toBeGreaterThan(50);
  });
});
