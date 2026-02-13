import { test, expect } from "@playwright/test";
import { ACME_MAPPINGS, GLOBEX_MAPPINGS } from "../../src/platforms/field-mappings";

test.describe("Field Mappings - Acme", () => {
  test("maps all education levels", () => {
    expect(ACME_MAPPINGS.education["bachelors"]).toBe("bachelors");
    expect(ACME_MAPPINGS.education["masters"]).toBe("masters");
    expect(ACME_MAPPINGS.education["phd"]).toBe("phd");
    expect(ACME_MAPPINGS.education["high-school"]).toBe("high-school");
    expect(ACME_MAPPINGS.education["associates"]).toBe("associates");
  });

  test("maps all experience levels", () => {
    expect(ACME_MAPPINGS.experience["0-1"]).toBe("0-1");
    expect(ACME_MAPPINGS.experience["1-3"]).toBe("1-3");
    expect(ACME_MAPPINGS.experience["10+"]).toBe("10+");
  });

  test("maps profile skills to checkbox values", () => {
    expect(ACME_MAPPINGS.skills["javascript"]).toBe("javascript");
    expect(ACME_MAPPINGS.skills["typescript"]).toBe("typescript");
    expect(ACME_MAPPINGS.skills["react"]).toBe("react");
    expect(ACME_MAPPINGS.skills["git"]).toBe("git");
  });

  test("maps referral sources", () => {
    expect(ACME_MAPPINGS.referral["linkedin"]).toBe("linkedin");
    expect(ACME_MAPPINGS.referral["referral"]).toBe("referral");
  });
});

test.describe("Field Mappings - Globex", () => {
  test("maps education to abbreviated values", () => {
    expect(GLOBEX_MAPPINGS.education["bachelors"]).toBe("bs");
    expect(GLOBEX_MAPPINGS.education["masters"]).toBe("ms");
    expect(GLOBEX_MAPPINGS.education["phd"]).toBe("phd");
    expect(GLOBEX_MAPPINGS.education["high-school"]).toBe("hs");
    expect(GLOBEX_MAPPINGS.education["associates"]).toBe("assoc");
  });

  test("maps experience to role-based values", () => {
    expect(GLOBEX_MAPPINGS.experience["0-1"]).toBe("intern");
    expect(GLOBEX_MAPPINGS.experience["1-3"]).toBe("junior");
    expect(GLOBEX_MAPPINGS.experience["3-5"]).toBe("mid");
    expect(GLOBEX_MAPPINGS.experience["5-10"]).toBe("senior");
    expect(GLOBEX_MAPPINGS.experience["10+"]).toBe("staff");
  });

  test("maps skills to chip data-skill attributes", () => {
    expect(GLOBEX_MAPPINGS.skills["javascript"]).toBe("js");
    expect(GLOBEX_MAPPINGS.skills["typescript"]).toBe("ts");
    expect(GLOBEX_MAPPINGS.skills["python"]).toBe("py");
    expect(GLOBEX_MAPPINGS.skills["nodejs"]).toBe("node");
    expect(GLOBEX_MAPPINGS.skills["react"]).toBe("react");
  });

  test("maps referral to Globex-specific values", () => {
    expect(GLOBEX_MAPPINGS.referral["linkedin"]).toBe("linkedin");
    expect(GLOBEX_MAPPINGS.referral["company-website"]).toBe("website");
    expect(GLOBEX_MAPPINGS.referral["job-board"]).toBe("board");
  });
});

test.describe("Field Mappings - Cross-Platform Consistency", () => {
  test("both platforms cover the same education keys", () => {
    const acmeKeys = Object.keys(ACME_MAPPINGS.education).sort();
    const globexKeys = Object.keys(GLOBEX_MAPPINGS.education).sort();
    expect(acmeKeys).toEqual(globexKeys);
  });

  test("both platforms cover the same experience keys", () => {
    const acmeKeys = Object.keys(ACME_MAPPINGS.experience).sort();
    const globexKeys = Object.keys(GLOBEX_MAPPINGS.experience).sort();
    expect(acmeKeys).toEqual(globexKeys);
  });
});
