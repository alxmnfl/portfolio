// ---------- Contact form (Web3Forms) ----------
// Get a free access key at https://web3forms.com (sent to the inbox that should receive inquiries).
// The key is public by design; it only allows sending submissions to that inbox.
(() => {
  const WEB3FORMS_ACCESS_KEY = "2771b663-8e1a-4579-894f-5b354f64ae0b";
  const FALLBACK_EMAIL = "alexmonfiel@gmail.com";

  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");
  const sendButton = form.querySelector(".btn-send");
  const formBody = form.querySelector(".inquiry-body");
  const successPanel = document.getElementById("formSent");

  function showSuccess(name, email) {
    document.getElementById("sentName").textContent = name;
    document.getElementById("sentEmail").textContent = email;
    formBody.hidden = true;
    successPanel.hidden = false;
    successPanel.querySelector("h3").focus();
  }

  function showForm() {
    successPanel.hidden = true;
    formBody.hidden = false;
    note.textContent = "";
    form.querySelector("input[name='name']").focus();
  }

  async function sendInquiry(data) {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New inquiry: ${data.project} (from ${data.name})`,
        from_name: "Portfolio contact form",
        ...data,
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || "Request failed");
    }
  }

  document.getElementById("sendAnother").addEventListener("click", showForm);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));

    // Honeypot: real users never fill this hidden field.
    if (data.botcheck) return;
    delete data.botcheck;

    sendButton.disabled = true;
    note.textContent = "Sending…";

    try {
      await sendInquiry(data);
      note.textContent = "";
      form.reset();
      showSuccess(data.name, data.email);
    } catch (error) {
      console.error("Contact form error:", error);
      note.textContent = `Sorry, something went wrong. Please email me directly at ${FALLBACK_EMAIL}.`;
    } finally {
      sendButton.disabled = false;
    }
  });
})();
