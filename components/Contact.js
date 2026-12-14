'use client';

import { useEffect, useRef, useState } from 'react';
import { PHONES, ADDRESS, EVENT_TYPES, BATCHES } from '@/lib/content';

const MAP = `https://www.google.com/maps?q=${encodeURIComponent('Madhuvanthi Gurukul, ' + ADDRESS.main)}&output=embed`;

function batchOptions(inst) {
  const out = [];
  BATCHES[inst].forEach((b) => b.times.forEach((t) => out.push(`${b.days.join(' & ')}, ${t} (${b.group})`)));
  return out;
}

export default function Contact() {
  const [mode, setMode] = useState('class');
  const [f, setF] = useState({ name: '', phone: '', email: '', instrument: 'flute', batch: '', message: '', eventType: EVENT_TYPES[0], location: '', date: '' });
  const [err, setErr] = useState('');
  const nameRef = useRef(null);

  // Every "Register / Hire us / See batches" CTA on the page pre-fills this form.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('[data-prefill]');
      if (!a) return;
      let p = {};
      try { p = JSON.parse(a.dataset.prefill); } catch {}
      setMode(p.mode || 'class');
      setF((s) => ({
        ...s,
        instrument: p.instrument || s.instrument,
        batch: p.batch || (p.instrument && p.instrument !== s.instrument ? '' : s.batch),
        message: p.message ?? s.message,
        eventType: p.eventType || s.eventType,
      }));
      setErr('');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value, ...(k === 'instrument' ? { batch: '' } : {}) }));

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim()) {
      setErr('Please add your name and phone number.');
      nameRef.current?.focus();
      return;
    }
    setErr('');
    let lines;
    let to;
    if (mode === 'class') {
      to = PHONES[f.instrument].wa;
      lines = [
        `Namaste, I would like to register for ${f.instrument} classes at Madhuvanthi Gurukul.`,
        `Name: ${f.name}`,
        `Phone: ${f.phone}`,
        f.email && `Email: ${f.email}`,
        f.batch && `Preferred batch: ${f.batch}`,
        f.message && `Message: ${f.message}`,
      ];
    } else {
      to = PHONES.flute.wa;
      lines = [
        'Namaste, I would like to book Madhuvanthi Gurukul for an event.',
        `Event type: ${f.eventType}`,
        f.location && `Location: ${f.location}`,
        f.date && `Event date: ${f.date}`,
        `Name: ${f.name}`,
        `Phone: ${f.phone}`,
        f.email && `Email: ${f.email}`,
        f.message && `Details: ${f.message}`,
      ];
    }
    const text = lines.filter(Boolean).join('\n');
    window.open(`https://wa.me/${to}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  return (
    <section id="contact" className="screen contact" aria-labelledby="contact-h">
      <div className="ct-side" data-taal>
        <h2 id="contact-h" data-reveal>Join the Gurukul</h2>
        <div className="phones" data-reveal>
          <a href={`tel:${PHONES.flute.tel}`} className="phone">
            <span>Flute</span>{PHONES.flute.display}
          </a>
          <a href={`tel:${PHONES.tabla.tel}`} className="phone">
            <span>Tabla</span>{PHONES.tabla.display}
          </a>
        </div>
        <div className="addr" data-reveal>
          <div>
            <h3>Main centre</h3>
            <p>{ADDRESS.main}</p>
          </div>
          <div>
            <h3>Branch</h3>
            <p>{ADDRESS.branch}</p>
          </div>
        </div>
        <p className="hours" data-reveal>Call hours: {ADDRESS.hours}</p>
        <div className="map" data-reveal>
          <iframe title="Map of the Madhuvanthi Gurukul main centre, Banashankari 3rd Stage" src={MAP} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>

      <form className="composer" onSubmit={submit} noValidate data-reveal>
        <div className="seg" role="tablist" aria-label="Enquiry type">
          <button type="button" role="tab" aria-selected={mode === 'class'} className={mode === 'class' ? 'is-on' : ''} onClick={() => setMode('class')}>Register for a class</button>
          <button type="button" role="tab" aria-selected={mode === 'event'} className={mode === 'event' ? 'is-on' : ''} onClick={() => setMode('event')}>Book us for an event</button>
        </div>

        <div className={`fields fields-${mode}`}>
          <label className="fld">
            <span>Name</span>
            <input ref={nameRef} name="name" autoComplete="name" value={f.name} onChange={set('name')} required aria-invalid={!!err && !f.name.trim()} />
          </label>
          <label className="fld">
            <span>Phone</span>
            <input name="phone" type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={set('phone')} required aria-invalid={!!err && !f.phone.trim()} />
          </label>
          <label className="fld fld-wide">
            <span>Email (optional)</span>
            <input name="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} />
          </label>

          {mode === 'class' ? (
            <>
              <label className="fld">
                <span>Instrument</span>
                <select name="instrument" value={f.instrument} onChange={set('instrument')}>
                  <option value="flute">Flute</option>
                  <option value="tabla">Tabla</option>
                </select>
              </label>
              <label className="fld">
                <span>Preferred batch</span>
                <select name="batch" value={f.batch} onChange={set('batch')}>
                  <option value="">Any batch</option>
                  {f.batch && !batchOptions(f.instrument).includes(f.batch) && <option value={f.batch}>{f.batch}</option>}
                  {batchOptions(f.instrument).map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </label>
              <label className="fld fld-wide">
                <span>Message (optional)</span>
                <textarea name="message" rows={2} value={f.message} onChange={set('message')} placeholder="Age of the learner, experience, questions" />
              </label>
            </>
          ) : (
            <>
              <label className="fld">
                <span>Event type</span>
                <select name="eventType" value={f.eventType} onChange={set('eventType')}>
                  {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="fld">
                <span>Event date</span>
                <input name="date" type="date" value={f.date} onChange={set('date')} />
              </label>
              <label className="fld fld-wide">
                <span>Location</span>
                <input name="location" autoComplete="address-level2" value={f.location} onChange={set('location')} />
              </label>
              <label className="fld fld-wide">
                <span>Details (optional)</span>
                <textarea name="message" rows={2} value={f.message} onChange={set('message')} placeholder="Guests, duration, flute or tabla or both" />
              </label>
            </>
          )}
        </div>

        <div className="send">
          <p className="send-note" role="status">
            {err || (mode === 'class'
              ? `Opens WhatsApp with your details for the ${f.instrument} guru, ready to send.`
              : 'Opens WhatsApp with your event details, ready to send.')}
          </p>
          <button type="submit" className="btn btn-gold">Send on WhatsApp</button>
        </div>
      </form>
    </section>
  );
}
