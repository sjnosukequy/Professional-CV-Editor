import {
  downloadDocx, downloadJson, downloadPDF, getObject, loadHtml, loadCoverLetter, updatePreview
} from "./globalFunc.js";
const loadJsonEle = document.querySelector("#input");

function initializeHeader() {
  const header = document.querySelector(".app-header");
  const sidebar = document.getElementById("cv-sidebar");
  const updateStickyOffsets = () => {
    const root = document.documentElement;
    root.style.setProperty("--app-header-height", `${header.getBoundingClientRect().height}px`);
    root.style.setProperty("--app-sidebar-height", `${sidebar.getBoundingClientRect().height}px`);
  };
  const stickyOffsetObserver = new ResizeObserver(updateStickyOffsets);
  stickyOffsetObserver.observe(header, { box: "border-box" });
  stickyOffsetObserver.observe(sidebar, { box: "border-box" });
  updateStickyOffsets();

  const menu = document.querySelector(".export-menu");
  menu.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      menu.open = false;
    });
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
}

function setupDownload(buttonId, download) {
  const button = document.getElementById(buttonId);
  button?.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    try {
      await download();
    } catch (error) {
      console.error("Download failed:", error);
      alert("Could not download the document. Please try again.");
    } finally {
      button.disabled = false;
    }
  });
}

export async function initializeMainPage() {
  initializeHeader();

  // Handle save file json upload
  loadJsonEle.onchange = async function () {
    document.querySelector(".err").innerText = "";
    if (loadJsonEle.files.length == 0) return;
    const file = loadJsonEle.files[0];
    try {
      if (!file.name.toLowerCase().endsWith(".json") && file.type !== "application/json") {
        throw new Error("Please choose a JSON file.");
      }
      const obj = JSON.parse(await file.text());
      if (!obj || !obj.cv || typeof obj.cv !== "object") throw new Error("This file is missing CV data.");
      await loadHtml(obj.cv);
      await loadCoverLetter(obj.coverLetter);
      updatePreview();
    } catch (error) {
      console.error("Could not load the CV file:", error);
      document.querySelector(".err").innerText = `Could not load file: ${error.message}`;
    } finally {
      loadJsonEle.value = "";
    }
  };

  // Main action buttons
  setupDownload("download-pdf-btn", downloadPDF);
  setupDownload("download-docx-btn", async () => {
    const json = await getObject();
    await downloadDocx(json.cv);
  });
  setupDownload("download-json-btn", async () => {
    const json = await getObject();
    await downloadJson(json);
  });
}