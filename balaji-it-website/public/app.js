const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

const tabs = document.querySelectorAll(".course-tab");
const cards = document.querySelectorAll(".course-card");
tabs.forEach(tab => tab.addEventListener("click", () => {
  tabs.forEach(item => {
    item.classList.remove("active");
    item.setAttribute("aria-selected", "false");
  });
  tab.classList.add("active");
  tab.setAttribute("aria-selected", "true");
  const filter = tab.dataset.filter;
  cards.forEach(card => {
    card.hidden = filter !== "all" && card.dataset.category !== filter;
  });
}));

document.getElementById("year").textContent = new Date().getFullYear();

const form = document.getElementById("enquiry-form");
const status = document.getElementById("form-status");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const nameError = document.getElementById("name-error");
const phoneError = document.getElementById("phone-error");

nameInput.addEventListener("input", () => {
  const hasNumber = [...nameInput.value].some(char => char >= "0" && char <= "9");
  const showError = nameInput.value.length > 0 && hasNumber;
  nameInput.setCustomValidity(showError ? "Please enter a name using letters and spaces only." : "");
  nameError.textContent = showError ? "Please use letters and spaces only." : "";
  nameInput.setAttribute("aria-invalid", String(showError));
});

phoneInput.addEventListener("input", () => {
  phoneInput.value = phoneInput.value.replace(/\\D/g, "").slice(0, 10);
  const showError = phoneInput.value.length > 0 && phoneInput.value.length !== 10;
  phoneInput.setCustomValidity(showError ? "Please enter exactly 10 digits." : "");
  phoneError.textContent = showError ? "Please enter exactly 10 digits." : "";
  phoneInput.setAttribute("aria-invalid", String(showError));
});

form.addEventListener("reset", () => {
  nameInput.setCustomValidity("");
  phoneInput.setCustomValidity("");
  nameError.textContent = "";
  phoneError.textContent = "";
  nameInput.setAttribute("aria-invalid", "false");
  phoneInput.setAttribute("aria-invalid", "false");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const original = button.innerHTML;
  button.disabled = true;
  button.querySelector("span").textContent = "Sending…";
  status.className = "form-status";
  status.textContent = "Submitting your enquiry securely…";

  const data = Object.fromEntries(new FormData(form).entries());
  data.phone = "+91" + phoneInput.value;
  try {
    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to submit your enquiry.");
    form.reset();
    status.className = "form-status success";
    status.textContent = "Thank you. Your enquiry has been received.";
  } catch (error) {
    status.className = "form-status error";
    status.textContent = error.message || "Something went wrong. Please call us instead.";
  } finally {
    button.disabled = false;
    button.innerHTML = original;
  }
});


