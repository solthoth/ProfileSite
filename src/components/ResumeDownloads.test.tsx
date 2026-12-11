import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { editions, editionsUpdated } from '../data/editions'
import { ResumeDownloads } from './ResumeDownloads'

describe('ResumeDownloads', () => {
  it('names each download link by its visible text, prefixed with "Download"', () => {
    render(<ResumeDownloads />)
    for (const edition of editions) {
      const link = screen.getByRole('link', { name: new RegExp(edition.label) })
      // WCAG 2.5.3 Label in Name: an aria-label would override the visible text.
      expect(link).not.toHaveAttribute('aria-label')
      expect(link).toHaveAccessibleName(
        `Download ${edition.label} ${edition.headline} PDF · ${edition.pages} pages`,
      )
    }
  })

  it('shows the edition code inside a decorative, hidden icon', () => {
    const { container } = render(<ResumeDownloads />)
    const icons = container.querySelectorAll('svg.pdf-icon')
    expect(icons).toHaveLength(editions.length)
    for (const icon of icons) expect(icon).toHaveAttribute('aria-hidden', 'true')
  })

  it('states when the PDFs were last generated', () => {
    render(<ResumeDownloads />)
    expect(editionsUpdated).toMatch(/^[A-Z][a-z]+ \d{4}$/)
    const panel = screen.getByRole('complementary', { name: 'Resume Downloads' })
    expect(within(panel).getByText(`Updated ${editionsUpdated}.`)).toBeInTheDocument()
  })
})
