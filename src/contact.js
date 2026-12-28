// Single source of truth for how people reach SPS. Every email/phone/Instagram
// mention on the site reads from here, so a change is a one-line diff.
export const CONTACT = {
  email: 'lucasj61106@gmail.com',
  // Digits only, e.g. '4015551234'. Leave empty and the phone row stays hidden.
  phone: '4012048166',
  instagram: 'sandwichpartysundayri',
}

export const instagramUrl = `https://www.instagram.com/${CONTACT.instagram}?utm_source=qr`

// Gmail's web composer works on any device with a browser, unlike mailto:,
// which silently does nothing when no mail app is set up (the reported bug).
export const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${encodeURIComponent('Hello from the SPS website')}`

// The same message, ready to send from the visitor's own Gmail, mail app or phone.
// Used when the form itself can't send, so nobody has to type it twice.
export function handOff({ name, phone, message }, interest) {
  const subject = encodeURIComponent(`SPS website: ${interest}`)
  const body = encodeURIComponent([message.trim(), [name.trim(), phone.trim()].filter(Boolean).join('\n')].join('\n\n'))
  return {
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${subject}&body=${body}`,
    mail: `mailto:${CONTACT.email}?subject=${subject}&body=${body}`,
    text: `sms:+1${CONTACT.phone}?&body=${body}`, // "?&" works on both iPhone and Android
  }
}

export function formatPhone(digits) {
  const d = digits.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : digits
}

// Any component can open the contact sheet without prop drilling.
export const openContact = () => window.dispatchEvent(new CustomEvent('sps:contact'))

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older iOS / non-secure contexts: fall back to a hidden textarea.
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}
