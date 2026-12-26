import { CONTACT, formatPhone } from '../contact.js'

export default function Terms() {
  return (
    <>
      <h1>Terms of use</h1>
      <p className="legal__date">Last updated December 26, 2026</p>
      <p>These terms cover your use of sandwichpartysundayri.com, run by Sandwich Party Sunday (&ldquo;SPS,&rdquo; &ldquo;we&rdquo;), a nonprofit in Providence, Rhode Island. By using the site you agree to them.</p>

      <h2>What this site is for</h2>
      <p>This site shares information about SPS, ways to take part and a way to contact us. We try to keep it accurate, but times, places and plans can change. Contact us if you want to confirm something before you come.</p>

      <h2>Lunch is never conditional</h2>
      <p>Food never depends on helping out, using this website or giving us your information. Contributing is an invitation, not a requirement.</p>

      <h2>Donations</h2>
      <p>Donation buttons take you to Stripe, a separate company, and Stripe&rsquo;s own terms apply there. If something looks wrong with a donation, contact us and we will look into it with you.</p>

      <h2>Volunteering and service hours</h2>
      <p>Sending the form is a way to start a conversation. It does not guarantee a particular role, date or sign-off on service hours. If you need hours signed, tell us before you come so we know what your school or program needs.</p>

      <h2>Using the form fairly</h2>
      <p>Please don&rsquo;t send spam, threats, anything unlawful or someone else&rsquo;s personal information, and don&rsquo;t try to break or overload the site.</p>

      <h2>Photos, words and logos</h2>
      <p>The SPS name, logo, text and photos belong to SPS or to the people who let us use them. You are welcome to share links to this site. Please ask before reusing photos, since they show real people. Sponsor names and logos belong to their owners. To have a photo of you removed, just contact us.</p>

      <h2>News and research links</h2>
      <p>We link to other websites because we think they are useful. We don&rsquo;t control them and are not responsible for what they publish. The research we mention supports the ideas behind our approach. It does not measure SPS&rsquo;s own results, and nothing here is medical, legal or financial advice.</p>

      <h2>No guarantees</h2>
      <p>The site is provided as it is. We can&rsquo;t promise it will always be available or free of mistakes. To the extent the law allows, SPS is not responsible for losses that come from using the site or relying on it. Nothing in these terms takes away rights the law gives you.</p>

      <h2>Changes and contact</h2>
      <p>If we change these terms we will update the date at the top. Questions go to Lucas Johnson at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or <a href={`tel:+1${CONTACT.phone}`}>{formatPhone(CONTACT.phone)}</a>.</p>
    </>
  )
}
