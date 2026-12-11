import { expect, test } from '@playwright/test'
import manifest from '../src/data/resume-editions.json' with { type: 'json' }

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('every link that opens a new tab blocks window.opener', async ({ page }) => {
  const rels = await page
    .locator('a[target="_blank"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('rel') ?? ''))
  expect(rels.length).toBeGreaterThan(0)
  for (const rel of rels) expect(rel).toMatch(/\bno(opener|referrer)\b/)
})

test('every download link is named after its visible text', async ({ page }) => {
  const panel = page.getByRole('complementary', { name: 'Resume Downloads' })
  for (const edition of manifest.editions) {
    const link = panel.getByRole('link', { name: new RegExp(edition.label) })
    await expect(link).not.toHaveAttribute('aria-label')
    await expect(link).toHaveAccessibleName(new RegExp(`^Download ${edition.label}\\b`))
    // The "Download" prefix is for assistive tech only.
    const box = await link.locator('.visually-hidden').boundingBox()
    expect(box?.width).toBeLessThanOrEqual(1)
    expect(box?.height).toBeLessThanOrEqual(1)
  }
})

test('download links are reachable by keyboard with a visible focus ring', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const first = page.getByRole('link', { name: new RegExp(manifest.editions[0].label) })

  // Skip link comes first, then the downloads.
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(first).toBeFocused()
  await expect(first).not.toHaveCSS('outline-style', 'none')
})
