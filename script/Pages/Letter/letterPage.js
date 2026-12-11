export function initializeLetterPage() {
  const letter = document.getElementById("Cover-letter");
  const letterPreview = document.getElementById("letter-preview");

  function updateLetterPreview() {
    const text = letter.value;
    letterPreview.textContent = text || "Your cover letter preview will appear here as you write.";
    letterPreview.classList.toggle("letter-placeholder", !text);
  }

  letter.addEventListener("input", updateLetterPreview);
  letter.addEventListener("change", updateLetterPreview);
  updateLetterPreview();
}
