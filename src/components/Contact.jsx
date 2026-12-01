import { useState } from 'react'
import Reveal from './Reveal.jsx'

export default function Contact() {
  const [label, setLabel] = useState('Copy')

  const copyPhone = () => {
    const text = '9959920555'
    const reset = (msg) => {
      setLabel(msg)
      setTimeout(() => setLabel('Copy'), 1900)
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => reset('Copied'))
        .catch(selectFallback)
    } else {
      selectFallback()
    }
    function selectFallback() {
      const node = document.getElementById('phone')
      if (node) {
        const range = document.createRange()
        range.selectNodeContents(node)
        const sel = window.getSelection()
        sel.removeAllRanges()
        sel.addRange(range)
      }
      reset('Select & copy')
    }
  }

  return (
    <section className="contact" id="visit">
      <div className="wrap">
        <Reveal>
          <h2>Start your ritual with Zamora.</h2>
          <p>Visit us or call to order. Keep the glow that makes the best first impression.</p>
        </Reveal>
        <Reveal className="contact-card">
          <p className="label">Visit us</p>
          <p className="addr">
            No. 53, Castle Hills, Masab Tank,
            <br />
            Near NMDC Building, Hyderabad&nbsp;-&nbsp;57
          </p>
          <p className="label">Call to order</p>
          <div className="phone-row">
            <span className="num" id="phone">
              99599 20555
            </span>
            <button className="copybtn" type="button" onClick={copyPhone}>
              {label}
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
