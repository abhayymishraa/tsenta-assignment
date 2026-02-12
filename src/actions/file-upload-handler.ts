import type { Page } from "playwright";
import { resolve } from "node:path";

// Handles file upload for resume fields across platforms
export class FileUploadHandler {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async upload(selector: string, filePath: string): Promise<void> {
    const absolutePath = resolve(filePath);
    const input = this.page.locator(selector);

    await input.setInputFiles(absolutePath);
  }
}
