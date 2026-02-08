// src/router/routes.ts
import { Step1Page } from "../pages/Step1Page";
import { Step2Page } from "../pages/Step2Page";
import { ResultsPage } from "../pages/ResultsPage";
import { ThankYouPage } from "../pages/ThankYouPage";

export const routes: Record<string, () => string> = {
  "#/step-1": Step1Page,
  "#/step-2": Step2Page,
  "#/results": ResultsPage,
  "#/thank-you": ThankYouPage,
};