// Lightweight English/Hindi language switch. Course names and phone numbers stay unchanged.
const languageButton = document.querySelector('.language-toggle');
const translations = {
  hi: {
    '.announcement a': 'हमसे बात करें ↗',
    '.nav-links a[href="#about"]': 'हमारे बारे में',
    '.nav-links a[href="#courses"]': 'कोर्स',
    '.nav-links a[href="#approach"]': 'हमें क्यों चुनें',
    '.nav-links a[href="#contact"]': 'संपर्क',
    '.nav-cta': 'अभी पूछताछ करें ↗',
    '.eyebrow': 'ऐसे कौशल सीखें जो आगे बढ़ने में मदद करें',
    '.hero h1': 'अपना अगला <br><em>कदम</em> समझदारी से बढ़ाएँ।',
    '.hero-lede': 'आत्मविश्वास के साथ आगे बढ़ने के लिए व्यावहारिक कंप्यूटर शिक्षा और करियर-केंद्रित प्रशिक्षण।',
    '.hero-actions .button': 'कोर्स देखें ↗',
    '.hero-actions .text-link': 'सलाहकार से बात करें ↗',
    '#about .section-label': '01 · शुरुआत यहीं से',
    '#about h2': 'तकनीक आगे बढ़ती है।<br><span>आप भी बढ़ें।</span>',
    '.intro-copy p': 'Balaji IT में सीखना नई संभावनाओं की ओर एक व्यावहारिक पहला कदम है। कंप्यूटर, ऑफिस टूल्स, अकाउंटिंग सॉफ्टवेयर और प्रोग्रामिंग कोर्स देखें।',
    '.underlined-link': 'अपने लिए सही कोर्स चुनें ↗',
    '.courses-heading h2': 'अपनी <br><em>शुरुआत चुनें।</em>',
    '.courses-heading > p': 'बुनियादी कंप्यूटर ज्ञान से लेकर विशेष कौशल तक, उपलब्ध प्रोग्राम देखें।',
    '.course-tab[data-filter="all"]': 'सभी कोर्स',
    '.course-tab[data-filter="computer"]': 'कंप्यूटर कौशल',
    '.course-tab[data-filter="professional"]': 'प्रोफेशनल',
    '.course-tab[data-filter="academic"]': 'शैक्षणिक',
    '.course-footnote': 'कोर्स की उपलब्धता, योग्यता, अवधि और प्रमाणपत्र की जानकारी संस्थान से पुष्टि करें।',
    '#approach .section-label': '03 · Balaji का तरीका',
    '.approach h2': 'अच्छी शिक्षा की शुरुआत <em>स्पष्टता से।</em>',
    '.approach-list article:nth-child(1) h3': 'सही कोर्स चुनें',
    '.approach-list article:nth-child(1) p': 'फैसला लेने से पहले उपलब्ध प्रोग्राम समझें और संस्थान से बात करें।',
    '.approach-list article:nth-child(2) h3': 'व्यावहारिक कौशल सीखें',
    '.approach-list article:nth-child(2) p': 'उपयोगी कंप्यूटर और प्रोफेशनल कौशल पर आधारित कोर्स देखें।',
    '.approach-list article:nth-child(3) h3': 'अगला कदम बढ़ाएँ',
    '.approach-list article:nth-child(3) p': 'एडमिशन, कोर्स और सही शुरुआत के बारे में पूछने के लिए संपर्क करें।',
    '.contact-copy h2': 'आपकी नई शुरुआत<br>हो सकती है <em>यहाँ।</em>',
    '.contact-copy > p': 'कोर्स या एडमिशन से जुड़ा सवाल है? अपनी जानकारी भेजें, हमारी टीम आपसे संपर्क करेगी।',
    '.enquiry-form label[for="name"]': 'आपका नाम',
    '.enquiry-form label[for="phone"]': 'मोबाइल नंबर',
    '.enquiry-form label[for="course"]': 'आप किस कोर्स में रुचि रखते हैं?',
    '.enquiry-form label[for="message"]': 'आपका सवाल (वैकल्पिक)',
    '#name': null,
    '.button-dark span': 'पूछताछ भेजें',
    '.footer-top > p': 'उद्देश्य के साथ सीखें।<br>आत्मविश्वास से आगे बढ़ें।'
  }
};
const originalMarkup = new Map();
for (const selector of Object.keys(translations.hi)) {
  const el = document.querySelector(selector);
  if (el) originalMarkup.set(selector, el.innerHTML);
}
let currentLanguage = 'en';
languageButton?.addEventListener('click', () => {
  currentLanguage = currentLanguage === 'en' ? 'hi' : 'en';
  for (const [selector, english] of originalMarkup) {
    const el = document.querySelector(selector);
    if (!el) continue;
    const hindi = translations.hi[selector];
    if (currentLanguage === 'hi' && hindi !== null) el.innerHTML = hindi;
    else el.innerHTML = english;
  }
  languageButton.textContent = currentLanguage === 'en' ? 'हिन्दी' : 'English';
  document.documentElement.lang = currentLanguage;
});
