import type { IllustrationKind } from "../content/types";

/*
 * Compositions for projects whose real UI can't be published (proprietary or client
 * code). They're drawn from tokens so they sit inside the site's visual system, and
 * every one is labelled as an illustration where it's rendered.
 */

function Club() {
  const lines = [
    ["Swimming — family plan", "120.00"],
    ["Additional member × 2", "40.00"],
    ["Locker (optional)", "15.00"],
  ];
  return (
    <div className="ill ill--club">
      <ol className="ill-steps" aria-hidden="true">
        <li data-done="true">Section</li>
        <li data-done="true">Members</li>
        <li data-current="true">Review</li>
      </ol>
      <div className="ill-card">
        <p className="ill-card__title">Subscription summary</p>
        <dl className="ill-lines">
          {lines.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="ill-lines__total">
            <dt>Total / month</dt>
            <dd>175.00</dd>
          </div>
        </dl>
        <span className="ill-button">Confirm subscription</span>
      </div>
      <div className="ill-chips">
        <span>Events</span>
        <span>Dining</span>
        <span>Family cards</span>
        <span>Guest cards</span>
      </div>
    </div>
  );
}

function Clinic() {
  const slots = [
    ["09:00", "Consultation"],
    ["10:30", "Scaling & polish"],
    ["12:00", "Root canal — visit 2"],
    ["15:15", "Check-up"],
  ];
  return (
    <div className="ill ill--clinic">
      <div className="ill-card ill-agenda">
        <p className="ill-card__title">Today’s appointments</p>
        <ul>
          {slots.map(([t, what], i) => (
            <li key={t} data-current={i === 1}>
              <span>{t}</span>
              {what}
            </li>
          ))}
        </ul>
      </div>
      <div className="ill-card ill-invoice">
        <p className="ill-card__title">Invoice</p>
        <dl className="ill-lines">
          <div>
            <dt>Scaling & polish</dt>
            <dd>1</dd>
          </div>
          <div>
            <dt>X-ray</dt>
            <dd>1</dd>
          </div>
          <div className="ill-lines__total">
            <dt>Status</dt>
            <dd>Paid</dd>
          </div>
        </dl>
      </div>
      <div className="ill-pipe" aria-hidden="true">
        <span>React UI</span>
        <i />
        <span>Express REST</span>
        <i />
        <span>SQLite</span>
      </div>
    </div>
  );
}

function Intranet() {
  const tokens = [
    ["--color-ink", "var(--fg)"],
    ["--color-brand", "var(--accent)"],
    ["--color-surface", "var(--surface-raised)"],
    ["--color-line", "var(--rule-strong)"],
  ];
  const routes = ["/", "/strategy", "/teams", "/news", "/news/:articleId", "/tools", "/people"];
  return (
    <div className="ill ill--intranet">
      <div className="ill-card">
        <p className="ill-card__title">tokens.css</p>
        <ul className="ill-tokens">
          {tokens.map(([name, color]) => (
            <li key={name}>
              <span className="ill-swatch" style={{ background: color }} />
              <code>{name}</code>
            </li>
          ))}
        </ul>
      </div>
      <div className="ill-card">
        <p className="ill-card__title">Routes</p>
        <ul className="ill-routes">
          {routes.map((r) => (
            <li key={r}>
              <code>{r}</code>
            </li>
          ))}
        </ul>
      </div>
      <div className="ill-pipe" aria-hidden="true">
        <span>React SPA</span>
        <i />
        <span>Same tokens</span>
        <i />
        <span>SharePoint static</span>
      </div>
    </div>
  );
}

function Society() {
  const tree = [
    ["backend/", "Spring Boot 3.3 · /api/v1"],
    ["admin-web/", "React · MUI · TanStack Query"],
    ["member-mobile/", "Expo · React Native"],
    ["docker-compose.yml", "PostgreSQL 16 · pgAdmin"],
  ];
  return (
    <div className="ill ill--society">
      <div className="ill-card">
        <p className="ill-card__title">society-saas/</p>
        <ul className="ill-tree">
          {tree.map(([path, note]) => (
            <li key={path}>
              <code>{path}</code>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="ill-chips ill-chips--status">
        <span data-state="done">Tenant context</span>
        <span data-state="done">Core schema</span>
        <span data-state="todo">Auth</span>
        <span data-state="todo">Payments</span>
        <span data-state="todo">Visitor QR</span>
      </div>
    </div>
  );
}

const MAP: Record<IllustrationKind, () => JSX.Element> = {
  club: Club,
  clinic: Clinic,
  intranet: Intranet,
  society: Society,
};

export function Illustration({ variant, label }: { variant: IllustrationKind; label: string }) {
  const Component = MAP[variant];
  return (
    <figure className="ill-frame" role="img" aria-label={label}>
      <Component />
      <figcaption className="ill-frame__note">Illustration · not a product screenshot</figcaption>
    </figure>
  );
}
