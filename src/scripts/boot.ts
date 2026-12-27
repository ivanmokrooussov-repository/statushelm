import { messageOf, runTool } from "./run.ts";

export function boot(): void {
  const root = document.querySelector<HTMLElement>("#tool-app");
  if (!root?.dataset.tool) return;
  const out = root.querySelector<HTMLElement>("[data-out]");
  if (!out) return;
  root.addEventListener("click", (event) => {
    const copyNote = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
    if (copyNote) {
      const note = root.querySelector<HTMLElement>("[data-note]")?.textContent ?? "";
      void navigator.clipboard.writeText(note).then(
        () => { copyNote.textContent = "Copied"; },
        () => { copyNote.textContent = "Copy failed. Select the note instead."; },
      );
      return;
    }
    const copyLink = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-copy-link]");
    if (!copyLink) return;
    void navigator.clipboard.writeText(location.href).then(
      () => { copyLink.textContent = "Link copied"; },
      () => { copyLink.textContent = "Copy failed. Copy the address bar instead."; },
    );
  });
  for (const form of root.querySelectorAll<HTMLFormElement>("form")) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const submitter = event.submitter instanceof HTMLButtonElement ? event.submitter : form.querySelector("button");
      const action = event.submitter instanceof HTMLButtonElement ? event.submitter.name : "";
      writeShareUrl(root.dataset.tool || "", form);
      void render(root.dataset.tool || "", form, out, submitter, action);
    });
  }
  fillFromUrl(root);
  const first = root.querySelector<HTMLFormElement>("form");
  if (first && shouldAutorun(root.dataset.tool || "")) {
    const button = first.querySelector<HTMLButtonElement>("button[type='submit']");
    void render(root.dataset.tool || "", first, out, button, "");
  }
}

function params(): URLSearchParams {
  return new URLSearchParams(location.search);
}

function setField(form: HTMLFormElement, name: string, value: string | null): void {
  if (!value) return;
  const element = form.elements.namedItem(name);
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
    element.value = value;
  }
}

function fillFromUrl(root: HTMLElement): void {
  const query = params();
  const form = root.querySelector<HTMLFormElement>("form");
  if (!form) return;
  setField(form, "host", query.get("host"));
  setField(form, "url", query.get("url"));
  setField(form, "type", query.get("type"));
  setField(form, "resolver", query.get("resolver"));
  setField(form, "amount", query.get("amount"));
  setField(form, "period", query.get("period"));
  setField(form, "mode", query.get("mode"));
  const search = document.getElementById("code-q");
  if (search instanceof HTMLInputElement && query.get("q")) {
    search.value = query.get("q") ?? "";
    search.dispatchEvent(new Event("input"));
  }
}

function shouldAutorun(slug: string): boolean {
  const query = params();
  if (slug === "dns-lookup" || slug === "tls-certificate" || slug === "domain-registration") return Boolean(query.get("host"));
  if (slug === "http-check") return Boolean(query.get("url"));
  if (slug === "sla-calculator") return Boolean(query.get("amount"));
  return false;
}

function writeShareUrl(slug: string, form: HTMLFormElement): void {
  const query = new URLSearchParams();
  const take = (name: string) => {
    const element = form.elements.namedItem(name);
    if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) {
      const value = element.value.trim();
      if (value) query.set(name, value);
    }
  };
  if (slug === "dns-lookup") {
    take("host"); take("type"); take("resolver");
  } else if (slug === "tls-certificate" || slug === "domain-registration") {
    take("host");
  } else if (slug === "http-check") {
    take("url");
  } else if (slug === "sla-calculator") {
    take("mode"); take("amount"); take("period");
  } else {
    return;
  }
  const next = `${location.pathname}${query.toString() ? `?${query}` : ""}`;
  history.replaceState(null, "", next);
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
