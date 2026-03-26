const STORAGE_KEY = "portfolioDataV4_BrutalistRework";
const LEGACY_KEY = "portfolioDataV4_Brutalist";
const DEFAULT_PROJECT_IMAGE = "assets/projects/default.png";
const DEFAULT_SKILL_ICON = "assets/checkmark.png";
const SUPABASE_TABLE = "portfolio_content";
const SUPABASE_ROW_KEY = "primary";
const CLOUD_POLL_INTERVAL_MS = 15000;
const PROJECTS_SCROLL_TRIGGER_ID = "projects-horizontal";
const LOCAL_DEV_HOSTS = new Set(["localhost", "127.0.0.1"]);

// Centralized Data structure
const DEFAULT_DATA = {
  profile: {
    resumeUrl: "Tanishq_Rawat_Resume.pdf",
    headline: "Software Engineer",
    email: "tanishq24.rawat@gmail.com",
    phone: "+91 9315322133",
    location: "New Delhi, India"
  },
  experience: {
    groups: [
      {
        id: "programming-languages",
        title: "Programming Languages",
        items: [
          { id: "python", name: "Python", level: "", icon: "logos/python.png" },
          { id: "java", name: "Java", level: "", icon: "logos/java.png" },
          { id: "cplusplus", name: "C/C++", level: "", icon: "logos/cplusplus.png" },
          { id: "html", name: "HTML", level: "", icon: "logos/html.png" },
          { id: "css", name: "CSS", level: "", icon: "logos/css.png" },
          { id: "javascript", name: "JavaScript", level: "", icon: "logos/javascript.png" },
          { id: "react", name: "React", level: "Basic", icon: "logos/react.png" },
          { id: "node", name: "NodeJs", level: "Basic", icon: "logos/node.png" },
          { id: "django", name: "Django", level: "Basic", icon: "logos/django.png" }
        ]
      },
      {
        id: "development-tools-platforms",
        title: "Development Tools & Platforms",
        items: [
          { id: "git", name: "Git/GitHub", level: "", icon: "logos/git.png" },
          { id: "mysql", name: "MySQL", level: "", icon: "logos/mysql.png" },
          { id: "postgres", name: "PostgreSQL", level: "", icon: "logos/postgreSQL.png" },
          { id: "mongodb", name: "MongoDB", level: "", icon: "logos/mongodb.png" },
          { id: "netlify", name: "Netlify", level: "", icon: "logos/netlify.png" },
          { id: "vscode", name: "VS Code", level: "", icon: "logos/vscode.png" }
        ]
      }
    ]
  },
  projects: [
    {
      id: "hand-gesture-recognition",
      title: "Hand-Gesture Recognition System",
      image: "assets/projects/project-1.png",
      description: "Integrating hand gesture recognition into whiteboard applications facilitates natural, intuitive interactions, enhancing online education and collaboration through advanced deep learning algorithms for precise gesture detection.",
      github: "",
      demo: ""
    },
    {
      id: "portfolio",
      title: "Portfolio",
      image: "assets/projects/project-2.png",
      description: "Designed and developed a portfolio website using HTML, CSS, and JavaScript to showcase my skills and projects with smooth interactions and user-centric experience.",
      github: "",
      demo: ""
    },
    {
      id: "rock-paper-scissors",
      title: "Rock Paper Scissors",
      image: "assets/projects/project-3.png",
      description: "Developed a dynamic 2D Rock Paper Scissors game featuring an intuitive interface for competing against a CPU with real-time score tracking.",
      github: "",
      demo: ""
    }
  ],
  research: [
    {
      id: "edge-computing",
      title: "Edge Computing",
      description: "This study explores the origins, necessity, current applications, and future advancements of edge computing. It highlights edge computing's role in providing robust communication, networking, storage, and processing capabilities in a connected world.",
      link: "",
      ctaLabel: "Read"
    }
  ],
  professionalExperience: []
};

