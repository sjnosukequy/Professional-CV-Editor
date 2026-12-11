const dir = "./assets/icons/"
// Fetch SVG component by name
export async function getIcon(name) {
  try {
    const link = `${dir}${encodeURIComponent(name)}.svg`;
    const response = await fetch(link);
    return response;
  } catch (error) {
    console.error(`Failed to fetch icon: ${name}`, error);
    return null;
  }
}
export function renderIcon(name, textColor = false, alt = "") {
    const elements = document.querySelectorAll(`i.icon-${name}`);
    elements.forEach(async (el) => {
        const response = await getIcon(name);
        const svgText = await response?.text();
        if (!svgText) return;
        el.innerHTML = svgText;
        if (textColor) {
            const svg = el.querySelector("svg");
            if (svg) {
                svg.classList.add("textColor");
            }
        }
        if (alt) {
            const svg = el.querySelector("svg");
            if (svg) {
                svg.setAttribute("aria-label", alt);
            }
        }
    });
}


export function renderAllIcons(){
    const elements = document.querySelectorAll("i[class^='icon-']");
    elements.forEach((el) => {
        const className = Array.from(el.classList).find(c => c.startsWith("icon-"));
        if (className) {
            const name = className.replace("icon-", "");
            renderIcon(name, el.classList.contains("textColor"));
        }
    });
}
