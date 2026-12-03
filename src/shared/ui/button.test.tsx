import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button } from './button'

describe('Button asChild', () => {
  it('renders its single child with button styling', () => {
    render(
      <Button variant="ghost" size="icon" asChild>
        <a href="mailto:x@example.com">mail</a>
      </Button>
    )
    const link = screen.getByRole('link', { name: 'mail' })
    expect(link.getAttribute('data-slot')).toBe('button')
    expect(link.className).toContain('inline-flex')
  })
})
