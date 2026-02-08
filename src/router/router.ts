type RouteHandler = (params: Record<string, string>) => string;

type RouterConfig = {
  viewEl: HTMLElement;
  routes: Record<string, RouteHandler>;
  defaultRoute: string;
  onAfterRender?: () => void;
};

function parseHash(hash: string) {
  // supports: #/path?x=1&y=2
  const [pathPart, queryPart] = hash.replace(/^#/, "").split("?");
  const path = `#${pathPart || "/"}`
    .replace(/\/+$/, "")
    .replace(/^#$/, "#/");

  const params: Record<string, string> = {};
  if (queryPart) {
    const sp = new URLSearchParams(queryPart);
    sp.forEach((v, k) => (params[k] = v));
  }
  return { path, params };
}

export function initRouter(config: RouterConfig) {
  const render = () => {
    const currentHash = location.hash || config.defaultRoute;
    const { path, params } = parseHash(currentHash);

    const handler = config.routes[path];
    if (!handler) {
      location.hash = config.defaultRoute;
      return;
    }

    config.viewEl.innerHTML = handler(params);
    config.onAfterRender?.();
  };

  const start = () => {
    if (!location.hash) location.hash = config.defaultRoute;
    window.addEventListener("hashchange", render);
    render();
  };

  return { start };
}
