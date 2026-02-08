import { initRouter } from "./router/router";
import { routes } from "./router/routes";
import { handleStep1Next } from "./pages/Step1Page";
import { handleStep2Next } from "./pages/Step2Page";
import { handleResultsBack, handleResultsSubmit, initResultsPage } from "./pages/ResultsPage";
import { handleStartOver, initThankYouPage } from "./pages/ThankYouPage";

export function mountApp(root: HTMLDivElement) {
  root.innerHTML = `
    <div class="container">
      <div class="header">
        <div class="brand">Candidate Assessment</div>
        <div class="nav" id="nav"></div>
      </div>
      <div id="view"></div>
    </div>
  `;

  const view = root.querySelector<HTMLDivElement>("#view");
  const nav = root.querySelector<HTMLDivElement>("#nav");
  if (!view || !nav) throw new Error("Layout mount failed");

  nav.innerHTML = `
    <a class="pill" data-href="#/step-1" href="#/step-1">Step 1</a>
    <a class="pill" data-href="#/step-2" href="#/step-2">Step 2</a>
    <a class="pill" data-href="#/results" href="#/results">Results</a>
    <a class="pill" data-href="#/thank-you" href="#/thank-you">Thank You</a>
  `;

  const setActive = () => {
    const current = location.hash || "#/step-1";
    nav.querySelectorAll<HTMLAnchorElement>(".pill").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-href") === current);
    });
  };

  const afterRender = () => {
    setActive();
    const h = location.hash || "#/step-1";
    if (h === "#/results") initResultsPage();
    if (h === "#/thank-you") initThankYouPage();
  };

  const router = initRouter({
    viewEl: view,
    routes,
    onAfterRender: afterRender,
    defaultRoute: "#/step-1",
  });

  afterRender();

  document.addEventListener("click", (e) => {
    const t = e.target as HTMLElement | null;
    if (!t) return;

    const id = t.getAttribute("id");
    if (!id) return;

    if (id === "s1_next") return handleStep1Next();

    if (id === "s2_back") location.hash = "#/step-1";
    if (id === "s2_next") return handleStep2Next();

    if (id === "r_back") return handleResultsBack();
    if (id === "r_submit") return handleResultsSubmit();

    if (id === "t_start_over") return handleStartOver();
  });

  router.start();
}
