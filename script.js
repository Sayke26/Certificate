const page = document.body.dataset.page || "home";

const ACCOUNT_STORE_KEY = "bhf_user_database";
const LEGACY_ACCOUNT_STORE_KEY = "bhf_accounts";
const AUTH_STATE_KEY = "bhf_auth";
const CONTENT_STORE_KEY = "bhf_admin_content";
const CERT_STORE_KEY = "bhf_certificate_records";
const COURSE_STORE_KEY = "bhf_course_catalog";
const ENROLLMENT_STORE_KEY = "bhf_user_enrollments";
const ADMIN_EMAIL = "admin@bhf.com";

const normalizeCourseTitle = (title) => {
  return (title || "").trim().toLowerCase();
};

const getSavedCourses = () => {
  const stored = localStorage.getItem(COURSE_STORE_KEY);
  try {
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveSavedCourses = (courses) => {
  localStorage.setItem(COURSE_STORE_KEY, JSON.stringify(courses));
};

const findSavedCourse = (title) => {
  const normalized = normalizeCourseTitle(title);
  return getSavedCourses().find((course) => normalizeCourseTitle(course.title) === normalized) || null;
};

const updateSavedCourse = (title, updates) => {
  const courses = getSavedCourses();
  const normalized = normalizeCourseTitle(title);
  const index = courses.findIndex((item) => normalizeCourseTitle(item.title) === normalized);
  if (index === -1) return null;
  courses[index] = { ...courses[index], ...updates };
  saveSavedCourses(courses);
  return courses[index];
};

const removeSavedCourse = (title) => {
  const courses = getSavedCourses();
  const normalized = normalizeCourseTitle(title);
  const filtered = courses.filter((course) => normalizeCourseTitle(course.title) !== normalized);
  saveSavedCourses(filtered);
  return filtered;
};

const addSavedCourse = (course) => {
  const courses = getSavedCourses();
  const normalized = normalizeCourseTitle(course.title);
  const existingIndex = courses.findIndex((item) => normalizeCourseTitle(item.title) === normalized);
  if (existingIndex >= 0) {
    courses[existingIndex] = { ...courses[existingIndex], ...course };
  } else {
    courses.push(course);
  }
  saveSavedCourses(courses);
  return course;
};

const getCourseCatalog = () => {
  const saved = getSavedCourses();
  const savedMap = saved.reduce((map, course) => {
    map[normalizeCourseTitle(course.title)] = course;
    return map;
  }, {});

  const base = typeof BHF_COURSES !== "undefined"
    ? BHF_COURSES.map((course) => savedMap[normalizeCourseTitle(course.title)] || course)
    : [];

  const extra = saved.filter(
    (course) => !base.some((baseCourse) => normalizeCourseTitle(baseCourse.title) === normalizeCourseTitle(course.title))
  );

  return [...base, ...extra];
};

const getEnrollments = () => {
  const stored = localStorage.getItem(ENROLLMENT_STORE_KEY);
  try {
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const saveEnrollments = (enrollments) => {
  localStorage.setItem(ENROLLMENT_STORE_KEY, JSON.stringify(enrollments));
};

const mergeCoursesWithSaved = (defaultCourses) => {
  const savedCourses = getSavedCourses();
  const normalizedSaved = savedCourses.reduce((map, course) => {
    map[normalizeCourseTitle(course.title)] = course;
    return map;
  }, {});

  const merged = defaultCourses.map((course) => {
    const saved = normalizedSaved[normalizeCourseTitle(course.title)];
    return saved ? { ...course, ...saved } : course;
  });

  const extraSaved = savedCourses.filter(
    (course) => !merged.some((item) => normalizeCourseTitle(item.title) === normalizeCourseTitle(course.title))
  );

  return [...merged, ...extraSaved];
};

/* =============================================
   BHF Course Catalog (defined early for page logic)
   Edit titles, descriptions, and images here —
   both programs.html and course-detail.html read
   from this single list.
============================================= */
const BHF_COURSES = [
  // ---------- Hospitality Management ----------
  { title: "Hospitality Management Fundamentals", category: "Hospitality Management",
    desc: "Learn the core concepts of hotel and resort operations, guest relations, and industry standards.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Front Office Operations", category: "Hospitality Management",
    desc: "Master check-in/check-out procedures, reservation systems, billing, and guest service management.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Food & Beverage Service Management", category: "Hospitality Management",
    desc: "Understand restaurant operations, menu planning, table service, and quality control.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Housekeeping & Accommodation Management", category: "Hospitality Management",
    desc: "Learn room maintenance, sanitation standards, linen management, and facility safety protocols.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Tourism & Travel Services", category: "Hospitality Management",
    desc: "Study tour planning, destination management, ticketing, and customer service in the travel industry.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },

  // ---------- Accounting & Finance ----------
  { title: "Basic Bookkeeping & Accounting", category: "Accounting & Finance",
    desc: "Learn double-entry bookkeeping, recording transactions, and preparing basic financial statements.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Financial Reporting & Analysis", category: "Accounting & Finance",
    desc: "Understand how to prepare, interpret, and analyze financial reports for business decision-making.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Taxation & Business Compliance", category: "Accounting & Finance",
    desc: "Get familiar with local tax laws, filing requirements, payroll accounting, and government regulations.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Accounting Software Applications", category: "Accounting & Finance",
    desc: "Hands-on training in QuickBooks, Xero, and other tools used to manage business finances.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Cost Accounting & Budgeting", category: "Accounting & Finance",
    desc: "Learn to calculate production costs, prepare budgets, and control expenses for profitability.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },

  // ---------- Information Technology ----------
  { title: "Computer Systems Servicing", category: "Information Technology",
    desc: "Learn to assemble, install, configure, and maintain computer hardware and software systems.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Office Productivity Applications", category: "Information Technology",
    desc: "Master Microsoft Office and Google Workspace to improve efficiency in daily business tasks.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Web Design & Development", category: "Information Technology",
    desc: "Learn HTML, CSS, and JavaScript to build functional, responsive, and user-friendly websites.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Computer Networking & Security", category: "Information Technology",
    desc: "Understand network setup, connectivity, basic security, and troubleshooting for small businesses.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Digital Literacy & Online Safety", category: "Information Technology",
    desc: "Learn how to use technology safely, manage data, and protect information online.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },

  // ---------- Business & Management ----------
  { title: "Business Administration", category: "Business & Management",
    desc: "Learn organizational structure, operations planning, and management principles for daily business.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Entrepreneurship & Business Planning", category: "Business & Management",
    desc: "Develop business ideas, write a business plan, and learn how to start and manage your own enterprise.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Human Resource Management", category: "Business & Management",
    desc: "Study recruitment, employee relations, training, performance evaluation, and labor laws.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Marketing & Sales Strategy", category: "Business & Management",
    desc: "Learn market research, branding, advertising, and techniques to attract and retain customers.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Leadership & Workplace Supervision", category: "Business & Management",
    desc: "Develop skills to lead teams, solve problems, and improve productivity in the workplace.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },

  // ---------- Professional Skills ----------
  { title: "Customer Service Excellence", category: "Professional Skills",
    desc: "Build communication and conflict resolution skills to deliver high-quality service to clients.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Occupational Health & Safety", category: "Professional Skills",
    desc: "Learn safety standards, risk management, and emergency procedures to maintain a safe workplace.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Business Communication & Etiquette", category: "Professional Skills",
    desc: "Improve written and verbal communication, professional correspondence, and workplace manners.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" },
  { title: "Time & Task Management", category: "Professional Skills",
    desc: "Learn how to organize work, set priorities, and improve personal and team productivity.",
    img: "REPLACE_WITH_YOUR_IMAGE_LINK" }
];

/* =============================================
   Generic placeholder lesson modules per course.
   Replace "content" with your real lesson text —
   the structure (array of {title, content}) stays
   the same so course-detail.html keeps working.
============================================= */
function getModulesFor(courseTitle) {
  return [
    {
      title: "Module 1: Introduction & Overview",
      content: `This module introduces the key concepts, terminology, and real-world context of "${courseTitle}". Replace this placeholder text with your actual lesson content — definitions, examples, and learning objectives for this section.`
    },
    {
      title: "Module 2: Core Principles",
      content: `This module covers the core principles and standard practices used in "${courseTitle}". Replace this placeholder text with your detailed lesson material, including step-by-step explanations and examples relevant to this topic.`
    },
    {
      title: "Module 3: Practical Application",
      content: `This module focuses on applying what was learned in "${courseTitle}" to real, practical scenarios. Replace this placeholder text with case studies, sample procedures, or guided exercises.`
    },
    {
      title: "Module 4: Standards & Best Practices",
      content: `This module reviews the standards, safety considerations, and best practices expected in "${courseTitle}". Replace this placeholder text with the specific guidelines and checklists learners should know before taking the exam.`
    }
  ];
}

/* =============================================
   Generic placeholder exam bank — 20 multiple
   choice questions per course. Replace the
   "questions" array contents with your real exam
   questions later; keep the same shape:
   { q: "...", options: ["A","B","C","D"], answer: 0 }
   (answer = index of the correct option)
============================================= */
function getExamFor(courseTitle) {
  const questions = [];
  for (let i = 1; i <= 20; i++) {
    questions.push({
      q: `Sample question ${i} for "${courseTitle}". Replace this with a real exam question.`,
      options: [
        "Replace with correct answer",
        "Replace with distractor option B",
        "Replace with distractor option C",
        "Replace with distractor option D"
      ],
      answer: 0
    });
  }
  return questions;
}

const normalizeCertificateCode = (code) => {
  return (code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
};

const getCertificates = () => {
  const stored = localStorage.getItem(CERT_STORE_KEY);
  try {
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveCertificates = (certificates) => {
  localStorage.setItem(CERT_STORE_KEY, JSON.stringify(certificates));
};

const saveCertificateRecord = (certificate) => {
  const certificates = getCertificates();
  certificates.push(certificate);
  saveCertificates(certificates);
  return certificate;
};

const findCertificateRecord = (code) => {
  const normalized = normalizeCertificateCode(code);
  return getCertificates().find((cert) => cert.code === normalized) || null;
};

const findUserCertificate = (email, course) => {
  const normalizedEmail = (email || "").trim().toLowerCase();
  return getCertificates().find((cert) => cert.email.toLowerCase() === normalizedEmail && cert.course === course) || null;
};

const getUserCertificates = (email) => {
  const normalizedEmail = (email || "").trim().toLowerCase();
  return getCertificates().filter((cert) => cert.email.toLowerCase() === normalizedEmail);
};

const generateCertificateCode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomPart = "";
  for (let i = 0; i < 13; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `BHF${randomPart}`;
};

const createCertificateFor = ({ name, course, email, score, total }) => {
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const code = generateCertificateCode();
  const certificate = {
    code,
    name,
    course,
    email,
    score,
    total,
    date,
    valid: true,
    issuedAt: new Date().toISOString()
  };
  return saveCertificateRecord(certificate);
};

const getCertificateStatusText = (certificate) => {
  if (!certificate) return "Invalid certificate.";
  return certificate.valid ? "Active" : "Revoked";
};

const getContentOverrides = () => {
  const stored = localStorage.getItem(CONTENT_STORE_KEY);
  try {
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const ADMIN_TEXT_TAGS = ["P", "SPAN", "H1", "H2", "H3", "H4", "H5", "H6", "DIV", "A", "LI", "STRONG", "EM"];
const ADMIN_IMAGE_TAGS = ["IMG"];
const BLOCKED_ADMIN_TAGS = ["HTML", "HEAD", "BODY", "SCRIPT", "STYLE", "NAV", "HEADER", "FOOTER", "FORM", "INPUT", "TEXTAREA", "SELECT", "OPTION", "BUTTON", "LABEL"];

const saveContentOverride = (pageKey, selector, content, type = "text") => {
  const overrides = getContentOverrides();
  overrides[pageKey] = overrides[pageKey] || {};
  overrides[pageKey][selector] = { type, value: content };
  localStorage.setItem(CONTENT_STORE_KEY, JSON.stringify(overrides));
};

const clearContentOverride = (pageKey, selector) => {
  const overrides = getContentOverrides();
  if (!overrides[pageKey]) return;
  delete overrides[pageKey][selector];
  if (Object.keys(overrides[pageKey]).length === 0) {
    delete overrides[pageKey];
  }
  localStorage.setItem(CONTENT_STORE_KEY, JSON.stringify(overrides));
};

const applyContentOverrides = (pageKey) => {
  const overrides = getContentOverrides();
  const pageOverrides = overrides[pageKey] || {};
  Object.entries(pageOverrides).forEach(([selector, entry]) => {
    try {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element) => {
        if (!element) return;
        if (entry && typeof entry === "object") {
          if (entry.type === "image" && element.tagName === "IMG") {
            element.src = entry.value;
          } else if (entry.type === "text" && ADMIN_TEXT_TAGS.includes(element.tagName)) {
            element.textContent = entry.value;
          }
        }
      });
    } catch (error) {
      console.warn(`Skipped invalid override selector: ${selector}`, error);
    }
  });
};

const isValidImageUrl = (url) => {
  try {
    const parsed = new URL(url, window.location.href);
    return ["http:", "https:", "data:"].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const isSafeAdminElement = (element) => {
  if (!element) return false;
  const tag = element.tagName;
  if (BLOCKED_ADMIN_TAGS.includes(tag)) return false;
  return ADMIN_TEXT_TAGS.includes(tag) || ADMIN_IMAGE_TAGS.includes(tag);
};


const isAdmin = () => {
  const auth = getAuth();
  const normalizedEmail = auth?.email?.trim().toLowerCase();
  return Boolean(auth && (auth.role === "admin" || normalizedEmail === ADMIN_EMAIL));
};

const renderAdminHeaderNav = () => {
  const nav = document.querySelector(".nav-links");
  if (!nav) return;

  const logoutLink = document.getElementById("logout-button");
  const navLinks = [
    { href: "index.html", text: "Home" },
    { href: "programs.html", text: "Programs" },
    { href: "add-course.html", text: "Add Courses" },
    { href: "manage-courses.html", text: "Manage Courses" },
    { href: "index.html#verify", text: "Verify" }
  ];

  nav.innerHTML = "";
  navLinks.forEach(({ href, text }) => {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = text;
    nav.appendChild(link);
  });

  if (logoutLink) {
    logoutLink.classList.add("btn", "btn-secondary");
    nav.appendChild(logoutLink);
  }
};

const ensureAdminLink = () => {
  if (isAdmin()) {
    renderAdminHeaderNav();
  }
};

window.handleLogin = (event) => {
  event.preventDefault();
  const note = document.getElementById("login-note");
  const email = document.getElementById("email")?.value.trim().toLowerCase() || "";
  const password = document.getElementById("password")?.value || "";

  const banner = document.getElementById("login-banner");
  clearBannerMessage(banner);
  if (note) {
    note.textContent = "";
    note.className = "form-note";
  }

  if (!validateGmail(email)) {
    const message = "Please sign in with a valid Gmail address.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  if (password.length < 6) {
    const message = "Password must be at least 6 characters long.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  const emailExists = accountExists(email);
  const account = getAccounts().find(
    (item) => item.email.toLowerCase() === email && item.password === password
  );

  if (!account) {
    const message = emailExists
      ? "Incorrect password entered for your Gmail address. Please try again."
      : "This Gmail address is not registered yet. Please create an account first.";

    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    notifyUser(message, note);
    return false;
  }

  const authUser = { email: account.email, name: account.name };
  if (account.role === "admin") {
    authUser.role = "admin";
  }

  setAuth(authUser);
  updateHeaderAuthLink();
  const successMessage = "Login successful. Redirecting to your dashboard...";
  setFormNote(note, successMessage, "success");
  setBannerMessage(banner, successMessage, "success");

  window.setTimeout(() => {
    window.location.href = account.role === "admin" ? "admin.html" : "dashboard.html";
  }, 800);

  return false;
};

const defaultAccounts = [
  { email: "admin@bhf.com", password: "123456", name: "Admin", role: "admin" },
  { email: "alice@gmail.com", password: "leadership123", name: "Alice Santos" },
  { email: "marco@gmail.com", password: "opssecure42", name: "Marco dela Cruz" },
  { email: "jane@gmail.com", password: "service2026", name: "Jane Reyes" }
];

const migrateAdminEmail = () => {
  const accounts = getAccounts();
  let updated = false;
  const normalizedAdminEmail = "admin@bhf.com";

  let adminAccount = accounts.find((item) => item.role === "admin");
  if (adminAccount) {
    if (adminAccount.email.toLowerCase() !== normalizedAdminEmail) {
      const duplicate = accounts.find(
        (item) => item.email.toLowerCase() === normalizedAdminEmail
      );
      if (!duplicate) {
        adminAccount.email = normalizedAdminEmail;
      } else {
        duplicate.role = "admin";
      }
      updated = true;
    }
  } else {
    accounts.unshift({
      email: normalizedAdminEmail,
      password: "123456",
      name: "Admin",
      role: "admin"
    });
    updated = true;
  }

  if (updated) {
    saveAccounts(accounts);
  }

  const auth = getAuth();
  if (auth?.role === "admin" && auth.email.toLowerCase() !== normalizedAdminEmail) {
    setAuth({ ...auth, email: normalizedAdminEmail });
  }
};

const initAccounts = () => {
  const migrated = localStorage.getItem(ACCOUNT_STORE_KEY);
  if (migrated) {
    migrateAdminEmail();
    return;
  }

  const legacy = localStorage.getItem(LEGACY_ACCOUNT_STORE_KEY);
  if (legacy) {
    try {
      const oldAccounts = JSON.parse(legacy) || [];
      saveAccounts(oldAccounts);
      localStorage.removeItem(LEGACY_ACCOUNT_STORE_KEY);
      migrateAdminEmail();
      return;
    } catch {
      // ignore legacy parse errors and fall back to defaults
    }
  }

  saveAccounts(defaultAccounts);
};

const bindLoginForm = () => {
  const form = document.getElementById("login-form");
  if (!form || form.dataset.bound === "true") return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (typeof window.handleLogin === "function") {
      window.handleLogin(event);
    } else {
      const note = document.getElementById("login-note");
      setFormNote(note, "Login is temporarily unavailable. Please refresh and try again.");
    }
  });

  form.dataset.bound = "true";
};

const bindSignupForm = () => {
  const form = document.getElementById("signup-form");
  if (!form || form.dataset.bound === "true") return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (typeof window.handleSignup === "function") {
      window.handleSignup(event);
    } else {
      const note = document.getElementById("signup-note");
      setFormNote(note, "Registration is temporarily unavailable. Please refresh and try again.");
    }
  });

  form.dataset.bound = "true";
};

const bindLogoutButtons = () => {
  const buttons = document.querySelectorAll('#logout-button, [data-action="logout"], .logout-button');
  buttons.forEach((button) => {
    if (button.dataset.bound === "true") return;

    button.addEventListener("click", (event) => {
      event.preventDefault();
      clearAuth();
      window.location.href = "login.html";
    });

    button.dataset.bound = "true";
  });
};

const bindAdminLoginButton = () => {
  const button = document.getElementById("admin-login-button");
  if (!button || button.dataset.bound === "true") return;

  button.addEventListener("click", (event) => {
    event.preventDefault();
    setAuth({ email: ADMIN_EMAIL, name: "Admin", role: "admin" });
    updateHeaderAuthLink();
    window.location.href = "admin.html";
  });

  button.dataset.bound = "true";
};

const getAccounts = () => {
  const stored = localStorage.getItem(ACCOUNT_STORE_KEY);
  try {
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveAccounts = (accounts) => {
  localStorage.setItem(ACCOUNT_STORE_KEY, JSON.stringify(accounts));
};

const accountExists = (email) => {
  const normalized = (email || "").trim().toLowerCase();
  return getAccounts().some((item) => item.email.toLowerCase() === normalized);
};

const findAccountByEmail = (email) => {
  const normalized = (email || "").trim().toLowerCase();
  return getAccounts().find((item) => item.email.toLowerCase() === normalized) || null;
};

const createAccount = (account) => {
  const accounts = getAccounts();
  accounts.push(account);
  saveAccounts(accounts);
  return account;
};

const getAuth = () => {
  const stored = localStorage.getItem(AUTH_STATE_KEY);
  try {
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const setAuth = (user) => {
  localStorage.setItem(AUTH_STATE_KEY, JSON.stringify(user));
};

const setFormNote = (noteElement, message, type = "error") => {
  if (!noteElement) return;
  noteElement.textContent = message;
  noteElement.className = `form-note ${type === "success" ? "success" : "error"}`;
  noteElement.style.color = type === "success" ? "#2f7a4b" : "#b33a3a";
};

const setBannerMessage = (bannerElement, message, type = "error") => {
  if (!bannerElement) return;
  bannerElement.textContent = message || "";
  bannerElement.className = `auth-alert ${message ? type : ""}`.trim();
  bannerElement.style.display = message ? "block" : "none";
  if (message) {
    bannerElement.removeAttribute("hidden");
    bannerElement.scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    bannerElement.setAttribute("hidden", "");
  }
};

const clearBannerMessage = (bannerElement) => {
  if (!bannerElement) return;
  bannerElement.textContent = "";
  bannerElement.className = "auth-alert";
  bannerElement.style.display = "none";
  bannerElement.setAttribute("hidden", "");
};

const validateGmail = (email) => {
  if (!email || typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  return normalized === ADMIN_EMAIL || /^[a-z0-9._%+-]+@gmail\.com$/.test(normalized);
};

const ensureToastContainer = () => {
  let wrapper = document.getElementById("bhf-toast-wrapper");
  if (wrapper) return wrapper;
  wrapper = document.createElement("div");
  wrapper.id = "bhf-toast-wrapper";
  wrapper.className = "toast-wrapper";
  document.body.appendChild(wrapper);
  return wrapper;
};

const showToast = (message, type = "info") => {
  const wrapper = ensureToastContainer();
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  wrapper.appendChild(toast);
  window.setTimeout(() => {
    toast.classList.add("toast-hide");
    window.setTimeout(() => toast.remove(), 300);
  }, 4200);
  toast.addEventListener("click", () => toast.remove());
};

const sendBrowserNotification = (title, body) => {
  if (!("Notification" in window)) return false;

  const show = () => {
    try {
      new Notification(title, {
        body,
        requireInteraction: true
      });
      return true;
    } catch (err) {
      console.warn("Notification failed", err);
      return false;
    }
  };

  if (Notification.permission === "granted") {
    return show();
  }

  if (Notification.permission !== "denied") {
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        show();
      }
    });
  }

  return false;
};

const notifyUser = (message, noteElement = null) => {
  const sent = sendBrowserNotification("BHF Certification Academy", message);
  showToast(message, "error");
  if (!sent && noteElement) {
    setFormNote(noteElement, message, "error");
  }
};

const requestNotificationPermission = () => {
  if (!("Notification" in window) || Notification.permission !== "default") return;
  Notification.requestPermission();
};

const clearAuth = () => {
  localStorage.removeItem(AUTH_STATE_KEY);
};

const isAuthenticated = () => {
  return Boolean(getAuth());
};

window.handleLogout = () => {
  clearAuth();
  window.location.href = "login.html";
};

const updateHeaderAuthLink = () => {
  const auth = getAuth();
  const authLink = document.getElementById("nav-auth-link");
  const logoutLink = document.getElementById("logout-button");
  const loginLinks = Array.from(document.querySelectorAll('a.login-link:not(#logout-button)'));
  const redirectPage = auth?.role === "admin" ? "admin.html" : "dashboard.html";
  const userLabel = auth && auth.name ? auth.name.split(" ")[0] : auth ? (auth.role === "admin" ? "Admin" : "Dashboard") : "Login";

  if (authLink) {
    if (!auth) {
      authLink.href = "login.html";
      authLink.textContent = "Login";
    } else {
      authLink.href = redirectPage;
      authLink.textContent = userLabel;
    }
  }

  loginLinks.forEach((link) => {
    if (!auth) {
      link.href = "login.html";
      link.textContent = "Login";
    } else {
      link.href = redirectPage;
      link.textContent = userLabel;
    }
  });

  if (logoutLink) {
    logoutLink.style.display = auth ? "inline-flex" : "none";
  }

  if (isAdmin()) {
    renderAdminHeaderNav();
  }
};

window.handleSignup = (event) => {
  event.preventDefault();
  const note = document.getElementById("signup-note");
  const name = document.getElementById("fullname")?.value.trim() || "";
  const email = document.getElementById("email")?.value.trim().toLowerCase() || "";
  const password = document.getElementById("password")?.value || "";
  const confirm = document.getElementById("confirm-password")?.value || "";

  const banner = document.getElementById("signup-banner");
  clearBannerMessage(banner);
  if (note) {
    note.textContent = "";
    note.className = "form-note";
  }

  if (!name) {
    const message = "Please enter your full name.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  if (!validateGmail(email)) {
    const message = "Please register with a valid Gmail address ending in @gmail.com.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  if (email === "admin@bhf.com") {
    const message = "This email is reserved for admin access only. Use a Gmail address to register.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  if (password.length < 6) {
    const message = "Password must be at least 6 characters long.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  if (password !== confirm) {
    const message = "Passwords do not match. Please try again.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  if (accountExists(email)) {
    const message = "An account with this Gmail already exists. Please log in instead.";
    setFormNote(note, message, "error");
    setBannerMessage(banner, message, "error");
    return false;
  }

  const newAccount = createAccount({
    email,
    password,
    name,
    role: "user"
  });

  setAuth({ email, name, role: "user" });
  updateHeaderAuthLink();
  const successMessage = "Account created successfully. Redirecting to your dashboard...";
  setFormNote(note, successMessage, "success");
  setBannerMessage(banner, successMessage, "success");
  window.setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 800);
  return false;
};

initAccounts();
try {
  applyContentOverrides(page);
} catch (error) {
  console.warn("applyContentOverrides failed", error);
}
updateHeaderAuthLink();
bindLoginForm();
bindLogoutButtons();
bindAdminLoginButton();
window.addEventListener("DOMContentLoaded", () => {
  try {
    applyContentOverrides(page);
  } catch (error) {
    console.warn("applyContentOverrides failed", error);
  }
  updateHeaderAuthLink();
  bindLoginForm();
  bindLogoutButtons();
  bindAdminLoginButton();
});
window.addEventListener("load", updateHeaderAuthLink);
window.addEventListener("pageshow", updateHeaderAuthLink);

if (page === "home") {
  const auth = getAuth();
  const heroTitle = document.querySelector('.hero-copy h1');
  const welcomeCard = document.querySelector('.hero-copy .hero-welcome');
  const portalButton = document.querySelector('.hero-actions a[href="login.html"]');

  if (auth) {
    const targetPage = auth.role === "admin" ? "admin.html" : "dashboard.html";
    if (heroTitle) {
      heroTitle.textContent = `Welcome back, ${auth.name.split(' ')[0]} — advance your career with trusted BHF learning programs.`;
    }
    if (welcomeCard) {
      welcomeCard.textContent = `You are signed in. Explore courses, manage your certifications, and review exam schedules.`;
    }
    if (portalButton) {
      portalButton.href = targetPage;
      portalButton.textContent = auth.role === "admin" ? "Admin Panel" : "My Dashboard";
    }
  }

  const form = document.getElementById("verify-form");
  const result = document.getElementById("verify-result");

  if (form && result) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const code = normalizeCertificateCode(document.getElementById("certificate-code").value);

      if (code.length !== 16) {
        result.textContent = "Please enter a valid 16-character certificate code.";
        result.style.color = "#b33a3a";
        return;
      }

      const record = findCertificateRecord(code);
      if (!record) {
        result.innerHTML = "No matching certificate was found. Please contact the academy office.";
        result.style.color = "#b33a3a";
        return;
      }

      result.innerHTML = `Certificate verified for <strong>${record.name}</strong>.<br />Course: ${record.course}.<br />Issued: ${record.date}.<br />Status: ${record.valid ? 'Active' : 'Revoked'}.`;
      result.style.color = record.valid ? "#2f7a4b" : "#b33a3a";
    });
  }
}

if (page === "signup") {
  if (isAuthenticated()) {
    window.location.href = "dashboard.html";
  }
  bindSignupForm();
}

if (page === "programs") {
  const catalogBase = typeof BHF_COURSES !== "undefined" && Array.isArray(BHF_COURSES)
    ? BHF_COURSES
    : [];

  const defaultCourses = catalogBase.length
    ? catalogBase.map((course) => ({
        title: course.title,
        description: course.description || course.desc || "Professional certification course for continued learning.",
        level: course.level || "Intermediate",
        duration: course.duration || "4 Weeks",
        category: course.category || "General",
        img: course.img || course.image
      }))
    : [
        {
          title: "Hospitality Leadership",
          description: "Lead service teams with confidence and improve guest satisfaction.",
          level: "Intermediate",
          duration: "6 Weeks",
          category: "Leadership"
        },
        {
          title: "Customer Experience Essentials",
          description: "Strengthen communication, retention, and service recovery skills.",
          level: "Beginner",
          duration: "4 Weeks",
          category: "Service"
        },
        {
          title: "Operations and Workflow Mastery",
          description: "Learn efficient processes for daily operations and team coordination.",
          level: "Advanced",
          duration: "8 Weeks",
          category: "Operations"
        },
        {
          title: "Business Growth Strategy",
          description: "Build a practical roadmap for scaling service-based businesses.",
          level: "Intermediate",
          duration: "5 Weeks",
          category: "Business"
        },
        {
          title: "Digital Hospitality Tools",
          description: "Use modern systems to organize bookings, clients, and communication.",
          level: "Beginner",
          duration: "3 Weeks",
          category: "Technology"
        },
        {
          title: "Team Development and Coaching",
          description: "Coach your team to deliver consistent, high-quality experiences.",
          level: "Advanced",
          duration: "7 Weeks",
          category: "Leadership"
        }
      ];

  const programCatalog = mergeCoursesWithSaved(defaultCourses);

  const grid = document.getElementById("courses-grid");
  const departmentsGrid = document.getElementById("departments");
  const search = document.getElementById("course-search");
  const filter = document.getElementById("course-filter");
  const countLabel = document.querySelector(".course-count");
  let activeCategory = null;

  const categoryImages = {
    "Hospitality Management": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
    "Information Technology": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    "Business & Management": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80",
    "Professional Skills": "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=900&q=80"
  };

  const renderProgramsOverview = () => {
    if (departmentsGrid) {
      const categories = ["Hospitality Management", "Information Technology", "Business & Management", "Professional Skills"];
      departmentsGrid.innerHTML = categories.map((category) => {
        const matching = programCatalog.filter((course) => (course.category || "General") === category);
        return `
          <article class="department-card">
            <img src="${categoryImages[category] || 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80'}" alt="${category}">
            <div class="department-card-content">
              <h3>${category}</h3>
              <p>${matching.length} courses available for ${category.toLowerCase()}.</p>
              <button class="btn btn-explore" type="button" data-category="${category}">Explore</button>
            </div>
          </article>
        `;
      }).join("");

      departmentsGrid.querySelectorAll(".btn-explore").forEach((button) => {
        button.addEventListener("click", () => {
          const category = button.dataset.category;
          if (category && typeof window.openCourseModal === "function") {
            window.openCourseModal(category);
          }
        });
      });
    }

    if (countLabel) {
      countLabel.textContent = `${programCatalog.length} Courses available`;
    }
  };

  const renderProgramCourses = () => {
    if (!grid) return;

    const query = (search?.value || "").toLowerCase();
    const selected = filter?.value || "All";
    const auth = getAuth();

    const filtered = programCatalog.filter((course) => {
      const textValues = [course.title, course.description, course.category, course.level, course.duration].filter(Boolean);
      const matchesQuery = textValues.some((value) => value.toLowerCase().includes(query));
      const categoryMatches = !activeCategory || (course.category || "General") === activeCategory;
      const matchesFilter = selected === "All" || course.category === selected;
      return matchesQuery && categoryMatches && matchesFilter;
    });

    grid.innerHTML = filtered.length
      ? filtered
          .map(
            (course) => `
              <article class="course-card category-${(course.category || 'general').replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "").toLowerCase()}">
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <div class="course-meta">
                  <span class="pill">${course.category}</span>
                  <span class="pill">${course.level || 'Intermediate'}</span>
                  <span class="pill">${course.duration || '4 Weeks'}</span>
                </div>
                <a class="btn btn-primary" href="${auth ? `course-detail.html?course=${encodeURIComponent(course.title)}&category=${encodeURIComponent(course.category)}` : "login.html"}">
                  ${auth ? "View Course" : "Login to Enroll"}
                </a>
              </article>
            `
          )
          .join("")
      : '<p class="form-note">No courses match your search yet.</p>';
  };

  const openProgramCategory = (category) => {
    activeCategory = category;
    const modal = document.getElementById("courseModal");
    const title = document.getElementById("courseModalTitle");
    if (title) {
      title.textContent = `${category} Courses`;
    }
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    }
    renderProgramCourses();
  };

  window.openCourseModal = openProgramCategory;

  search?.addEventListener("input", renderProgramCourses);
  filter?.addEventListener("change", renderProgramCourses);
  renderProgramsOverview();
  renderProgramCourses();

  const schedule = document.getElementById("exam-schedule");
  if (schedule) {
    schedule.textContent = isAuthenticated()
      ? "No exams are scheduled yet. Please check back soon for certification dates."
      : "Sign in to view upcoming certification exam dates.";
  }
}

if (page === "login") {
  if (isAuthenticated()) {
    const auth = getAuth();
    window.location.href = auth.role === "admin" ? "admin.html" : "dashboard.html";
  }

  const form = document.getElementById("login-form");
  bindLoginForm();

  if (isAdmin() && form) {
    const adminHint = document.createElement('p');
    adminHint.className = 'form-note success';
    adminHint.textContent = 'Admin users can edit content from the admin panel after login.';
    form.parentNode?.insertBefore(adminHint, form.nextSibling);
  }
}

if (page === "dashboard") {
  const auth = getAuth();
  const welcome = document.getElementById("dashboard-welcome");
  const logoutButton = document.getElementById("logout-button");
  const examSchedule = document.getElementById("dashboard-schedule");
  const adminPanelAction = document.getElementById("admin-panel-action");

  if (!auth) {
    window.location.href = "login.html";
  } else {
    const enrollments = getEnrollments();
    const userEmail = auth.email.toLowerCase();
    const userEnrolls = Array.isArray(enrollments[userEmail]) ? enrollments[userEmail] : [];
    const certificates = getUserCertificates(auth.email);

    if (welcome) {
      welcome.textContent = `Welcome back, ${auth.name.split(" ")[0]}!`;
    }

    if (examSchedule) {
      examSchedule.textContent = "No scheduled exams yet. Your certification dates will appear here once they are available.";
    }

    const completedCount = document.getElementById("completed-count");
    const inProgressCount = document.getElementById("inprogress-count");
    const certifiedCount = document.getElementById("certified-count");

    if (completedCount) {
      completedCount.textContent = String(certificates.length);
    }
    if (inProgressCount) {
      inProgressCount.textContent = String(userEnrolls.length);
    }
    if (certifiedCount) {
      certifiedCount.textContent = String(certificates.length);
    }

    if (isAdmin() && adminPanelAction) {
      adminPanelAction.classList.remove("hidden");
      adminPanelAction.innerHTML = '<a class="btn btn-primary" href="admin.html">Go to Admin Editor</a>';
    }

    logoutButton?.addEventListener("click", () => {
      clearAuth();
      window.location.href = "login.html";
    });
  }
}

if (page === "admin") {
  const auth = getAuth();
  if (!auth) {
    window.location.href = "login.html";
  } else if (!isAdmin()) {
    window.location.href = "dashboard.html";
  } else {
    const adminForm = document.getElementById("admin-form");
    const pageSelect = document.getElementById("admin-page");
    const selectorInput = document.getElementById("admin-selector");
    const contentTypeSelect = document.getElementById("admin-content-type");
    const contentInput = document.getElementById("admin-content");
    const saveButton = document.getElementById("admin-save");
    const removeButton = document.getElementById("admin-remove");
    const clearButton = document.getElementById("admin-clear");
    const overridesList = document.getElementById("admin-overrides");
    const adminNote = document.getElementById("admin-note");

  const renderOverrides = () => {
    const overrides = getContentOverrides();
    const selectedPage = pageSelect?.value || "home";
    const pageOverrides = overrides[selectedPage] || {};

    if (!overridesList) return;
    overridesList.innerHTML = Object.keys(pageOverrides).length
      ? Object.entries(pageOverrides)
          .map(([selector, entry]) => {
            const displayValue = entry?.type === "image"
              ? `Image URL: ${entry.value}`
              : `${entry?.value}`;
            return `
              <div class="override-item">
                <strong>${selector}</strong>
                <p>${displayValue.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
                <button type="button" data-selector="${selector}">Edit</button>
                <button type="button" data-remove-selector="${selector}">Remove</button>
              </div>
            `;
          })
          .join("")
      : '<p class="form-note">No saved overrides for this page yet.</p>';
  };

  const showAdminNote = (message, type = "success") => {
    if (!adminNote) return;
    adminNote.textContent = message;
    adminNote.className = `form-note ${type}`;
  };

  pageSelect?.addEventListener("change", renderOverrides);

  saveButton?.addEventListener("click", (event) => {
    event.preventDefault();
    const targetPage = pageSelect?.value || "home";
    const selector = selectorInput?.value.trim();
    const contentType = contentTypeSelect?.value || "text";
    const content = contentInput?.value.trim() || "";
    const isEditingCurrentPage = targetPage === page;

    if (!selector || !content) {
      showAdminNote("Enter a page and selector plus new content before saving.", "error");
      return;
    }

    if (contentType === "image" && !isValidImageUrl(content)) {
      showAdminNote("Enter a valid image URL to update photos.", "error");
      return;
    }

    const elements = isEditingCurrentPage ? Array.from(document.querySelectorAll(selector)) : [];
    if (isEditingCurrentPage && !elements.length) {
      showAdminNote("No matching page elements were found for that selector on the current page.", "error");
      return;
    }

    if (isEditingCurrentPage && contentType === "image") {
      const invalidImage = elements.some((element) => element.tagName !== "IMG");
      if (invalidImage) {
        showAdminNote("Photo URL updates only apply to <img> elements.", "error");
        return;
      }
    }

    if (isEditingCurrentPage && contentType === "text") {
      const invalidText = elements.some((element) => !ADMIN_TEXT_TAGS.includes(element.tagName));
      if (invalidText) {
        showAdminNote("Text updates only apply to visible text elements such as headings, paragraphs, and links.", "error");
        return;
      }
    }

    saveContentOverride(targetPage, selector, content, contentType);
    showAdminNote(
      isEditingCurrentPage
        ? "Content override saved and applied to this page."
        : "Content override saved. It will take effect when the selected page is loaded.",
      "success"
    );
    renderOverrides();
  });

  removeButton?.addEventListener("click", (event) => {
    event.preventDefault();
    const targetPage = pageSelect?.value || "home";
    const selector = selectorInput?.value.trim();

    if (!selector) {
      showAdminNote("Enter the selector to remove.", "error");
      return;
    }

    clearContentOverride(targetPage, selector);
    showAdminNote("Content override removed.", "success");
    renderOverrides();
  });

  clearButton?.addEventListener("click", (event) => {
    event.preventDefault();
    const targetPage = pageSelect?.value || "home";
    const overrides = getContentOverrides();
    if (overrides[targetPage]) {
      delete overrides[targetPage];
      localStorage.setItem(CONTENT_STORE_KEY, JSON.stringify(overrides));
      showAdminNote("All overrides removed for this page.", "success");
      renderOverrides();
    }
  });

  overridesList?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const editSelector = target.dataset.selector;
    const removeSelector = target.dataset.removeSelector;
    const currentPage = pageSelect?.value || "home";
    const overrides = getContentOverrides()[currentPage] || {};

    if (editSelector) {
      selectorInput.value = editSelector;
      const entry = overrides[editSelector];
      contentInput.value = entry?.value || "";
      if (contentTypeSelect) {
        contentTypeSelect.value = entry?.type || "text";
      }
      showAdminNote("Loaded override for editing.", "success");
    }

    if (removeSelector) {
      clearContentOverride(currentPage, removeSelector);
      showAdminNote("Override removed.", "success");
      renderOverrides();
    }
  });

  renderOverrides();
  }
}

if (page === "add-course") {
  const courseForm = document.getElementById("course-builder-form");
  const titleInput = document.getElementById("course-title");
  const categoryInput = document.getElementById("course-category");
  const descriptionInput = document.getElementById("course-description");
  const imageInput = document.getElementById("course-image");
  const pdfInput = document.getElementById("course-pdf");
  const pdfUrlInput = document.getElementById("course-pdf-url");
  const activeInput = document.getElementById("course-active");
  const validityInput = document.getElementById("course-validity-days");
  const examToggle = document.getElementById("course-exam-toggle");
  const questionBuilder = document.getElementById("question-builder");
  const addQuestionBtn = document.getElementById("add-question-btn");
  const courseNote = document.getElementById("course-builder-note");

  if (!isAuthenticated()) {
    window.location.href = "login.html";
  }

  if (!isAdmin()) {
    window.location.href = "dashboard.html";
  }

  const readFileAsDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.readAsDataURL(file);
    });
  };

  const buildQuestionCard = (index) => {
    return `
      <div class="question-card">
        <div class="form-row">
          <label>Question ${index}</label>
          <input type="text" class="course-question-text" placeholder="Enter a question" />
        </div>
        <div class="form-row">
          <label>Options</label>
          <div class="question-options">
            <input type="text" class="course-question-option" placeholder="Option 1" />
            <input type="text" class="course-question-option" placeholder="Option 2" />
            <input type="text" class="course-question-option" placeholder="Option 3" />
            <input type="text" class="course-question-option" placeholder="Option 4" />
          </div>
        </div>
        <div class="form-row">
          <label>Correct answer index</label>
          <input type="number" class="course-question-answer" min="0" max="3" value="0" />
        </div>
      </div>
    `;
  };

  const getQuestionData = () => {
    return Array.from(questionBuilder.querySelectorAll('.question-card')).map((card, index) => {
      const questionText = card.querySelector('.course-question-text')?.value.trim() || `Question ${index + 1}`;
      const options = Array.from(card.querySelectorAll('.course-question-option')).map((option) => option.value.trim()).filter(Boolean);
      const answer = parseInt(card.querySelector('.course-question-answer')?.value, 10);

      while (options.length < 4) {
        options.push("Option placeholder");
      }

      return {
        q: questionText,
        options,
        answer: Number.isFinite(answer) ? Math.min(Math.max(answer, 0), options.length - 1) : 0
      };
    });
  };

  const refreshQuestionSection = () => {
    if (!examToggle) return;
    questionBuilder.hidden = !examToggle.checked;
  };

  if (examToggle) {
    examToggle.addEventListener('change', refreshQuestionSection);
    refreshQuestionSection();
  }

  if (addQuestionBtn) {
    addQuestionBtn.addEventListener('click', () => {
      const questionCount = questionBuilder.querySelectorAll('.question-card').length + 1;
      questionBuilder.insertAdjacentHTML('beforeend', buildQuestionCard(questionCount));
    });
  }

  courseForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!titleInput) return;

    const title = titleInput.value.trim();
    const category = categoryInput?.value || 'Custom Programs';
    const description = descriptionInput?.value.trim() || 'No description provided for this course yet.';
    const image = imageInput?.value.trim() || 'images/training.svg';
    const pdfUrl = pdfUrlInput?.value.trim() || '';
    const active = activeInput?.checked ?? true;
    const validityDays = Number(validityInput?.value) || 365;
    const examEnabled = examToggle?.checked ?? false;

    if (!title) {
      setFormNote(courseNote, 'Enter a course title before saving.', 'error');
      return;
    }

    let pdfData = '';
    if (pdfInput?.files?.length) {
      try {
        pdfData = await readFileAsDataUrl(pdfInput.files[0]);
      } catch (error) {
        setFormNote(courseNote, 'Unable to read the selected PDF. Please try again or use a URL instead.', 'error');
        return;
      }
    }

    const course = {
      title,
      category,
      description,
      img: image,
      pdfUrl,
      pdfData,
      active,
      validityDays,
      examEnabled,
      questions: examEnabled ? getQuestionData() : [],
      level: 'Intermediate',
      duration: '4 Weeks'
    };

    addSavedCourse(course);
    setFormNote(courseNote, `Course "${title}" has been saved successfully.`, 'success');
    showToast(`Saved course: ${title}`, 'success');

    window.setTimeout(() => {
      window.location.href = 'manage-courses.html';
    }, 900);
  });
}

