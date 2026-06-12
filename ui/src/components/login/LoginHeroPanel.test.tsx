import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoginHeroPanel } from './LoginHeroPanel'

describe('LoginHeroPanel', () => {
  it('renders brand, visitors, banner, social and quote when provided', () => {
    render(
      <LoginHeroPanel
        media={{ posterSrc: '/p.png', videoSrc: '/v.mp4' }}
        brand={{ logoSrc: '/l.svg', title: 'NRAI', subtitle: 'National Rifle Association of India' }}
        visitorsText="Visitors 73,36,554"
        banner={{ imageSrc: '/b.jpg', alt: 'SLI banner', href: 'https://example.com' }}
        socialLinks={[{ kind: 'whatsapp', href: '#', label: 'WhatsApp' }]}
        quote="Welcome to NRAI"
      />,
    )
    expect(screen.getByText('NRAI')).toBeTruthy()
    expect(screen.getByText('Visitors 73,36,554')).toBeTruthy()
    expect(screen.getByAltText(/SLI banner/)).toBeTruthy()
    expect(screen.getByLabelText('WhatsApp')).toBeTruthy()
    expect(screen.getByText('Welcome to NRAI')).toBeTruthy()
  })

  it('hides every optional section when omitted', () => {
    const { container } = render(<LoginHeroPanel media={{ posterSrc: '/p.png' }} />)
    expect(container.querySelector('video')).toBeNull()  // no videoSrc → poster img only
    expect(container.querySelectorAll('a').length).toBe(0)
    expect(container.querySelector('p')).toBeNull()
  })
})
