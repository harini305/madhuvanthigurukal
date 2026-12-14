import { NAV, PHONES, SOCIAL } from '@/lib/content';

const ICONS = {
  Instagram: 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
  Facebook: 'M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.6V14h2.7v8h3.2z',
  YouTube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z',
};

export default function Footer() {
  return (
    <footer id="site-footer" className="site-footer">
      <div className="ft-row">
        <a className="wordmark" href="#top">Madhuvanthi Gurukul</a>
        <nav aria-label="Footer">
          <ul className="ft-nav">
            {NAV.map((n) => <li key={n.id}><a href={`#${n.id}`}>{n.label}</a></li>)}
          </ul>
        </nav>
        <p className="ft-phones">
          <a href={`tel:${PHONES.flute.tel}`}>Flute {PHONES.flute.display}</a>
          <a href={`tel:${PHONES.tabla.tel}`}>Tabla {PHONES.tabla.display}</a>
        </p>
        <ul className="ft-social">
          {SOCIAL.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[s.label]} /></svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="ft-base">© {new Date().getFullYear()} Madhuvanthi Gurukul, Bengaluru</p>
    </footer>
  );
}
