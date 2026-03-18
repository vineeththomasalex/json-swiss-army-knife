import { test, expect } from '@playwright/test';

test.describe('JSON Swiss Army Knife', () => {
  test('page loads with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('JSON Swiss Army Knife');
  });

  test('Format tab - pretty prints JSON', async ({ page }) => {
    await page.goto('/');
    // Format tab is active by default
    const input = page.locator('textarea').first();
    await input.fill('{"a":1,"b":2}');
    await page.getByRole('button', { name: 'Pretty Print' }).click();
    const output = page.locator('textarea').nth(1);
    await expect(output).toHaveValue(/\"a\": 1/);
    await expect(output).toHaveValue(/\"b\": 2/);
  });

  test('Validate tab - shows error for invalid JSON', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Validate' }).first().click(); // tab button
    const textarea = page.locator('textarea');
    await textarea.fill('{bad json}');
    await page.getByRole('button', { name: 'Validate' }).last().click(); // action button
    await expect(page.locator('.error-box')).toBeVisible();
  });

  test('Validate tab - shows success for valid JSON', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Validate' }).first().click();
    const textarea = page.locator('textarea');
    await textarea.fill('{"valid": true}');
    await page.getByRole('button', { name: 'Validate' }).last().click();
    await expect(page.locator('.success-box')).toBeVisible();
    await expect(page.locator('.success-box')).toContainText('Valid JSON');
  });

  test('Diff tab - shows differences between two JSONs', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Diff' }).click();
    const textareas = page.locator('textarea');
    await textareas.nth(0).fill('{"name":"Alice","age":30}');
    await textareas.nth(1).fill('{"name":"Alice","age":31,"email":"a@b.com"}');
    await page.getByRole('button', { name: 'Compare' }).click();
    await expect(page.locator('.diff-results')).toBeVisible();
    await expect(page.locator('.diff-entry')).toHaveCount(2); // age changed + email added
  });

  test('Convert tab - converts JSON to YAML', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Convert' }).first().click();
    const textareas = page.locator('textarea');
    await textareas.first().fill('{"greeting":"hello","count":42}');
    // Default is JSON → YAML
    await page.getByRole('button', { name: 'Convert' }).last().click();
    const output = textareas.nth(1);
    await expect(output).toHaveValue(/greeting: hello/);
    await expect(output).toHaveValue(/count: 42/);
  });

  test('TypeScript Gen tab - generates interface from JSON', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'TypeScript Gen' }).click();
    const textareas = page.locator('textarea');
    await textareas.first().fill('{"id":1,"name":"test","active":true}');
    await page.getByRole('button', { name: 'Generate' }).click();
    const output = textareas.nth(1);
    await expect(output).toHaveValue(/interface/);
  });
});
