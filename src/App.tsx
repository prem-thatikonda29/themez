import { useState } from "react";
import { businesses, echoes, layoutPrompts, measures, page, prompts, setups, shot, twins, type SetupId } from "./data";

const nameOf = (id: string) => businesses.find((b) => b.id === id)!.name;

const App = () => {
  const [setup, setSetup] = useState<SetupId>("plain");
  const current = setups.find((s) => s.id === setup)!;

  return (
    <>
      <header className="intro">
        <p className="wordmark">Themez</p>
        <h1>Ten businesses walk into one model. They leave dressed alike.</h1>
        <p className="lede">
          We asked for landing pages for a funeral home, a doom metal band, a bakery and seven others. Then we added a
          design skill, then forced different layouts. Switch between the three runs and watch what stays put.
        </p>
      </header>

      <main>
        <h2 className="visually-hidden">The wall</h2>
        <div className="switcher">
          <fieldset>
            <legend className="visually-hidden">Setup shown on the wall</legend>
            {setups.map((s) => (
              <label key={s.id}>
                <input type="radio" name="setup" checked={setup === s.id} onChange={() => setSetup(s.id)} />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
          <p aria-live="polite">{current.summary}</p>
        </div>

        <ul className="wall">
          {businesses.map((b) => (
            <li key={b.id}>
              <a href={page(setup, b.id)} target="_blank" rel="noreferrer">
                <span className="frame">
                  {setups.map((s) => (
                    <img
                      key={s.id}
                      src={shot(s.id, b.id)}
                      alt={s.id === setup ? `${b.name} landing page, ${s.label.toLowerCase()}` : ""}
                      aria-hidden={s.id !== setup}
                      data-on={s.id === setup}
                      width={800}
                      height={563}
                    />
                  ))}
                </span>
                <span className="caption">
                  <strong>{b.name}</strong>
                  <span>{setup === "layout" ? `Assigned: ${b.layout}` : "Open full page"}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <section className="block">
          <h2>What repeats</h2>
          <div className="scroll" tabIndex={0} role="region" aria-label="Comparison table">
            <table>
              <thead>
                <tr>
                  <th scope="col">Across 10 pages</th>
                  {setups.map((s) => (
                    <th scope="col" key={s.id} data-on={s.id === setup}>{s.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {measures.map((m) => (
                  <tr key={m.name}>
                    <th scope="row">{m.name}<small>{m.how}</small></th>
                    {setups.map((s) => (
                      <td key={s.id} data-on={s.id === setup}>{m.values[s.id]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="verdict">
            The skill cut flagged problems from 272 to 40. It did not make the pages more different. Assigning layouts
            changed the structure, and the rest of the style followed it into all five.
          </p>
        </section>

        <section className="block">
          <h2>Same layout, same page</h2>
          <p>With a layout assigned, two unrelated businesses that drew the same one came out as near copies.</p>
          <ul className="twins">
            {twins.map(([a, b, layout]) => (
              <li key={layout}>
                <h3>{layout}</h3>
                <div>
                  {[a, b].map((id) => (
                    <figure key={id}>
                      <img src={shot("layout", id)} alt={`${nameOf(id)} page`} width={800} height={563} loading="lazy" />
                      <figcaption>{nameOf(id)}</figcaption>
                    </figure>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h2>The words come back too</h2>
          <p>Each page was generated in a fresh session, yet separate requests landed on the same lines.</p>
          <dl className="echoes">
            {echoes.map(([line, where]) => (
              <div key={line}>
                <dt>{line}</dt>
                <dd>{where}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="block method">
          <h2>How this was run, and what it can't tell you</h2>
          <ul>
            <li>One run on 6 December 2026, <code>gpt-6.1-terra</code> through Hermes, 10 briefs per setup.</li>
            <li>The skill was <code>design-taste-frontend</code>, used in one shot, single file, with no image generation. That may not be how it is meant to be used.</li>
            <li>Screenshots show the first screen at 1280×900. Some photos are random placeholders, and a few failed to load.</li>
            <li>Detector findings come from Impeccable's rule checker. It is a set of heuristics, not a judge of quality.</li>
            <li>No repeat runs, second model or outside raters yet. Treat these as patterns to test, not a ranking.</li>
          </ul>
          <details>
            <summary>Prompts and briefs</summary>
            <h3>Every request</h3>
            <p>{prompts.base}</p>
            <p>{prompts.task}</p>
            <h3>Added for the third setup</h3>
            <p>{prompts.override}</p>
            <ul>{layoutPrompts.map((t) => <li key={t}>{t}</li>)}</ul>
            <h3>Briefs</h3>
            <ul>{businesses.map((b) => <li key={b.id}>{b.brief}</li>)}</ul>
          </details>
        </section>
      </main>

      <footer>Themez used to be a theme switcher. Now it keeps a record of how alike AI-built pages are.</footer>
    </>
  );
};

export default App;
