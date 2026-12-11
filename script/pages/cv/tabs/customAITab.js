import { readINS } from "../../../../utils/readINS.js";
import { loadCoverLetter, loadHtml, updatePreview } from "../../main/globalFunc.js"
const PROMPT_TEMPLATE = document.getElementById('prompt-template');
const COPY_PROMPT_BTN = document.getElementById('copy-prompt-btn');
const JSONTEXTAREA = document.getElementById('json-input');
const JSONTEXTBTN = document.getElementById('load-json-text-btn');
const JSONTEXTERROR = document.getElementById('json-text-error');
const PROMPT_STATUS = document.getElementById('prompt-status');
const RETRY_PROMPT_BTN = document.getElementById('retry-prompt-btn');
let promptReady = false;
let promptLoading = false;


async function loadCustomAIPrompt() {
  if (promptReady || promptLoading) return;
  promptLoading = true;
  PROMPT_STATUS.textContent = 'Loading AI instructions...';
  RETRY_PROMPT_BTN.hidden = true;
  COPY_PROMPT_BTN.disabled = true;
  try {
    PROMPT_TEMPLATE.value = (await readINS()).trim();
    promptReady = true;
    COPY_PROMPT_BTN.disabled = false;
    PROMPT_STATUS.textContent = '';
  } catch (error) {
    console.error('Could not load AI instructions:', error);
    PROMPT_STATUS.textContent = 'Could not load AI instructions. Please retry.';
    RETRY_PROMPT_BTN.hidden = false;
  } finally {
    promptLoading = false;
  }
}

function preprocessJsonText(raw) {
  let cleaned = raw.trim();

  // Strip ``` fences if present
  if (cleaned.startsWith('```')) {
    const end = cleaned.lastIndexOf('```');
    if (end > 3) {
      cleaned = cleaned.slice(cleaned.indexOf('\n') + 1, end).trim();
    }
  }

  // Remove [cite_start] markers
  cleaned = cleaned.replace(/\[cite_start\]/g, '');
  // Remove [cite: ...] markers
  cleaned = cleaned.replace(/\[cite:[^\]]*\]/g, '');

  return cleaned;
}

function formatJson(json) {
  const exps = json.cv.experiences || [];
  exps.forEach(exp => {
    if (Array.isArray(exp.bullets))
      exp.bullets = exp.bullets.join('\n')
  })

  const projects = json.cv.projects || [];
  projects.forEach(proj => {
    if (Array.isArray(proj.bullets))
      proj.bullets = proj.bullets.join('\n')
  })
}

function enableCopyPromt() {
  if (COPY_PROMPT_BTN && PROMPT_TEMPLATE) {
    COPY_PROMPT_BTN.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(PROMPT_TEMPLATE.value);
        // Optional: small visual feedback could be added later
      } catch (e) {
        console.error('Failed to copy prompt:', e);
      }
    });
  }
}

function enableRetryPrompt() {
  RETRY_PROMPT_BTN.addEventListener('click', loadCustomAIPrompt);
}

function enableProcessJson() {
  if (JSONTEXTAREA && JSONTEXTBTN) {
    JSONTEXTBTN.addEventListener('click', async () => {
      if (JSONTEXTERROR) {
        JSONTEXTERROR.textContent = ''
        JSONTEXTERROR.classList.toggle('text-error', true)
      };
      let raw = JSONTEXTAREA.value;
      if (!raw.trim()) {
        if (JSONTEXTERROR)
          JSONTEXTERROR.textContent = 'No JSON provided';
        return;
      }

      // Clean up fences + [cite] markers
      raw = preprocessJsonText(raw);

      try {
        const obj = JSON.parse(raw);
        if (!obj || !obj.cv) {
          if (JSONTEXTERROR)
            JSONTEXTERROR.textContent = "Invalid format: missing 'cv' field";
          return;
        }
        formatJson(obj);
        await loadHtml(obj.cv);
        if (obj.coverLetter) {
          await loadCoverLetter(obj.coverLetter);
        }
        await updatePreview();
        if (JSONTEXTERROR) {
          JSONTEXTERROR.textContent = 'Loaded CV JSON successfully';
          JSONTEXTERROR.classList.toggle('text-error', false)
        }
      } catch (e) {
        console.error('Failed to parse JSON text:', e);
        if (JSONTEXTERROR) JSONTEXTERROR.textContent = 'Invalid JSON';
      }
    });
  }
}

export async function initializeAITab() {
  JSONTEXTAREA.value = '';
  await loadCustomAIPrompt();
  enableCopyPromt();
  enableRetryPrompt();
  enableProcessJson();
}
