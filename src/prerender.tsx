import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { ServerStyleSheet } from "styled-components";
import App from "./App";
export { pages, origin } from "./routes";

export function render(path: string) {
  const sheet = new ServerStyleSheet();
  try {
    // Render a document so React moves route metadata and image preloads into the head.
    const html = renderToString(
      <html>
        <head />
        <body>
          <div id="root">
            <StaticRouter location={path}>
              {sheet.collectStyles(<App />)}
            </StaticRouter>
          </div>
        </body>
      </html>
    );
    const head = html.match(/<head>(.*?)<\/head>/s)?.[1];
    const body = html.match(/<body>(.*?)<\/body>/s)?.[1];
    if (!head || !body) throw new Error(`Incomplete document for ${path}`);
    return { head: head + sheet.getStyleTags(), body };
  } finally {
    sheet.seal();
  }
}