if (page === "manage-courses") {
  const auth = getAuth();
  if (!auth) {
    window.location.href = "login.html";
  } else if (!isAdmin()) {
    window.location.href = "dashboard.html";
  }

  const adminCourseList = document.getElementById('admin-course-list');

  const renderManageCourses = () => {
    if (!adminCourseList) return;
    const saved = getSavedCourses();

    if (!saved.length) {
      adminCourseList.innerHTML = `
        <h2>Published Courses</h2>
        <p class="form-note">No saved courses found yet. Use Add Course to publish a new course.</p>
      `;
      return;
    }

    adminCourseList.innerHTML = `
      <h2>Published Courses</h2>
      <div class="course-grid admin-course-grid">
        ${saved
          .map((course) => {
            const activeLabel = course.active ? 'Active' : 'Inactive';
            const buttonText = course.active ? 'Disable' : 'Activate';
            return `
              <article class="course-card admin-course-card">
                <div class="course-body">
                  <span class="pill">${course.category || 'General'}</span>
                  <h3>${course.title}</h3>
                  <p>${course.description || 'No description provided.'}</p>
                  <div class="course-meta">
                    <span class="pill">${course.level || 'Intermediate'}</span>
                    <span class="pill">${course.duration || '4 Weeks'}</span>
                    <span class="pill ${course.active ? 'pill-active' : 'pill-inactive'}">${activeLabel}</span>
                  </div>
                </div>
                <div class="course-actions admin-course-actions">
                  <a class="btn btn-secondary" href="course-detail.html?course=${encodeURIComponent(course.title)}&category=${encodeURIComponent(course.category)}">Preview</a>
                  <button class="btn btn-primary" type="button" data-action="toggle-active" data-title="${course.title}">${buttonText}</button>
                  <button class="btn btn-secondary" type="button" data-action="delete-course" data-title="${course.title}">Delete</button>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  };

  adminCourseList?.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    const title = button.dataset.title;
    if (!action || !title) return;

    if (action === 'toggle-active') {
      const course = findSavedCourse(title);
      if (!course) return;
      updateSavedCourse(title, { active: !course.active });
      showToast(`${course.title} is now ${course.active ? 'disabled' : 'active'}.`, 'success');
      renderManageCourses();
    }

    if (action === 'delete-course') {
      const confirmed = window.confirm(`Delete the course "${title}" from the catalog?`);
      if (!confirmed) return;
      removeSavedCourse(title);
      showToast(`Course deleted: ${title}`, 'info');
      renderManageCourses();
    }
  });

  renderManageCourses();
}

// Initialize programs page if on programs.html
if (page === "programs") {
  // Wait a moment for DOM to settle, then initialize programs page functions
  const initializePrograms = () => {
    try {
      if (typeof window.renderDepartments === 'function') window.renderDepartments();
      if (typeof window.bindCourseModalActions === 'function') window.bindCourseModalActions();
      if (typeof window.renderCourses === 'function') window.renderCourses();
      if (typeof window.initModal === 'function') window.initModal();
    } catch (e) {
      console.error('Failed to initialize programs page:', e);
    }
  };
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePrograms);
  } else {
    // DOM is already loaded, call immediately but in a microtask to ensure inline script has executed
    Promise.resolve().then(initializePrograms);
  }
}