function generateId(prefix) { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }
function deepClone(value) { return JSON.parse(JSON.stringify(value)); }
function escapeHTML(value) {
  return String(value || "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function normalizeData(data) {
  const normalized = deepClone(DEFAULT_DATA);
  if (!data) return normalized;

  if (Array.isArray(data.projects)) {
    normalized.projects = data.projects.map((project) => ({
      id: project.id || generateId("project"), title: project.title || "", image: project.image || project.img || "",
      description: project.description || project.desc || "",
      github: project.github || project.repo || project.repository || "",
      demo: project.demo || project.live || project.liveLink || project.url || ""
    }));
  }

  if (Array.isArray(data.research)) {
    normalized.research = data.research.map((item) => ({
      id: item.id || generateId("research"), title: item.title || "", description: item.description || item.desc || "",
      link: item.link || "", ctaLabel: item.ctaLabel || "Read", paperType: item.paperType || "none", paperSource: item.paperSource || ""
    }));
  }

  if (data.profile) {
    normalized.profile = {
      resumeUrl: data.profile.resumeUrl || DEFAULT_DATA.profile.resumeUrl, headline: data.profile.headline || DEFAULT_DATA.profile.headline,
      email: data.profile.email || DEFAULT_DATA.profile.email, phone: data.profile.phone || DEFAULT_DATA.profile.phone, location: data.profile.location || DEFAULT_DATA.profile.location
    };
  }

  if (Array.isArray(data.professionalExperience)) {
    normalized.professionalExperience = data.professionalExperience.map((item) => ({
      id: item.id || generateId("work"), company: item.company || "", position: item.position || "", domain: item.domain || "",
      duration: item.duration || "", about: item.about || "", certificate: item.certificate || ""
    }));
  }

  if (Array.isArray(data?.experience?.groups)) {
    normalized.experience.groups = data.experience.groups.map((group) => ({
      id: group.id || generateId("group"), title: group.title || "Untitled Group",
      items: Array.isArray(group.items) ? group.items.map((skill) => ({ id: skill.id || generateId("skill"), name: skill.name || "", level: skill.level || "", icon: skill.icon || "" })) : []
    }));
  } else if (Array.isArray(data.skills)) {
    const programming = [], tools = [];
    const toolNames = new Set(["Git/GitHub", "MySQL", "PostgreSQL", "MongoDB", "Netlify", "VS Code"]);
    data.skills.forEach((skill) => {
      const item = { id: skill.id || generateId("skill"), name: skill.name || "", level: skill.level || "", icon: skill.icon || "" };
      toolNames.has(item.name) ? tools.push(item) : programming.push(item);
    });
    normalized.experience.groups = [
      { id: "programming-languages", title: "Programming Languages", items: programming },
      { id: "development-tools-platforms", title: "Development Tools & Platforms", items: tools }
    ];
  }
  return normalized;
}

function getSupabaseClient() {
  const config = window.APP_CONFIG || {};
  if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY || !window.supabase?.createClient) return null;
  return window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
}

function isLocalDevHost() {
  return LOCAL_DEV_HOSTS.has(window.location.hostname);
}

function loadPortfolioDataLocal() {
  const saved = localStorage.getItem(STORAGE_KEY)
    || localStorage.getItem(LEGACY_KEY)
    || localStorage.getItem("portfolioDataV2")
    || localStorage.getItem("portfolioData");
  if (saved) { try { return normalizeData(JSON.parse(saved)); } catch { return deepClone(DEFAULT_DATA); } }
  return deepClone(DEFAULT_DATA);
}

