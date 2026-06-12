import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom lacks canvas; CaptchaField calls getContext — return null so draw is a no-op.
HTMLCanvasElement.prototype.getContext = (() => null) as never
