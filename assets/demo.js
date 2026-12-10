// "Book a demo" form. Every button marked data-demo opens it; it's sent through Formspree, which
// emails the request to the address set in the Formspree dashboard (the address isn't in this page).
// Until FORMSPREE_ID is set, the buttons keep their plain link (scroll to the demo section or email).
const FORMSPREE_ID = "meakjzqe"; // from formspree.io: the part after /f/ in the form's endpoint, e.g. "xyzabcd"

(function () {
  if (!FORMSPREE_ID || typeof HTMLDialogElement !== "function") return;

  const dlg = document.createElement("dialog");
  dlg.className = "demo-dialog";
  dlg.setAttribute("aria-labelledby", "demo-form-title");
  dlg.innerHTML = `
    <button type="button" class="demo-close" aria-label="Close">×</button>
    <div class="demo-body">
      <div class="demo-intro">
        <h2 id="demo-form-title">Book a demo</h2>
        <p class="demo-lede">See PRPD Sales on your own pipeline. Tell us a little about your team and we'll be in touch within one business day.</p>
      </div>
      <form class="demo-form" novalidate>
        <div class="demo-row">
          <label>Name<input name="name" autocomplete="name" required maxlength="120"></label>
          <label>Work email<input name="email" type="email" autocomplete="email" required maxlength="200"></label>
        </div>
        <div class="demo-row">
          <label>Company<input name="company" autocomplete="organization" required maxlength="160"></label>
          <label><span>Job title <span class="opt">(optional)</span></span><input name="title" autocomplete="organization-title" maxlength="160"></label>
        </div>
        <label><span>Sales team size <span class="opt">(optional)</span></span>
          <select name="team_size">
            <option value="">Choose…</option>
            <option>1–10 reps</option><option>11–50 reps</option><option>51–200 reps</option>
            <option>201–1,000 reps</option><option>More than 1,000 reps</option>
          </select>
        </label>
        <label><span>Anything we should know? <span class="opt">(optional)</span></span><textarea name="message" rows="3" maxlength="2000"></textarea></label>
        <input type="hidden" name="_subject" value="PRPD Sales demo request">
        <input type="text" name="_gotcha" class="demo-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="demo-privacy">We use these details only to reply to your request and arrange your demo. See our <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</p>
        <p class="demo-status" role="status" aria-live="polite"></p>
        <button class="btn demo-submit" type="submit">Request a demo</button>
      </form>
      <div class="demo-done" hidden>
        <h2>Thanks, we've got it</h2>
        <p class="demo-lede">We'll reply to <strong class="demo-done-email"></strong> within one business day to find a time.</p>
        <button type="button" class="btn demo-close-btn">Close</button>
      </div>
    </div>`;
  document.body.appendChild(dlg);

  const form = dlg.querySelector("form");
  const status = dlg.querySelector(".demo-status");
  const submit = dlg.querySelector(".demo-submit");
  const done = dlg.querySelector(".demo-done");
  const intro = dlg.querySelector(".demo-intro");

  const open = () => {
    intro.hidden = form.hidden = false;
    done.hidden = true;
    status.textContent = "";
    status.classList.remove("err");
    dlg.showModal();
    form.elements.name.focus();
  };
  const close = () => dlg.close();

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-demo]");
    if (!b) return;
    e.preventDefault();
    if (typeof window.gtag === "function") window.gtag("event", "demo_form_open");
    open();
  });
  dlg.querySelector(".demo-close").onclick = close;
  dlg.querySelector(".demo-close-btn").onclick = close;
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); }); // click outside

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.classList.remove("err");
    const bad = [...form.querySelectorAll("[required]")].find((el) => !el.value.trim() || !el.checkValidity());
    if (bad) {
      status.textContent = bad.name === "email" && bad.value.trim() ? "Please enter a valid work email." : "Please fill in your name, work email and company.";
      status.classList.add("err");
      bad.focus();
      return;
    }
    submit.disabled = true;
    status.textContent = "Sending…";
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.errors?.map((x) => x.message).join(" ") || "");
      }
      // Google Analytics: count a successful demo request (mark generate_lead as a key event in GA4).
      if (typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", { form_name: "demo_request", team_size: form.elements.team_size.value || "not given" });
      }
      dlg.querySelector(".demo-done-email").textContent = form.elements.email.value.trim();
      form.reset();
      intro.hidden = form.hidden = true;
      done.hidden = false;
      done.querySelector(".demo-close-btn").focus();
      status.textContent = "";
    } catch (err) {
      status.innerHTML = "";
      status.append(`That didn't send${err.message ? ` (${err.message})` : ""}. Please try again, or email `);
      const a = Object.assign(document.createElement("a"), { href: "mailto:sales@prpdsales.com?subject=PRPD%20Sales%20demo", textContent: "sales@prpdsales.com" });
      status.append(a, ".");
      status.classList.add("err");
    } finally {
      submit.disabled = false;
    }
  });
})();