async function loadPortfolioData() {
  if (isLocalDevHost()) return loadPortfolioDataLocal();

  const client = getSupabaseClient();
  if (!client) return loadPortfolioDataLocal();

  try {
    const { data, error } = await client.from(SUPABASE_TABLE).select("data").eq("key", SUPABASE_ROW_KEY).single();
    if (error || !data?.data) throw error || new Error("Missing cloud data");
    const normalized = normalizeData(data.data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return loadPortfolioDataLocal();
  }
}

// --- Double Layered Hover Wrapping (Before DOM injection completes) ---
function wrapHoverReveals() {
    document.querySelectorAll('.hover-reveal').forEach(el => {
        if(!el.dataset.wrapped) {
            const txt = el.innerText || el.textContent;
            el.innerHTML = `<span>${txt}</span>`;
            el.dataset.wrapped = "true";
        }
    });
}

// --- Dynamic Rendering ---
function renderSkills(data) {
  const container = document.getElementById("skills-container-inject");
  if (!container) return;
  container.innerHTML = "";

  data.experience.groups.forEach((group) => {
    const groupNode = document.createElement("div");
    groupNode.className = "skills-group reveal-up";

    const items = Array.isArray(group.items) ? group.items : [];
    const itemsHTML = items.map((skill, index) => {
      const seed = (index + 1) * (group.title.length + 11);
      const randC = Math.abs(Math.sin(seed * 4.9)) % 1;
      const randD = Math.abs(Math.cos(seed * 2.3)) % 1;
      const delay = (randC * 2.4).toFixed(2);
      const duration = (4.8 + randD * 2.4).toFixed(2);
      const lift = (5.5 + randC * 5.5).toFixed(2);
      const tilt = (0.6 + randD * 1.2).toFixed(2);

      const label = `${escapeHTML(skill.name)}${skill.level ? ` (${escapeHTML(skill.level)})` : ""}`;
      return `
        <button type="button" class="skill-float-item" title="${label}" aria-label="${label}" data-skill-seed="${seed}" style="--float-delay:${delay}s; --float-duration:${duration}s; --float-lift:${lift}px; --float-tilt:${tilt}deg;">
          <img src="${escapeHTML(skill.icon || DEFAULT_SKILL_ICON)}" alt="${escapeHTML(skill.name)}" onerror="this.onerror=null;this.src='${DEFAULT_SKILL_ICON}'">
        </button>
      `;
    }).join("");

    groupNode.innerHTML = `
      <h3 class="split-chars">${escapeHTML(group.title)}</h3>
      <div class="skills-cloud-area">
        ${itemsHTML}
      </div>
    `;
    container.appendChild(groupNode);
  });
}

function circlesOverlap(ax, ay, ar, bx, by, br, minGap = 0) {
  const dx = ax - bx;
  const dy = ay - by;
  const dist = Math.hypot(dx, dy);
  return dist < (ar + br + minGap);
}

function layoutSkillClouds() {
  const clouds = document.querySelectorAll('.skills-cloud-area');
  clouds.forEach((cloud) => {
    const items = Array.from(cloud.querySelectorAll('.skill-float-item'));
    if (!items.length) return;

    const width = cloud.clientWidth;
    const height = cloud.clientHeight;
    const count = items.length;
    const base = Math.min(width, height);
    const bubbleSize = Math.max(68, Math.min(108, base / (Math.sqrt(count) * 0.68 + 0.35)));
    const radius = bubbleSize / 2;
    const edgePad = 3;
    const placed = [];

    items.forEach((item, index) => {
      let x = radius + edgePad;
      let y = radius + edgePad;
      let found = false;

      for (let attempt = 0; attempt < 700; attempt++) {
        const seed = Number(item.dataset.skillSeed || (index + 1));
        const randX = (Math.abs(Math.sin(seed * (attempt + 1) * 12.9898)) % 1);
        const randY = (Math.abs(Math.cos(seed * (attempt + 1) * 78.233)) % 1);

        const candidateX = radius + edgePad + randX * Math.max(1, width - (radius * 2 + edgePad * 2));
        const candidateY = radius + edgePad + randY * Math.max(1, height - (radius * 2 + edgePad * 2));

        const hasCollision = placed.some((p) => circlesOverlap(candidateX, candidateY, radius, p.x, p.y, p.r, 0));
        if (!hasCollision) {
          x = candidateX;
          y = candidateY;
          found = true;
          break;
        }
      }

      if (!found) {
        const cols = Math.max(2, Math.ceil(Math.sqrt(count)));
        const row = Math.floor(index / cols);
        const col = index % cols;
        const stepX = Math.max(bubbleSize, (width - radius * 2) / Math.max(1, cols - 1));
        const rows = Math.ceil(count / cols);
        const stepY = Math.max(bubbleSize, (height - radius * 2) / Math.max(1, rows - 1));
        x = Math.min(width - radius - edgePad, radius + col * stepX);
        y = Math.min(height - radius - edgePad, radius + row * stepY);
      }

      item.style.setProperty('--bubble-size', `${bubbleSize}px`);
      item.style.left = `${x}px`;
      item.style.top = `${y}px`;
      item.dataset.cx = String(x);
      item.dataset.cy = String(y);
      item.dataset.r = String(radius);

      if (!item.dataset.vx || !item.dataset.vy) {
        const speedSeed = Number(item.dataset.skillSeed || (index + 1));
        const angle = (Math.abs(Math.sin(speedSeed * 0.371)) % 1) * Math.PI * 2;
        const speed = 0.22 + (Math.abs(Math.cos(speedSeed * 0.187)) % 1) * 0.38;
        item.dataset.vx = String(Math.cos(angle) * speed);
        item.dataset.vy = String(Math.sin(angle) * speed);
        item.dataset.phase = String((Math.abs(Math.sin(speedSeed * 0.53)) % 1) * Math.PI * 2);
      }

      placed.push({ x, y, r: radius });
    });
  });
}

let skillCloudBound = false;
function initSkillCloudInteractions() {
  const clouds = document.querySelectorAll('.skills-cloud-area');
  clouds.forEach((cloud) => {
    const items = cloud.querySelectorAll('.skill-float-item');
    items.forEach((item) => {
      if (item.dataset.dragBound === 'true') return;
      item.dataset.dragBound = 'true';
      item.style.touchAction = 'none';

      item.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        const cloudRect = cloud.getBoundingClientRect();
        const radius = Number(item.dataset.r || 40);
        const cx = Number(item.dataset.cx || radius);
        const cy = Number(item.dataset.cy || radius);

        const originX = cloudRect.left + cx;
        const originY = cloudRect.top + cy;
        const offsetX = event.clientX - originX;
        const offsetY = event.clientY - originY;

        item.classList.add('dragging');
        item.setPointerCapture(event.pointerId);

        const move = (moveEvent) => {
          const rect = cloud.getBoundingClientRect();
          const r = Number(item.dataset.r || radius);
          let nextX = moveEvent.clientX - rect.left - offsetX;
          let nextY = moveEvent.clientY - rect.top - offsetY;

          nextX = Math.max(r + 2, Math.min(rect.width - r - 2, nextX));
          nextY = Math.max(r + 2, Math.min(rect.height - r - 2, nextY));

          const others = Array.from(cloud.querySelectorAll('.skill-float-item')).filter((el) => el !== item);
          others.forEach((other) => {
            const ox = Number(other.dataset.cx || 0);
            const oy = Number(other.dataset.cy || 0);
            const or = Number(other.dataset.r || r);

            const dx = nextX - ox;
            const dy = nextY - oy;
            const distance = Math.hypot(dx, dy) || 0.001;
            const minDist = r + or;
            if (distance < minDist) {
              const push = minDist - distance;
              nextX += (dx / distance) * push;
              nextY += (dy / distance) * push;
            }
          });

          nextX = Math.max(r + 2, Math.min(rect.width - r - 2, nextX));
          nextY = Math.max(r + 2, Math.min(rect.height - r - 2, nextY));

          item.style.left = `${nextX}px`;
          item.style.top = `${nextY}px`;
          item.dataset.cx = String(nextX);
          item.dataset.cy = String(nextY);
        };

        const up = () => {
          item.classList.remove('dragging');
          item.removeEventListener('pointermove', move);
          item.removeEventListener('pointerup', up);
          item.removeEventListener('pointercancel', up);
        };

        item.addEventListener('pointermove', move);
        item.addEventListener('pointerup', up);
        item.addEventListener('pointercancel', up);
      });
    });
  });

  if (!skillCloudBound) {
    skillCloudBound = true;
    let resizeTimeout;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        layoutSkillClouds();
      }, 160);
    });
  }
}

