import { sampleProfile } from "@/profile";
import { ApplicationOrchestrator } from "@/core/orchestrator";
import { TARGETS } from "@/constants";
import type { ApplicationResult } from "@/types";

async function main(): Promise<void> {
  const orchestrator = new ApplicationOrchestrator(sampleProfile);
  const results: ApplicationResult[] = [];

  for (const target of TARGETS) {
    console.log(`\n--- Applying to ${target.name} ---`);

    try {
      const result = await orchestrator.applyToJob(target.url);
      results.push(result);

      if (result.success) {
        console.log(`  Application submitted!`);
        console.log(`  Confirmation: ${result.confirmationId}`);
        console.log(`  Duration: ${result.durationMs}ms`);
      } else {
        console.error(`  Failed: ${result.error}`);
      }
    } catch (err) {
      console.error(`  Fatal error:`, err);
    }
  }

  console.log("\n--- Summary ---");
  const succeeded = results.filter((r) => r.success).length;
  console.log(
    `  ${succeeded}/${results.length} applications submitted successfully`,
  );
}

main();
