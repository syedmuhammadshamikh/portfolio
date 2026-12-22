import { useEffect } from "react";
import { profile } from "../content/profile";
import { TransitionLink } from "../lib/transition";

export function NotFound() {
  useEffect(() => {
    document.title = `Page not found · ${profile.displayName}`;
  }, []);

  return (
    <section className="not-found" data-theme="light" aria-labelledby="nf-title">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1 id="nf-title">
          This page <em>doesn’t exist.</em>
        </h1>
        <p>The link may be old, or the project may have moved.</p>
        <TransitionLink className="btn btn--solid" to="/" label="Home">
          Back to the portfolio
        </TransitionLink>
      </div>
    </section>
  );
}