let skillCloudMotionRunning = false;
function initSkillCloudMotion() {
  // Motion physics intentionally disabled: skills now use only CSS float animation
  // to match project-card smoothness without jitter.
  if (skillCloudMotionRunning) return;
  skillCloudMotionRunning = true;
}

function renderResume(data) {
  const container = document.getElementById("resume-details");
  if (!container) return;
  const profile = data.profile || DEFAULT_DATA.profile;
  const resumeUrl = escapeHTML(profile.resumeUrl || DEFAULT_DATA.profile.resumeUrl);
  container.innerHTML = `
    <h3 style="font-family: var(--font-display); font-size: 2.5rem; letter-spacing: -0.01em;">${escapeHTML(profile.headline || "Professional Resume")}</h3>
    <p style="margin-bottom:2.5rem; font-weight:600; color: #a1a1aa;">${escapeHTML(profile.email)} <br> ${escapeHTML(profile.phone)} <br> ${escapeHTML(profile.location)}</p>
    <a class="resume-btn magnetic" href="${resumeUrl}" target="_blank" rel="noopener noreferrer" data-magnetic-strength="25" onclick="handleResumeDownload(event)">
      <span>DOWNLOAD RESUME</span>
    </a>
  `;
}

function renderWorkExperience(data) {
  const container = document.getElementById("experience-container-inject");
  if (!container) return;
  container.innerHTML = "";
  
  (data.professionalExperience || []).forEach((item, index) => {
    const node = document.createElement("article");
    node.className = `work-card reveal-up`;
    node.innerHTML = `
      <div class="work-meta">
          <span class="work-duration">${escapeHTML(item.duration)}</span>
          <h3 class="work-company">${escapeHTML(item.company)}</h3>
          <p class="work-position">${escapeHTML(item.position)}</p>
          <span class="work-domain magnetic" data-magnetic-strength="10">${escapeHTML(item.domain)}</span>
      </div>
      <div class="work-content">
          <p class="work-about">${escapeHTML(item.about)}</p>
          ${item.certificate ? `<a class="btn-link magnetic hover-reveal" style="margin-top:2.5rem" target="_blank" rel="noopener" href="${escapeHTML(item.certificate)}" data-magnetic-strength="20" data-text="CERTIFICATE">CERTIFICATE</a>` : ""}
      </div>
    `;
    container.appendChild(node);
  });
}

