// Form rules used by both the browser and the server, so they can't drift apart.
export const INTERESTS = {
  contribute: 'Contribute my time or skills',
  supplies: 'Donate supplies',
  partner: 'Partner with SPS',
  press: 'Press or media',
  other: 'Something else',
}
export const LIMITS = { name: 100, email: 254, phone: 30, message: 2000 }
export const MIN_FILL_MS = 3000

const str = (v) => (typeof v === 'string' ? v.trim() : '')

export function validate(input) {
  const values = {
    name: str(input?.name), email: str(input?.email), phone: str(input?.phone),
    interest: str(input?.interest), message: str(input?.message),
  }
  const errors = {}
  if (!values.name) errors.name = 'Enter your name.'
  else if (values.name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`

  if (!values.email) errors.email = 'Enter your email address.'
  else if (values.email.length > LIMITS.email || !/^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:.]{2,}$/.test(values.email))
    errors.email = 'Enter an email address like name@example.com.'

  if (values.phone) {
    const digits = values.phone.replace(/\D/g, '')
    if (values.phone.length > LIMITS.phone || !/^[\d\s().+x-]+$/i.test(values.phone) || digits.length < 10)
      errors.phone = 'Enter a phone number with area code, or leave this blank.'
  }
  if (!Object.hasOwn(INTERESTS, values.interest)) errors.interest = 'Choose what you are interested in.'

  if (!values.message) errors.message = 'Write a short message.'
  else if (values.message.length > LIMITS.message) errors.message = `Keep your message under ${LIMITS.message.toLocaleString('en-US')} characters.`

  return { values, errors, ok: Object.keys(errors).length === 0 }
}
