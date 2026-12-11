const tabLoads = {};
let routingInitialized = false;

function loadTab(tab) {
    if (!tabLoads[tab]) {
        const load = tab === "editor"
            ? import("./tabs/editorTab.js").then(({ initializeEditorTab }) => initializeEditorTab())
            : import("./tabs/customAITab.js").then(({ initializeAITab }) => initializeAITab());
        tabLoads[tab] = load.catch((error) => {
            delete tabLoads[tab];
            throw error;
        });
    }
    return tabLoads[tab];
}

function showTab(tab) {
    document.querySelector("#cv-editor").classList.toggle("hidden", tab !== "editor");
    document.querySelector("#your-own-ai").classList.toggle("hidden", tab !== "customAI");
    const message = "Could not load the selected tab. Switch away and back or reload the page to retry.";
    loadTab(tab).then(() => {
        const errorElement = document.querySelector(".err");
        if (errorElement.textContent === message) errorElement.textContent = "";
    }).catch((error) => {
        console.error(`Could not load ${tab} tab:`, error);
        document.querySelector(".err").textContent = message;
    });
}

export function initializeCVPage() {
    const radios = document.querySelectorAll('input[name="my_tabs"]');
    if (!routingInitialized) {
        routingInitialized = true;
        radios[0].addEventListener("change", () => showTab("editor"));
        radios[1].addEventListener("change", () => showTab("customAI"));

        document.querySelectorAll("#cv-sidebar a").forEach((link) => {
            link.addEventListener("click", () => {
                if (!radios[0].checked) {
                    radios[0].checked = true;
                    radios[0].dispatchEvent(new Event("change", { bubbles: true }));
                }
            });
        });
    }

    return loadTab(radios[0].checked ? "editor" : "customAI");
}