function renderProjects(data) {
  const container = document.getElementById("projects-container-inject");
  if (!container) return;
  container.innerHTML = "";

  data.projects.forEach((project) => {
    const hasGithub = Boolean(project.github && String(project.github).trim());
    const hasLive = Boolean(project.demo && String(project.demo).trim());
    const title = escapeHTML(project.title);
    const projectNode = document.createElement("article");
    projectNode.className = "project-card";
    projectNode.innerHTML = `
      <div class="project-img-wrapper magnetic" data-magnetic-strength="10">
        <img src="${escapeHTML(project.image || DEFAULT_PROJECT_IMAGE)}" alt="${title}" class="project-img" onerror="this.onerror=null;this.src='${DEFAULT_PROJECT_IMAGE}'">
      </div>
      <div class="project-info">
        <h3 class="project-title">${title}</h3>
        <p class="project-desc">${escapeHTML(project.description || "")}</p>
        <div class="project-links">
          <a ${hasGithub ? `target="_blank" href="${escapeHTML(project.github)}" rel="noopener"` : `href="#" aria-disabled="true" tabindex="-1"`} class="btn-brutal magnetic hover-reveal ${hasGithub ? "" : "is-disabled"}" data-magnetic-strength="20" data-text="GITHUB">GITHUB</a>
          <a ${hasLive ? `target="_blank" href="${escapeHTML(project.demo)}" rel="noopener"` : `href="#" aria-disabled="true" tabindex="-1"`} class="btn-brutal magnetic hover-reveal ${hasLive ? "" : "is-disabled"}" data-magnetic-strength="20" data-text="LIVE">LIVE</a>
        </div>
      </div>
    `;
    container.appendChild(projectNode);
  });
}

function renderResearch(data) {
  const container = document.getElementById("research-container-inject");
  if (!container) return;
  container.innerHTML = "";

  data.research.forEach((item) => {
    let paperPreview = item.paperSource ? `<a target="_blank" href="${escapeHTML(item.paperSource)}" rel="noopener" class="btn-link magnetic hover-reveal" data-magnetic-strength="20" data-text="PAPER">PAPER</a>` : "";

    const researchNode = document.createElement("article");
    researchNode.className = "research-card reveal-up";
    researchNode.innerHTML = `
      <div>
          <h3 class="project-title">${escapeHTML(item.title)}</h3>
          <p class="research-description">${escapeHTML(item.description || "")}</p>
      </div>
      <div class="project-links" style="margin-top:2.5rem">
        ${paperPreview}
        ${item.link ? `<a target="_blank" href="${escapeHTML(item.link)}" rel="noopener" class="btn-link magnetic hover-reveal" data-magnetic-strength="20" data-text="${escapeHTML(item.ctaLabel || "READ MORE")}">${escapeHTML(item.ctaLabel || "READ MORE")}</a>` : ""}
      </div>
    `;
    container.appendChild(researchNode);
  });
}

function renderHighlights(data) {
  const projectsNode = document.getElementById("count-projects");
  const skillsNode = document.getElementById("count-skills");
  const researchNode = document.getElementById("count-research");
  if (!projectsNode || !skillsNode || !researchNode) return;
  
  const skillCount = data.experience.groups.reduce((sum, group) => sum + group.items.length, 0);
  
  if(typeof gsap !== 'undefined') {
      gsap.to(projectsNode, { innerHTML: data.projects.length, duration: 2.5, snap: { innerHTML: 1 }, ease: "expo.out", scrollTrigger: projectsNode });
      gsap.to(skillsNode, { innerHTML: skillCount, duration: 2.5, snap: { innerHTML: 1 }, ease: "expo.out", scrollTrigger: skillsNode });
      gsap.to(researchNode, { innerHTML: data.research.length, duration: 2.5, snap: { innerHTML: 1 }, ease: "expo.out", scrollTrigger: researchNode });
  } else {
      projectsNode.innerHTML = data.projects.length;
      skillsNode.innerHTML = skillCount;
      researchNode.innerHTML = data.research.length;
  }
}

function renderPortfolio(data) {
  renderResume(data);
  renderSkills(data);
  layoutSkillClouds();
  initSkillCloudInteractions();
  initSkillCloudMotion();
  renderWorkExperience(data);
  renderProjects(data);
  renderResearch(data);
  wrapHoverReveals();
  
  setTimeout(() => renderHighlights(data), 100);

  // Restart GSAP triggers after precise DOM stabilization
  if(typeof ScrollTrigger !== 'undefined') {
    setTimeout(() => { 
        ScrollTrigger.refresh(); 
        initBrutalistGSAP(); 
    }, 600);
  }
}

// --- Menu & Global Interactions ---
function toggleMenu() {
  const menu = document.getElementById("mobile-menu");
  const navLinks = document.querySelector(".mobile-nav-links");
  const icon = document.querySelector(".hamburger-menu");
  if (!menu || !icon) return;
  menu.classList.toggle("open");
  icon.classList.toggle("open");
  
  if(menu.classList.contains('open') && typeof gsap !== 'undefined') {
      gsap.fromTo(navLinks.children, 
          { y: 50, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'expo.out', delay: 0.2 }
      );
  }
}

