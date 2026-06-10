const db = {
  students: "kabiriziStudents",
  teachers: "kabiriziTeachers",
  users: "kabiriziUsers",
  donations: "kabiriziDonations",
  gallery: "kabiriziGallery",
  news: "kabiriziNews",
  babyeyi: "kabiriziBabyeyi",
  admin: "kabiriziAdmin",
  adminPassword: "rwandafuture2026"
};

const defaults = {
  students: [
    { name: "Maya Chen", className: "Senior 4", status: "Present" },
    { name: "Ari Patel", className: "Senior 2", status: "Present" },
    { name: "Leah Brooks", className: "Senior 5", status: "Absent" }
  ],
  teachers: [
    { name: "Mr. Hakizimana", subject: "Mathematics", contact: "math@kabirizi.edu" },
    { name: "Ms. Uwase", subject: "Biology", contact: "biology@kabirizi.edu" },
    { name: "Mr. Niyonsenga", subject: "History", contact: "history@kabirizi.edu" }
  ],
  users: [],
  donations: [],
  gallery: [],
  news: [
    { category: "Academics", title: "Senior students earn regional science honors", date: "2026-05-06" },
    { category: "Arts", title: "Spring concert brings choir, strings, and jazz together", date: "2026-04-29" },
    { category: "Community", title: "Families collect 3,000 books for local reading program", date: "2026-04-18" }
  ],
  babyeyi: [
    { name: "Parent Committee", student: "All classes", phone: "+250 780 000 000", message: "Supports school-family communication" }
  ]
};

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&#039;"
}[char]));

const readData = (key, fallback = []) => {
  const stored = localStorage.getItem(key);
  if (!stored) return fallback;
  try {
    return JSON.parse(stored);
  } catch {
    return fallback;
  }
};

const writeData = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const ensureData = () => {
  Object.entries(defaults).forEach(([name, value]) => {
    if (!localStorage.getItem(db[name])) writeData(db[name], value);
  });
};

ensureData();

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("[data-nav]");
const admissionForm = document.querySelector(".admission-form");
const formNote = document.querySelector("[data-form-note]");
const loginForm = document.querySelector("[data-login-form]");
const loginNote = document.querySelector("[data-login-note]");
const signupForm = document.querySelector("[data-signup-form]");
const signupNote = document.querySelector("[data-signup-note]");
const adminPage = document.querySelector("[data-admin-page]");
const logoutButton = document.querySelector("[data-logout]");
const announcementForm = document.querySelector("[data-announcement-form]");
const adminNote = document.querySelector("[data-admin-note]");
const donationForm = document.querySelector("[data-donation-form]");
const donationNote = document.querySelector("[data-donation-note]");

const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

navToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    navLinks.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navToggle?.setAttribute("aria-label", "Open navigation");
  }
});

const initHeroSlider = () => {
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dotsWrap = document.querySelector("[data-slider-dots]");
  if (!slides.length || !dotsWrap) return;
  let active = 0;

  const showSlide = (index) => {
    active = index;
    slides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === active));
    [...dotsWrap.children].forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === active));
  };

  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show slide ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dotsWrap.appendChild(dot);
  });

  showSlide(0);
  window.setInterval(() => showSlide((active + 1) % slides.length), 5200);
};

admissionForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  admissionForm.reset();
  formNote.textContent = "Thank you. The admissions office will contact you soon.";
});

loginForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const adminPassword = String(formData.get("adminPassword")).trim();

  if (adminPassword === db.adminPassword) {
    sessionStorage.setItem(db.admin, "true");
    loginNote.classList.remove("is-error");
    loginNote.textContent = "Success. Opening the admin dashboard...";
    window.setTimeout(() => window.location.href = "admin.html", 650);
    return;
  }

  loginNote.classList.add("is-error");
  loginNote.textContent = "Invalid admin password. Please try again.";
});

signupForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(signupForm);
  const users = readData(db.users);
  const email = String(formData.get("email")).trim().toLowerCase();
  if (users.some((user) => user.email === email)) {
    signupNote.textContent = "This email already has an account.";
    return;
  }
  users.push({
    name: String(formData.get("name")).trim(),
    email,
    role: String(formData.get("role")),
    password: String(formData.get("password"))
  });
  writeData(db.users, users);
  signupForm.reset();
  signupNote.textContent = "Account created. You can now log in.";
});

if (adminPage && sessionStorage.getItem(db.admin) !== "true") {
  window.location.href = "login.html";
}

logoutButton?.addEventListener("click", () => {
  sessionStorage.removeItem(db.admin);
  window.location.href = "login.html";
});

announcementForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  announcementForm.reset();
  adminNote.textContent = "Announcement saved for review.";
});

donationForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(donationForm);
  const donations = readData(db.donations);
  donations.push({
    name: String(formData.get("name")).trim(),
    email: String(formData.get("email")).trim(),
    amount: Number(formData.get("amount")),
    purpose: String(formData.get("purpose"))
  });
  writeData(db.donations, donations);
  donationForm.reset();
  donationNote.textContent = "Thank you. Your pledge has been saved.";
  renderDonationTotal();
  renderAdmin();
});

const rowButton = (index, type) => `<button class="mini-button" type="button" data-delete-${type}="${index}">Delete</button>`;

const renderPublicStudents = () => {
  const target = document.querySelector("[data-student-directory]");
  if (!target) return;
  target.innerHTML = readData(db.students).map((student) => `<tr><td>${escapeHtml(student.name)}</td><td>${escapeHtml(student.className)}</td><td>${escapeHtml(student.status)}</td></tr>`).join("");
};

const renderPublicTeachers = () => {
  const target = document.querySelector("[data-teacher-directory]");
  if (!target) return;
  target.innerHTML = readData(db.teachers).map((teacher) => `<article class="directory-card"><h3>${escapeHtml(teacher.name)}</h3><p>${escapeHtml(teacher.subject)}</p><span>${escapeHtml(teacher.contact || "Contact pending")}</span></article>`).join("");
};

const renderBabyeyi = () => {
  document.querySelectorAll("[data-babyeyi-list]").forEach((target) => {
    target.innerHTML = readData(db.babyeyi).map((item) => {
      let attachmentHtml = '';
      if (item.attachment) {
        if (item.attachment.startsWith('data:image')) {
          attachmentHtml = `<img src="${item.attachment}" alt="${escapeHtml(item.name)}" style="max-width: 200px; margin-top: 10px;">`;
        } else if (item.attachment.startsWith('data:application/pdf')) {
          attachmentHtml = `<a href="${item.attachment}" download="${escapeHtml(item.name)}.pdf" style="display: inline-block; margin-top: 10px; padding: 5px 10px; background: #4CAF50; color: white; text-decoration: none; border-radius: 3px;">📄 Download PDF</a>`;
        }
      }
      return `<article class="directory-card babyeyi-card"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.student)}</p><span>${escapeHtml(item.phone)}</span><small>${escapeHtml(item.message || "Family contact")}</small>${attachmentHtml}</article>`;
    }).join("");
  });
};

const renderNews = () => {
  document.querySelectorAll("[data-news-list]").forEach((target) => {
    const limit = Number(target.dataset.newsLimit || 999);
    const news = readData(db.news).slice(0, limit);
    target.innerHTML = news.map((item) => `<article><p>${escapeHtml(item.category)}</p><h3>${escapeHtml(item.title)}</h3><span>${new Date(item.date).toLocaleDateString()}</span></article>`).join("");
  });
};

const renderGallery = () => {
  const target = document.querySelector("[data-gallery-list]");
  if (!target) return;
  const uploaded = readData(db.gallery).map((item) => `<figure class="uploaded-image"><img src="${item.src}" alt="${escapeHtml(item.title)}"><figcaption><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.caption || "School gallery")}</span></figcaption></figure>`).join("");
  target.insertAdjacentHTML("beforeend", uploaded);
};

const renderDonationTotal = () => {
  const target = document.querySelector("[data-donation-total]");
  if (!target) return;
  const total = readData(db.donations).reduce((sum, donation) => sum + Number(donation.amount || 0), 0);
  target.textContent = `$${total.toLocaleString()}`;
};

