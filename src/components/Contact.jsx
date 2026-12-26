import { ContactCards } from './ContactSheet.jsx'
import Photo from './Photo.jsx'

export default function Contact() {
  return (
    <section className="section section--deep" id="contact" aria-labelledby="contact-h">
      <div className="wrap contact">
        <div>
          <h2 className="h2" id="contact-h">Say hello</h2>
          <p className="lead">Have a question, an idea, or a photo you would like taken down? Reach out any way you like.</p>
          <Photo name="crew" className="contact__photo" sizes="(max-width: 699px) 1px, 560px" alt="The Sunday crew in purple shirts, lined up in front of a tall mural of blue and lavender diamonds." />
        </div>
        <ContactCards />
      </div>
    </section>
  )
}
