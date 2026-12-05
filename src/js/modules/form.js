// Forms: inline validation, plan preselect (?plan=), submit to the form's own action
// with fetch, and success/error states. Without JavaScript the form still submits natively.
const REQUIRED = {
  email: "Enter your email address.",
  name: "Enter your name.",
  message: "Write a message before sending.",
};
const INVALID = {
  email: "Enter a valid email address, like name@example.com.",
};

function check(field) {
  const err = document.getElementById(`${field.id}-error`);
  let msg = "";
  if (field.validity.valueMissing)
    msg = REQUIRED[field.name] || "This field is required.";
  else if (field.validity.typeMismatch)
    msg = INVALID[field.name] || "Check this value.";
  field.setAttribute("aria-invalid", String(Boolean(msg)));
  if (err) {
    err.textContent = msg;
    err.hidden = !msg;
  }
  return !msg;
}

function initPlan(form) {
  const select = form.querySelector('select[name="plan"]');
  const note = document.querySelector("[data-plan-note]");
  const button = form.querySelector("[data-submit]");
  if (!select || !note || !button) return;
  const wanted = new URLSearchParams(location.search).get("plan");
  if (wanted && [...select.options].some((o) => o.value === wanted))
    select.value = wanted;
  const sync = () => {
    const opt = select.selectedOptions[0];
    button.textContent = opt.dataset.button;
    note.textContent = opt.dataset.note;
  };
  select.addEventListener("change", sync);
  sync();
}

function initForm(form) {
  form.noValidate = true; // custom messages replace the browser's
  initPlan(form);
  const fields = [
    ...form.querySelectorAll("input[required], textarea[required]"),
  ];
  const button = form.querySelector("[data-submit]");
  const error = form.querySelector("[data-error]");
  const success = form.parentElement.querySelector("[data-success]");

  fields.forEach((f) =>
    f.addEventListener("blur", () => {
      if (f.value) check(f);
    }),
  );
  fields.forEach((f) =>
    f.addEventListener("input", () => {
      if (f.getAttribute("aria-invalid") === "true") check(f);
    }),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.hidden = true;
    const bad = fields.filter((f) => !check(f));
    if (bad.length) {
      bad[0].focus();
      return;
    }

    const label = button.textContent;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = "Sending…";
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      const email = form.querySelector('[name="email"]');
      const slot = success.querySelector("[data-email]");
      if (email && slot) slot.textContent = email.value;
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch {
      error.hidden = false;
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.textContent = label;
    }
  });
}

export function initForms() {
  document.querySelectorAll("form[data-form]").forEach(initForm);
}
