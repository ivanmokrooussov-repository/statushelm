import { messageOf, runTool } from "./run.ts";

export function boot(): void {
  const root = document.querySelector<HTMLElement>("#tool-app");
  if (!root?.dataset.tool) return;
  const out = root.querySelector<HTMLElement>("[data-out]");
  if (!out) return;
  root.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
    if (!button) return;
    const note = root.querySelector<HTMLElement>("[data-note]")?.textContent ?? "";
    void navigator.clipboard.writeText(note).then(
      () => { button.textContent = "Copied"; },
      () => { button.textContent = "Copy failed. Select the note instead."; },
    );
  });
  for (const form of root.querySelectorAll<HTMLFormElement>("form")) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const submitter = event.submitter instanceof HTMLButtonElement ? event.submitter : form.querySelector("button");
      const action = event.submitter instanceof HTMLButtonElement ? event.submitter.name : "";
      void render(root.dataset.tool || "", form, out, submitter, action);
    });
  }
}

async function render(slug: string, form: HTMLFormElement, out: HTMLElement, button: HTMLButtonElement | null, action: string): Promise<void> {
  const label = button?.textContent ?? "Check";
  if (button) {
    button.disabled = true;
    button.textContent = "Working…";
  }
  out.innerHTML = "<p>Working…</p>";
  try {
    out.innerHTML = await runTool(slug, form, action);
  } catch (error) {
    out.innerHTML = `<p class="err">${messageOf(error).replace(/[&<>]/g, (char) => (char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;"))}</p>`;
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = label;
    }
  }
}
