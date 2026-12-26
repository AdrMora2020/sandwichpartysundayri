import { CONTACT, formatPhone } from '../contact.js'
import { openCookieSettings } from '../consent.js'

const A = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}<span className="sr-only"> (opens in a new tab)</span></a>

export default function Privacy() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p className="legal__date">Last updated December 26, 2026</p>
      <p>This page explains what happens to your information when you use sandwichpartysundayri.com. The site is run by Sandwich Party Sunday (&ldquo;SPS,&rdquo; &ldquo;we&rdquo;), a nonprofit in Providence, Rhode Island.</p>

      <h2>The short version</h2>
      <ul>
        <li>We only learn who you are if you contact us.</li>
        <li>We do not sell your information or show ads.</li>
        <li>We do not set advertising or tracking cookies.</li>
        <li>We count visits only if you press Accept.</li>
        <li>We never see or store your card number. Donations happen on Stripe&rsquo;s website.</li>
      </ul>

      <h2>When you send us a message</h2>
      <p>The Get involved form asks for your name, email, what you are interested in and a message. Your phone number is optional. We use these details to read your message, reply to you and arrange whatever you asked about.</p>
      <p>The form passes through our web host, Vercel, and is delivered as an email by a service called Resend. It then sits in our email inbox. This website has no database of messages. If you email, call, text or message us on Instagram instead, we receive whatever you choose to share there.</p>
      <p>Please don&rsquo;t send sensitive information, such as medical details, ID numbers or bank details, through the form.</p>

      <h2 id="analytics">Counting visits</h2>
      <p>If you press Accept, we load Vercel Web Analytics. It tells us things like which pages are visited, which site a visitor came from, and general device, browser and location information. Vercel says it does not use cookies, recognizes a visit by a scrambled code made from the request, and discards that code after 24 hours. If you press Decline, or don&rsquo;t choose, it does not load.</p>
      <p>We save your answer in your browser&rsquo;s local storage under the name <code>sps-analytics-choice</code>, so we don&rsquo;t keep asking. You can change it any time.</p>
      <p><button type="button" className="btn btn--line" onClick={openCookieSettings}>Cookie settings</button></p>

      <h2>Companies that help run this site</h2>
      <ul>
        <li><strong>Vercel</strong> hosts the site. Like any web host, it processes technical details such as your IP address and browser type to deliver pages and block abuse. <A href="https://vercel.com/legal/privacy-policy">Vercel&rsquo;s privacy policy</A></li>
        <li><strong>Resend</strong> delivers form messages to our inbox. <A href="https://resend.com/legal/privacy-policy">Resend&rsquo;s privacy policy</A></li>
        <li><strong>Google Fonts</strong> supplies the lettering on this site. Your browser asks Google for the font files, which shares your IP address, your browser and system type, and the address of our site with Google. Google says this does not set cookies. <A href="https://fonts.google.com/faq#privacy">Google Fonts and privacy</A></li>
        <li><strong>Stripe</strong> handles donations on its own website, not ours. Stripe collects your payment details and shares information about the donation with us, but not your full card number. <A href="https://stripe.com/privacy">Stripe&rsquo;s privacy policy</A></li>
      </ul>

      <h2>Links to other websites</h2>
      <p>We link to news sites, research, Google Maps, Gmail and Instagram. Once you leave our site, their privacy rules apply, not ours.</p>

      <h2>Photos</h2>
      <p>We share photos from our Sundays. If you are in one and would like it taken down, for any reason, contact us and tell us which photo it is. You don&rsquo;t need to explain why.</p>

      <h2>Children</h2>
      <p>Families are welcome on Sundays, but children under 13 should not use the form. Please have a parent or guardian write to us instead. If you think a child under 13 has sent us personal information, tell us and we will delete it.</p>

      <h2>Your choices</h2>
      <p>You can ask us what information we have from you, ask us to correct it, or ask us to delete it. We may need to keep some records where the law requires it, such as donation records.</p>

      <h2>Changes and contact</h2>
      <p>If we change this policy we will update the date at the top. Questions or requests go to Lucas Johnson at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or <a href={`tel:+1${CONTACT.phone}`}>{formatPhone(CONTACT.phone)}</a>.</p>
    </>
  )
}