let lenisInstance;
function initLenis() {
  if (typeof Lenis === 'undefined') return;
  lenisInstance = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
    touchMultiplier: 1.4,
    wheelMultiplier: 1
  });
  const progress = document.getElementById("scroll-progress");

  lenisInstance.on('scroll', (e) => {
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${Math.min(100, Math.max(0, max > 0 ? (e.scroll / max) * 100 : 0))}%`;
    }
  });

  if(typeof gsap !== 'undefined') {
      lenisInstance.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => { lenisInstance.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
  } else {
      requestAnimationFrame(function raf(time) { lenisInstance.raf(time); requestAnimationFrame(raf); });
  }
}

function bindFloatingNavbar() {
    const header = document.getElementById("main-header");
    if (!header) return;

    // Keep navbar persistent; only add subtle elevation once page starts scrolling.
    const syncScrolledState = () => {
      if (window.scrollY > 10) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
      header.classList.remove("hidden");
    };

    syncScrolledState();
    window.addEventListener("scroll", syncScrolledState, { passive: true });
}

function initNavbarThemeObserver() {
  const header = document.getElementById("main-header");
  if (!header) return;

  const sections = Array.from(document.querySelectorAll("main section, main footer"));
  if (!sections.length) return;

  const updateTheme = () => {
    const probeY = 100;
    let active = null;

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        active = section;
        break;
      }
    }

    if (!active) {
      active = sections.find((section) => section.getBoundingClientRect().bottom > 0) || sections[0];
    }

    const shouldInvert = active.classList.contains("invert-section");
    header.classList.toggle("nav-invert", shouldInvert);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateTheme();
      ticking = false;
    });
  };

  updateTheme();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

function initHeroBackgroundLoop() {
  const tracks = Array.from(document.querySelectorAll('.hero-diagonal-track'));
  if (!tracks.length) return;

  tracks.forEach((track) => {
    if (track.dataset.loopBuilt === 'true') return;
    const base = (track.querySelector('span')?.textContent || 'TANISHQ RAWAT').trim();

    while (track.children.length < 16) {
      const span = document.createElement('span');
      span.textContent = base;
      track.appendChild(span);
    }

    const copies = Array.from(track.children).map((node) => node.cloneNode(true));
    copies.forEach((node) => track.appendChild(node));
    track.dataset.loopBuilt = 'true';
  });
}

function initLoopingWatermarks() {
  const watermarks = Array.from(document.querySelectorAll('.loop-watermark'));
  if (!watermarks.length) return;

  watermarks.forEach((watermark) => {
    if (watermark.dataset.loopBuilt === 'true') return;

    const base = (watermark.dataset.loopText || watermark.textContent || '').trim();
    if (!base) return;

    watermark.textContent = '';
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 10; i += 1) {
      const span = document.createElement('span');
      span.textContent = base;
      fragment.appendChild(span);
    }

    watermark.appendChild(fragment);
    const clones = Array.from(watermark.children).map((node) => node.cloneNode(true));
    clones.forEach((node) => watermark.appendChild(node));

    if (watermark.dataset.loopDuration) {
      watermark.style.setProperty('--loop-duration', watermark.dataset.loopDuration);
    }

    watermark.dataset.loopBuilt = 'true';
  });
}

function bindNavigation() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      event.preventDefault();
      
      const targetElement = document.querySelector(targetId);
      if (targetElement && lenisInstance) {
        lenisInstance.scrollTo(targetElement, { offset: -24, duration: 1.2 });
      } else if (targetElement) {
        targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      if (targetElement) {
        history.replaceState(null, "", targetId);
      }

      const menu = document.getElementById("mobile-menu");
      if(menu && menu.classList.contains("open")) { toggleMenu(); }
    });
  });
}

function initCursorAndMagnetic() {
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');
    if(!dot || !outline) return;

    if (window.matchMedia('(pointer: coarse)').matches) {
        dot.style.display = 'none';
        outline.style.display = 'none';
        document.documentElement.style.cursor = 'auto';
        document.body.style.cursor = 'auto';
        return;
    }

    let targetX = 0, targetY = 0;
    let dotX = 0, dotY = 0;
    let outlineX = 0, outlineY = 0;
    let initialized = false;

    const showCursor = () => {
      dot.classList.add('is-visible');
      outline.classList.add('is-visible');
    };

    const moveTo = (x, y) => {
      targetX = x;
      targetY = y;
      if (!initialized) {
        dotX = x;
        dotY = y;
        outlineX = x;
        outlineY = y;
        initialized = true;
      }
      showCursor();
    };

    window.addEventListener('pointermove', (e) => moveTo(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerenter', (e) => moveTo(e.clientX, e.clientY));
    window.addEventListener('pointerleave', () => {
      dot.classList.remove('is-visible', 'hover');
      outline.classList.remove('is-visible', 'hover', 'clicking');
    });

    const loop = () => {
      const dotDist = Math.hypot(targetX - dotX, targetY - dotY);
      const outlineDist = Math.hypot(targetX - outlineX, targetY - outlineY);
      const dotEase = dotDist > 120 ? 0.52 : 0.34;
      const outlineEase = outlineDist > 120 ? 0.24 : 0.18;

      dotX += (targetX - dotX) * dotEase;
      dotY += (targetY - dotY) * dotEase;
      outlineX += (targetX - outlineX) * outlineEase;
      outlineY += (targetY - outlineY) * outlineEase;

      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      outline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    window.addEventListener('pointerdown', () => outline.classList.add('clicking'));
    window.addEventListener('pointerup', () => outline.classList.remove('clicking'));

    // Reattach hovers purely dynamically for late rendering DOM
    const attachHovers = () => {
        const interactables = document.querySelectorAll('a, button, .magnetic, .hover-reveal');
        interactables.forEach(el => {
            if (el.dataset.cursorBound === 'true') return;
            el.dataset.cursorBound = 'true';
            el.addEventListener('mouseenter', () => {
              outline.classList.add('hover');
              dot.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
              outline.classList.remove('hover');
              dot.classList.remove('hover');
            });
            el.addEventListener('focus', () => outline.classList.add('hover'));
            el.addEventListener('blur', () => outline.classList.remove('hover'));
        });

        const magnetics = document.querySelectorAll('.magnetic');
        magnetics.forEach(el => {
            if (el.dataset.magneticBound === 'true') return;
            el.dataset.magneticBound = 'true';
            el.addEventListener('mousemove', function(e) {
                const strength = parseInt(this.dataset.magneticStrength || 20);
                const pos = this.getBoundingClientRect();
                const mx = e.clientX - pos.left - pos.width/2;
                const my = e.clientY - pos.top - pos.height/2;
              this._magX = mx * (strength / 100);
              this._magY = my * (strength / 100);
              if (this._magRaf) return;
              this._magRaf = requestAnimationFrame(() => {
                this.style.transform = `translate(${this._magX.toFixed(2)}px, ${this._magY.toFixed(2)}px)`;
                this._magRaf = null;
              });
            });
            el.addEventListener('mouseleave', function() {
              if (this._magRaf) {
                cancelAnimationFrame(this._magRaf);
                this._magRaf = null;
              }
                this.style.transform = `translate(0px, 0px)`;
                this.style.transition = `transform 0.6s cubic-bezier(0.19, 1, 0.22, 1)`;
            });
            el.addEventListener('mouseenter', function() {
                this.style.transition = `none`;
            });
        });
    };
    
    // Initial attach
    attachHovers();
    // Reattach when DOM gets dynamically populated from Supabase
    setTimeout(attachHovers, 1500);
}

function bindSecretAdminAccess() {
  const hiddenLink = document.getElementById("secret-admin-link");
  const logo = document.querySelector(".logo");
  if (!hiddenLink || !logo) return;
  let timer = null;
  logo.addEventListener("mousedown", () => { timer = window.setTimeout(() => hiddenLink.click(), 850); });
  ["mouseup", "mouseleave"].forEach((ev) => { logo.addEventListener(ev, () => { if (timer) window.clearTimeout(timer); timer = null; }); });
}

// --- GSAP Brutalist Animations ---
function initBrutalistGSAP() {
    if(typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    
    // SplitType for advanced kinetic typography (Masked reveals)
    if(typeof SplitType !== 'undefined') {
        const chars = document.querySelectorAll('.split-chars');
        chars.forEach(char => {
            // Revert first if already split to avoid double nesting on refresh
            if(char.classList.contains('is-split')) return;
            const text = new SplitType(char, { types: 'chars', charClass: 'type-mask' });
            char.classList.add('is-split');
            
            gsap.from(text.chars, {
                opacity: 0,
                yPercent: 120, // push below mask
                stagger: 0.03,
                duration: 1.2,
                ease: 'expo.out',
                scrollTrigger: { trigger: char, start: 'top 95%' }
            });
        });

        const lines = document.querySelectorAll('.split-lines');
        lines.forEach(line => {
             if(line.classList.contains('is-split')) return;
             const text = new SplitType(line, { types: 'lines', lineClass: 'line-mask' });
             line.classList.add('is-split');
             
             // Wrap lines again to allow inner animation relative to mask
             text.lines.forEach(l => {
                 const inner = document.createElement('div');
                 inner.innerHTML = l.innerHTML;
                 l.innerHTML = '';
                 l.appendChild(inner);
                 
                 gsap.from(inner, {
                     yPercent: 120,
                     opacity: 0,
                     duration: 1.2,
                     ease: 'expo.out',
                     scrollTrigger: { trigger: line, start: 'top 95%' }
                 });
             });
        });
    }

    // Standard Reveal Ups
    gsap.utils.toArray('.reveal-up').forEach(el => {
        gsap.fromTo(el, 
            { opacity: 0, y: 75 },
            { opacity: 1, y: 0, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } }
        );
    });

    // Horizontal Scroll Work — native CSS scroll (no pin/lock)

    // Image parallax removed — keeps icons centered in cards

    // Subtler Parallax Watermarks
    gsap.utils.toArray('.scroll-parallax').forEach(wm => {
        const speed = parseFloat(wm.dataset.speed || 0.1);
        gsap.to(wm, {
            yPercent: -(speed * 1000),
            ease: "none",
            scrollTrigger: {
                trigger: wm.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });
}

// --- Premium Features: Preloader & Status ---
function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    
    let progress = 0;
    const progressEl = document.getElementById('preloader-progress');
    
    const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress > 90) progress = 90;
        if (progressEl) progressEl.textContent = Math.floor(progress) + '%';
    }, 200);
    
    // Complete preloader after 1.5s
    setTimeout(() => {
        clearInterval(interval);
        if (progressEl) progressEl.textContent = '100%';
    }, 1500);
}

function initLiveStatus() {
    const liveStatus = document.getElementById('live-status');
    if (!liveStatus) return;
    
    // Hide status indicator on scroll
    let lastScrollTop = 0;
    window.addEventListener('scroll', throttle(() => {
        const scrollTop = window.scrollY;
        if (scrollTop > 200) {
            liveStatus.style.opacity = '0';
            liveStatus.style.pointerEvents = 'none';
        } else {
            liveStatus.style.opacity = '1';
            liveStatus.style.pointerEvents = 'auto';
        }
        lastScrollTop = scrollTop;
    }, 100));
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// --- Premium Text Reveal Animations ---
function initTextReveals() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    
    // Staggered Letter Reveals
    const revealElements = document.querySelectorAll('[data-reveal="stagger"]');
    revealElements.forEach(el => {
        if (!el.textContent.trim()) return;
        const text = el.textContent;
        el.innerHTML = text.split('').map(char => 
            `<span style="display:inline-block">${char === ' ' ? '&nbsp;' : char}</span>`
        ).join('');
        
        gsap.from(el.querySelectorAll('span'), {
            opacity: 0,
            y: 20,
            stagger: 0.05,
            duration: 0.6,
            ease: 'back.out',
            scrollTrigger: { trigger: el, start: 'top 80%' }
        });
    });
}

// --- Enhanced Resume Download Micro-interaction ---
function handleResumeDownload(event) {
    const btn = event.target.closest('.resume-btn');
    if (!btn) return;
    
    btn.classList.add('downloading');
    
    setTimeout(() => {
        const checkmark = document.createElement('span');
        checkmark.className = 'resume-check';
        checkmark.innerHTML = '✓';
        btn.appendChild(checkmark);
        
        setTimeout(() => {
            checkmark.remove();
            btn.classList.remove('downloading');
        }, 2000);
    }, 800);
}

    // --- Advanced Scroll Progress ---
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;
    
    window.addEventListener('scroll', throttle(() => {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    }, 50));
}
document.addEventListener("DOMContentLoaded", async () => {
  // Initialize preloader immediately
  initPreloader();
  initScrollProgress();
  
  wrapHoverReveals(); // Init pure HTML hovers first
  initHeroBackgroundLoop();
  initLoopingWatermarks();
  initLenis();
  initCursorAndMagnetic();
  initLiveStatus();
  bindFloatingNavbar();
  initNavbarThemeObserver();
  
  const data = await loadPortfolioData();
  renderPortfolio(data);

  window.addEventListener("storage", (event) => {
    if (!isLocalDevHost()) return;
    if (![STORAGE_KEY, LEGACY_KEY, "portfolioDataV2", "portfolioData", "portfolioDataLastUpdated"].includes(event.key || "")) return;
    renderPortfolio(loadPortfolioDataLocal());
  });
  
  bindNavigation();
  bindSecretAdminAccess();
  initTextReveals();

  if (getSupabaseClient()) {
    let lastSnapshot = JSON.stringify(data);
    window.setInterval(async () => {
      const latest = await loadPortfolioData();
      const nextSnapshot = JSON.stringify(latest);
      if (nextSnapshot !== lastSnapshot) {
        renderPortfolio(latest);
        lastSnapshot = nextSnapshot;
      }
    }, CLOUD_POLL_INTERVAL_MS);
  }
});
