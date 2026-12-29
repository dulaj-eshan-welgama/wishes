// Takes the place of the New Year pages once New Year is over. maker.css decides which of the two shows.
export function SeasonOver() {
  return (
    <section className="wrap season-over">
      <h1>New Year wishes have ended</h1>
      <p>You can still send a wish for another day.</p>
      <a className="btn" href="/#occasions">See other wishes</a>
    </section>
  );
}
