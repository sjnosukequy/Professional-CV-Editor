import { renderAllIcons } from "../libs/icons.js";
import {initializeMainPage} from "./pages/main/mainPage.js";

renderAllIcons();
initializeMainPage();

const workspaceButtons = document.querySelectorAll("[data-workspace]");
const cvWorkspace = document.getElementById("cv-workspace");
const letterWorkspace = document.getElementById("letter-workspace");
const sidebar = document.getElementById("cv-sidebar");
const workspaceLoads = {};

function loadWorkspace(workspace) {
  if (!workspaceLoads[workspace]) {
    const load = workspace === "cv"
      ? import("./pages/cv/cvPage.js").then(({ initializeCVPage }) => initializeCVPage())
      : import("./pages/letter/letterPage.js").then(({ initializeLetterPage }) => initializeLetterPage());
    workspaceLoads[workspace] = load.catch((error) => {
      delete workspaceLoads[workspace];
      throw error;
    });
  }
  return workspaceLoads[workspace];
}

function initializeWorkspace(workspace) {
  const message = `Could not load the ${workspace} workspace. Select it again or reload the page to retry.`;
  loadWorkspace(workspace).then(() => {
    const errorElement = document.querySelector(".err");
    if (errorElement.textContent === message) errorElement.textContent = "";
  }).catch((error) => {
    console.error(`Could not load ${workspace} workspace:`, error);
    document.querySelector(".err").textContent = message;
  });
}

workspaceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const workspace = button.dataset.workspace;
    const isCV = workspace === "cv";
    cvWorkspace.hidden = !isCV;
    sidebar.hidden = !isCV;
    letterWorkspace.hidden = isCV;
    workspaceButtons.forEach((tab) => {
      if (tab === button) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
    initializeWorkspace(workspace);
  });
});

initializeWorkspace("cv");