const renderAdmin = () => {
  if (!adminPage) return;
  const students = readData(db.students);
  const teachers = readData(db.teachers);
  const donations = readData(db.donations);
  const users = readData(db.users);
  const news = readData(db.news);
  const gallery = readData(db.gallery);
  const babyeyi = readData(db.babyeyi);

  document.querySelector("[data-count-students]").textContent = students.length;
  document.querySelector("[data-count-teachers]").textContent = teachers.length;
  document.querySelector("[data-count-accounts]").textContent = users.length;
  document.querySelector("[data-count-donations]").textContent = `$${donations.reduce((sum, item) => sum + Number(item.amount || 0), 0).toLocaleString()}`;

  document.querySelector("[data-admin-students]").innerHTML = students.map((student, index) => `<tr><td>${escapeHtml(student.name)}</td><td>${escapeHtml(student.className)}</td><td>${escapeHtml(student.status)}</td><td>${rowButton(index, "student")}</td></tr>`).join("");
  document.querySelector("[data-admin-teachers]").innerHTML = teachers.map((teacher, index) => `<tr><td>${escapeHtml(teacher.name)}</td><td>${escapeHtml(teacher.subject)}</td><td>${escapeHtml(teacher.contact || "")}</td><td>${rowButton(index, "teacher")}</td></tr>`).join("");
  document.querySelector("[data-admin-donations]").innerHTML = donations.map((donation) => `<tr><td>${escapeHtml(donation.name)}</td><td>$${Number(donation.amount || 0).toLocaleString()}</td><td>${escapeHtml(donation.purpose)}</td></tr>`).join("");
  document.querySelector("[data-admin-accounts]").innerHTML = users.map((user) => `<tr><td>${escapeHtml(user.name)}</td><td>${escapeHtml(user.email)}</td><td>${escapeHtml(user.role)}</td></tr>`).join("");
  document.querySelector("[data-admin-news]").innerHTML = news.map((item, index) => `<tr><td>${escapeHtml(item.category)}</td><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.date)}</td><td>${rowButton(index, "news")}</td></tr>`).join("");
  document.querySelector("[data-admin-babyeyi]").innerHTML = babyeyi.map((item, index) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.student)}</td><td>${escapeHtml(item.phone)}</td><td>${item.attachment ? (item.attachment.startsWith('data:image') ? '🖼️ Image' : '📄 PDF') : 'None'}</td><td>${rowButton(index, "babyeyi")}</td></tr>`).join("");
  document.querySelector("[data-admin-gallery]").innerHTML = gallery.map((item, index) => `<article><img src="${item.src}" alt="${escapeHtml(item.title)}"><div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.caption || "")}</span></div>${rowButton(index, "gallery")}</article>`).join("");
};

document.querySelector("[data-student-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const students = readData(db.students);
  students.push({ name: String(formData.get("name")).trim(), className: String(formData.get("className")).trim(), status: String(formData.get("status")) });
  writeData(db.students, students);
  event.currentTarget.reset();
  renderAdmin();
});

document.querySelector("[data-teacher-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const teachers = readData(db.teachers);
  teachers.push({ name: String(formData.get("name")).trim(), subject: String(formData.get("subject")).trim(), contact: String(formData.get("contact")).trim() });
  writeData(db.teachers, teachers);
  event.currentTarget.reset();
  renderAdmin();
});

document.querySelector("[data-news-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const news = readData(db.news);
  news.unshift({ category: String(formData.get("category")).trim(), title: String(formData.get("title")).trim(), date: String(formData.get("date")) });
  writeData(db.news, news);
  event.currentTarget.reset();
  renderAdmin();
});

document.querySelector("[data-babyeyi-form]")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const attachment = formData.get("attachment");
  const babyeyi = readData(db.babyeyi);
  
  const entry = {
    name: String(formData.get("name")).trim(),
    student: String(formData.get("student")).trim(),
    phone: String(formData.get("phone")).trim(),
    message: String(formData.get("message")).trim()
  };
  
  if (attachment instanceof File && attachment.size) {
    entry.attachment = await readFileAsDataUrl(attachment);
  }
  
  babyeyi.unshift(entry);
  writeData(db.babyeyi, babyeyi);
  event.currentTarget.reset();
  renderAdmin();
  renderBabyeyi();
});

document.querySelector("[data-gallery-form]")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const file = formData.get("image");
  if (!(file instanceof File) || !file.size) return;
  const gallery = readData(db.gallery);
  gallery.unshift({
    title: String(formData.get("title")).trim(),
    caption: String(formData.get("caption")).trim(),
    src: await readFileAsDataUrl(file)
  });
  writeData(db.gallery, gallery);
  event.currentTarget.reset();
  renderAdmin();
});

document.addEventListener("click", (event) => {
  [
    ["student", db.students],
    ["teacher", db.teachers],
    ["news", db.news],
    ["babyeyi", db.babyeyi],
    ["gallery", db.gallery]
  ].forEach(([type, key]) => {
    const button = event.target.closest(`[data-delete-${type}]`);
    if (!button) return;
    const items = readData(key);
    items.splice(Number(button.dataset[`delete${type[0].toUpperCase()}${type.slice(1)}`]), 1);
    writeData(key, items);
    renderAdmin();
  });
});

document.querySelector("[data-clear-students]")?.addEventListener("click", () => { writeData(db.students, []); renderAdmin(); });
document.querySelector("[data-clear-teachers]")?.addEventListener("click", () => { writeData(db.teachers, []); renderAdmin(); });
document.querySelector("[data-clear-news]")?.addEventListener("click", () => { writeData(db.news, []); renderAdmin(); });
document.querySelector("[data-clear-babyeyi]")?.addEventListener("click", () => { writeData(db.babyeyi, []); renderAdmin(); });
document.querySelector("[data-clear-gallery]")?.addEventListener("click", () => { writeData(db.gallery, []); renderAdmin(); });

initHeroSlider();
renderPublicStudents();
renderPublicTeachers();
renderBabyeyi();
renderNews();
renderGallery();
renderDonationTotal();
renderAdmin();