let instructionsPromise;

export function readINS() {
    if (!instructionsPromise) {
        instructionsPromise = fetch(new URL("../instruction.txt", import.meta.url))
            .then((response) => {
                if (!response.ok) throw new Error(`Instruction request failed (${response.status}).`);
                return response.text();
            })
            .then((text) => {
                if (!text.trim()) throw new Error("AI instructions are empty.");
                return text;
            })
            .catch((error) => {
                instructionsPromise = undefined;
                throw error;
            });
    }
    return instructionsPromise;
}