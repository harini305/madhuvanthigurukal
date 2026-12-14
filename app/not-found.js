export const metadata = { title: 'Page not found | Madhuvanthi Gurukul' };

export default function NotFound() {
  return (
    <main className="nf">
      <img src="/img/g/DSC08925-1600.webp" alt="" className="nf-bg" loading="lazy" />
      <div className="nf-in">
        <a className="wordmark" href="/">Madhuvanthi Gurukul</a>
        <h1>This page has left the stage</h1>
        <p>The old page may have moved. Everything now lives on one page.</p>
        <div className="btn-row">
          <a className="btn btn-gold" href="/">Back to the Gurukul</a>
          <a className="btn btn-ghost-light" href="/#riyaz">See batch timings</a>
        </div>
      </div>
    </main>
  );
}
