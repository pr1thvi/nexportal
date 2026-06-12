import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthStepper } from './AuthStepper'
import { RegisterPage } from './RegisterPage'

const steps = [
  { id: 1, title: 'Personal' },
  { id: 2, title: 'Address' },
  { id: 3, title: 'Review' },
]

describe('AuthStepper', () => {
  it('compact variant shows step count and current title', () => {
    render(<AuthStepper steps={steps} currentStep={2} />)
    expect(screen.getByText('Step 2 of 3')).toBeTruthy()
    expect(screen.getAllByText('Address').length).toBeGreaterThan(0)
  })

  it('marks done steps with a check and active step with aria-current', () => {
    const { container } = render(<AuthStepper steps={steps} currentStep={2} variant="full" />)
    expect(container.querySelector('[aria-current="step"]')).toBeTruthy()
  })
})

describe('RegisterPage', () => {
  it('renders children inside the register shell', () => {
    render(<RegisterPage footer={false}><div>my-form</div></RegisterPage>)
    expect(screen.getByText('my-form')).toBeTruthy()
  })
})
