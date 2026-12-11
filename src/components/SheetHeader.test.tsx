import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { person } from '../data/resume'
import { SheetHeader } from './SheetHeader'

describe('SheetHeader', () => {
  it('links each contact channel to the right destination', () => {
    render(<SheetHeader />)
    const contact = screen.getByRole('list', { name: 'Contact' })
    expect(within(contact).getByRole('link', { name: person.email })).toHaveAttribute(
      'href',
      `mailto:${person.email}`,
    )
    expect(within(contact).getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', person.linkedin)
    expect(within(contact).getByRole('link', { name: /github/i })).toHaveAttribute('href', person.github)
  })

  it('only uses https for external profile links', () => {
    expect(person.linkedin).toMatch(/^https:\/\//)
    expect(person.github).toMatch(/^https:\/\//)
  })

  it('keeps new-tab links from exposing window.opener', () => {
    const { container } = render(<SheetHeader />)
    const newTabLinks = container.querySelectorAll('a[target="_blank"]')
    expect(newTabLinks.length).toBeGreaterThan(0)
    for (const link of newTabLinks) {
      expect(link.getAttribute('rel') ?? '').toMatch(/\bno(opener|referrer)\b/)
    }
  })
})
