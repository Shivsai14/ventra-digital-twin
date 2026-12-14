export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>VENTRA — Ventilator Digital Twin</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
    <link rel="shortcut icon" href="/favicon.ico?v=2" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #040914; color: #e6f0fa; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; border: 1px solid rgba(56, 189, 248, 0.25); background: rgba(7, 17, 36, 0.85); }
      h1 { font-size: 1.15rem; letter-spacing: 0.12em; text-transform: uppercase; color: #67e8f9; margin: 0 0 0.5rem; }
      p { color: #94a3b8; font-size: 0.875rem; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; font: inherit; font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; text-decoration: none; border: 1px solid rgba(34, 211, 238, 0.35); }
      .primary { background: rgba(34, 211, 238, 0.16); color: #67e8f9; }
      .secondary { background: #081226; color: #cbd5e1; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>VENTRA — View Unavailable</h1>
      <p>Something went wrong while loading this page. Try refreshing or returning to the home page.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
