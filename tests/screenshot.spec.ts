import { test } from '@playwright/test';

test('take hero screenshot', async ({ page }) => {
  await page.goto('/');

  // Clear default input and paste a rich sample JSON
  const input = page.locator('textarea').first();
  await input.fill(JSON.stringify({
    "project": "JSON Swiss Army Knife",
    "version": "1.0.0",
    "description": "A powerful client-side JSON multi-tool",
    "features": [
      "Format & Minify",
      "Validate with error locations",
      "Side-by-side diff",
      "Convert JSON ↔ YAML ↔ CSV",
      "Generate TypeScript interfaces"
    ],
    "author": {
      "name": "Open Source Community",
      "url": "https://github.com"
    },
    "config": {
      "theme": "dark",
      "maxInputSize": "10MB",
      "privacyMode": true
    },
    "stats": {
      "tools": 5,
      "linesOfCode": 1200,
      "dependencies": 3
    }
  }));

  // Click Pretty Print to show formatted output
  await page.getByRole('button', { name: 'Pretty Print' }).click();

  // Wait a moment for rendering
  await page.waitForTimeout(500);

  await page.screenshot({ path: 'screenshot.png', fullPage: true });
});
