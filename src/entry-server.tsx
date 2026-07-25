import { renderToString } from "react-dom/server";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import { StaticRouter } from "react-router-dom/server";
import { AppContent } from "./App";

interface HelmetContext {
  helmet?: HelmetServerState;
}

export function render(pathname: string) {
  const helmetContext: HelmetContext = {};
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={pathname}>
        <AppContent />
      </StaticRouter>
    </HelmetProvider>,
  );

  return {
    html,
    head: {
      title: helmetContext.helmet?.title.toString() ?? "",
      meta: helmetContext.helmet?.meta.toString() ?? "",
      link: helmetContext.helmet?.link.toString() ?? "",
      script: helmetContext.helmet?.script.toString() ?? "",
    },
  };
}
