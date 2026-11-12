const deck = document.querySelector("#deck");
const slides = Array.from(document.querySelectorAll(".slide"));
const pageNav = document.querySelector(".page-nav");
const progressBar = document.querySelector(".progress span");
const topLinks = Array.from(document.querySelectorAll(".top-nav a"));
const currentPageLabel = document.querySelector("#current-page");
const totalPageLabel = document.querySelector("#total-pages");
const slideRange = document.querySelector("#slide-range");
const zoomControl = document.querySelector(".zoom-control");
const customCursor = document.querySelector(".custom-cursor");
const mobileQuery = window.matchMedia("(max-width: 768px)");

let activeSlides = [...slides];
let activeFilter = "全部";
let forcedActiveSlide = null;
let forcedActiveTimer = null;
let wheelLock = false;
let activeTooltipTarget = null;
let currentSection = "home";
let currentIntersectionSlide = null;
let toastApi = null;

const chapterLinks = [
  { label: "首页", target: "page-1", section: "home", hash: "home" },
  { label: "关于我", target: "page-2", section: "about", hash: "about" },
  { label: "精选项目", target: "page-7", section: "featured", hash: "featured" },
  { label: "内容传播", target: "page-5", section: "content", hash: "content" },
  { label: "视频剪辑", target: "page-9", section: "video", hash: "video" },
  { label: "平面设计", target: "page-16", section: "design", hash: "design" },
  { label: "项目执行", target: "page-19", section: "execution", hash: "project" },
  { label: "联系我", target: "page-22", section: "contact", hash: "contact" },
];

const contactInfo = {
  email: "17721123908@163.com",
  phone: "17721123908",
  wechat: "zyc499742810",
  resumeUrl: "周一纯-2027级-简历.pdf",
};

const hashAliases = chapterLinks.reduce((map, item) => {
  map[item.hash] = item.target;
  map[item.target] = item.target;
  return map;
}, {});

const filterOptions = [
  "全部",
  "公众号内容",
  "小红书内容",
  "视频剪辑",
  "平面设计",
  "活动传播",
  "项目执行",
  "可持续 / 社会创新",
];

const tagTips = {
  内容策划: "从项目价值、平台语境和用户兴趣中提炼选题入口。",
  社群运营: "围绕活动、空间和用户反馈维护持续互动。",
  活动执行: "推进排期、物料、现场支持与复盘反馈。",
  视频剪辑: "筛选素材、控制节奏、整理字幕并适配短视频平台。",
  可持续传播: "把环保、公益与社会创新议题转化为公众可理解的表达。",
  项目协作: "协调合作方、团队成员和不同内容节点，保证项目推进。",
};

const caseMeta = {
  "page-5": {
    title: "活动回顾记录",
    role: "公众号内容策划 / 活动复盘写作",
    tags: ["内容策划", "社群运营", "可持续传播"],
    categories: ["公众号内容", "活动传播", "可持续 / 社会创新"],
    summary: "把线下活动、社群氛围与参与者故事整理成可阅读、可传播、可沉淀的公众号内容。",
  },
  "page-6": {
    title: "线下展览内容转译与宣传",
    role: "展览信息整理 / 图文内容写作",
    tags: ["内容策划", "可持续传播", "项目协作"],
    categories: ["公众号内容", "活动传播", "可持续 / 社会创新"],
    summary: "围绕展览主题和空间体验，完成适配公众阅读的线上内容转译。",
  },
  "page-7": {
    title: "大型活动内容传播与招募支持",
    role: "传播重点提炼 / 活动节点内容支持",
    tags: ["内容策划", "活动执行", "项目协作"],
    categories: ["公众号内容", "活动传播", "项目执行", "可持续 / 社会创新"],
    summary: "为 SK 社会创新挑战赛等大型活动拆解赛程信息、提炼招募和决赛传播重点。",
  },
  "page-8": {
    title: "小红书新媒体创作",
    role: "选题策划 / 标题优化 / 正文与封面协作",
    tags: ["内容策划", "社群运营", "可持续传播"],
    categories: ["小红书内容", "活动传播", "可持续 / 社会创新"],
    summary: "运营 @BottleDream、@BottleDream basecamp、@GoodJob猎手、@平行光Paralight 等多个账号，发布笔记 60+ 条，累计实现阅读 / 播放量 4 万+，新增粉丝 5000+。",
  },
  "page-10": {
    title: "长视频切片剪辑",
    role: "爆点提炼 / 1 分钟短视频剪辑 / 封面协作",
    tags: ["视频剪辑", "内容策划", "可持续传播"],
    categories: ["视频剪辑", "小红书内容", "可持续 / 社会创新"],
    summary: "将 GoodJob 长视频转化为短视频切片，10+ 条视频获得 300+ 点赞收藏。",
  },
  "page-12": {
    title: "大型活动开场视频",
    role: "独立完成开场视频 / 脚本构思 / 素材整理 / 剪辑调整",
    tags: ["视频剪辑", "活动执行", "项目协作"],
    categories: ["视频剪辑", "活动传播", "可持续 / 社会创新"],
    summary: "独立完成 SK 社会创新挑战赛决赛暖场视频，保障开场传播效果。",
  },
  "page-14": {
    title: "口播视频",
    role: "脚本构思 / 素材整理 / 视频剪辑 / 字幕调整",
    tags: ["视频剪辑", "内容策划", "可持续传播"],
    categories: ["视频剪辑", "小红书内容", "可持续 / 社会创新"],
    summary: "用更直接的人声讲述降低项目理解成本，支持产品介绍、活动传播与后续咨询转化。",
  },
  "page-17": {
    title: "产品详情页设计",
    role: "两位核心内容伙伴之一 / 详情页延展设计 / 页面文案",
    tags: ["内容策划", "平面设计", "可持续传播"],
    categories: ["平面设计", "可持续 / 社会创新"],
    summary: "基于设计师模板完成平行光 ParaLight 产品详情页设计，带动 300+ 用户咨询。",
  },
  "page-18": {
    title: "小红书图片设计",
    role: "封面构思 / 图文排版 / 信息层级整理",
    tags: ["内容策划", "平面设计", "视频剪辑"],
    categories: ["平面设计", "小红书内容", "活动传播"],
    summary: "为活动传播、视频封面和系列内容制作小红书视觉素材，提升点击吸引力与统一度。",
  },
  "page-20": {
    title: "社会创新项目支持与资料整理",
    role: "资料搜集 / 案例整理 / 选题研究",
    tags: ["项目协作", "内容策划", "可持续传播"],
    categories: ["项目执行", "可持续 / 社会创新"],
    summary: "围绕小红书公益薯「创造有意司」项目搭建资料基础，并支持后续内容策划与传播。",
  },
  "page-21": {
    title: "活动沟通与协商",
    role: "合作方沟通 / 排期整理 / 现场支持",
    tags: ["项目协作", "活动执行", "社群运营"],
    categories: ["项目执行", "活动传播"],
    summary: "协调 20+ 合作机构，支持落地 4 场展览、30+ 场线下活动。",
  },
};

// Centralised case data: amend these fields instead of hunting through page markup.
const projectArchive = {
  "page-7": {
    type: "社会创新活动传播",
    role: "传播重点提炼 / 活动节点内容支持",
    audience: "关注社会创新的青年参与者",
    platforms: ["公众号", "社交媒体"],
    tools: ["飞书", "Excel"],
    result: "延续赛事传播声量，相关话题社媒阅读量 8w+。",
    challenge: "赛事信息与报名节点密集，需要把参赛路径转化为清晰、易行动的公开内容。",
    action: "梳理赛程与招募信息，提炼初筛、决赛等传播重点，并支持活动节点内容发布。",
    insight: "先回答“我能不能参加、下一步做什么”，比完整罗列赛事信息更能降低理解门槛。",
    timeline: [
      ["资料梳理", "归集赛程、规则与参与入口，形成可复用的信息底稿。"],
      ["招募转译", "将赛事节点改写为面向公众的传播重点与行动提示。"],
      ["节点发布", "配合初筛、决赛等阶段持续更新传播内容。"],
      ["复盘沉淀", "整理反馈与传播素材，支持赛后内容延续。"],
    ],
  },
  "page-10": {
    type: "短视频内容转译",
    role: "爆点提炼 / 1 分钟短视频剪辑 / 封面协作",
    audience: "小红书、抖音等短视频平台用户",
    platforms: ["小红书", "抖音"],
    tools: ["剪映", "Figma"],
    result: "10+ 条视频获得 300+ 点赞收藏，助力新账号增长 2000+ 粉丝。",
    challenge: "长视频信息密度高，需要在不牺牲故事线的前提下找到可独立传播的片段。",
    action: "筛选人物冲突、行动变化与共鸣表达，剪成约 1 分钟内容，并配合字幕与封面适配。",
    insight: "先以人物和具体问题建立情绪入口，再补充议题信息，能让公益故事更易被看完与转发。",
    timeline: [
      ["长视频素材", "回看原始内容，标记人物、行动与议题的关键片段。"],
      ["选题拆解", "把一个完整故事拆成适合独立观看的短视频主题。"],
      ["剪辑字幕", "压缩叙事节奏，整理字幕与信息出现顺序。"],
      ["封面适配", "协作完成封面与标题，让首屏先交代看点。"],
      ["发布复盘", "根据平台反馈沉淀可复用的切片方向。"],
    ],
  },
  "page-12": {
    type: "大型活动开场视频",
    role: "独立完成脚本、素材整理与剪辑调整",
    audience: "SK 社会创新挑战赛决赛现场观众",
    platforms: ["线下活动", "公众号", "视频号"],
    tools: ["剪映", "Canva"],
    result: "保障决赛开场传播效果，相关话题社媒阅读量 8w+。",
    challenge: "需要在开场前有限时间内带入赛事主题，并让现场观众快速进入情境。",
    action: "围绕赛事主题组织画面和节奏，完成脚本构思、素材整理、剪辑、字幕校对，并按现场需求迭代版本。",
    timeline: [
      ["主题梳理", "确定赛事主张与开场需要传达的关键信息。"],
      ["素材组织", "统一照片、图形与文字素材的叙事顺序。"],
      ["剪辑成片", "完成节奏、字幕与画面衔接，形成开场版本。"],
      ["现场校准", "根据播放时长与现场节奏多次调整版本。"],
    ],
  },
  "page-17": {
    type: "关系型深度旅行产品内容包装",
    role: "两位核心内容伙伴之一 / 页面内容与延展设计",
    audience: "关注深度旅行与乡村体验的用户",
    platforms: ["小程序", "公众号", "小红书"],
    tools: ["Figma", "Canva", "AI 工具"],
    result: "带动 300+ 用户咨询，并支持后续报名转化。",
    challenge: "关系型深度旅行的价值较抽象，需要转化为用户能理解、能报名的小程序内容。",
    action: "梳理用户痛点和项目亮点，在设计师模板基础上完成页面内容、版式延展及传播素材支持。",
    insight: "把“旅行产品”拆成场景、关系和可获得的体验，能让陌生用户更快判断是否适合自己。",
    timeline: [
      ["资料收集", "汇集目的地、行程与体验素材，建立内容基础。"],
      ["需求梳理", "从咨询问题中提炼用户在意的出发理由与信息缺口。"],
      ["亮点提炼", "将关系型体验转译为具体可感知的行程价值。"],
      ["页面包装", "在设计师模板基础上延展详情页信息层级与文案。"],
      ["公域承接", "把页面内容转为推文、短视频脚本和小红书素材。"],
    ],
  },
  "page-20": {
    type: "社会创新项目资料与传播支持",
    role: "资料搜集 / 案例整理 / 选题研究",
    audience: "项目团队及后续传播协作方",
    platforms: ["飞书", "活动回顾内容"],
    tools: ["飞书多维表格", "Excel"],
    result: "相关活动回顾视频与文字内容获 600+ 点赞收藏、400+ 转发。",
    challenge: "合作方和案例类型分散，需要建立可用于内容策划、项目执行与沟通的资料基础。",
    action: "搜集社会企业、公益组织、文化空间、社区伙伴与可持续项目资料，整理案例并支持活动后传播。",
    timeline: [
      ["需求调研", "确认项目所需案例类型与合作方信息维度。"],
      ["案例收集", "检索并归类社会企业、公益组织与社区伙伴资料。"],
      ["内容研究", "提炼可用于选题与传播的项目亮点和议题切口。"],
      ["资料沉淀", "形成后续策划、执行与合作沟通可调用的资料基础。"],
      ["活动回顾", "协助制作回顾视频与传播物料，延续线下活动声量。"],
    ],
  },
  "page-21": {
    type: "线下活动执行与跨方协作",
    role: "活动传播 / 合作沟通 / 信息与现场支持",
    audience: "basecamp 社群、合作机构与活动参与者",
    platforms: ["飞书", "Excel", "社群活动日历"],
    tools: ["飞书多维表格", "Excel"],
    result: "协调 20+ 合作机构，支持落地 4 场展览、30+ 场线下活动。",
    challenge: "空间活动涉及长期排期、合作方需求与现场资源，需要保持信息同步和执行连续性。",
    action: "搭建活动统计与日历，完成合作方排期沟通、内容需求对齐、物料整理和现场支持。",
    insight: "把零散沟通变成可更新的共享信息，能显著降低活动协同成本。",
    timeline: [
      ["需求确认", "确认活动形式、资源需求与对外信息。"],
      ["合作沟通", "对齐主办方、合作机构的排期与内容需求。"],
      ["排期物料", "更新活动日历，整理传播文案与现场物料。"],
      ["现场执行", "支持活动落地并收集现场信息。"],
      ["复盘发布", "整理反馈与内容素材，沉淀下一轮协作依据。"],
    ],
  },
};

const imageAnnotations = {
  "page-10": [
    {
      selector: ".cover-a img",
      x: 22,
      y: 13,
      title: "首屏问题",
      description: "用具体、可感知的问题建立观看理由，让陌生用户先理解这条内容为什么值得点开。",
    },
    {
      selector: ".cover-b img",
      x: 73,
      y: 17,
      title: "封面信息层级",
      description: "先突出人物关系和核心事件，再以简短文字补足议题背景，避免首屏信息过载。",
    },
  ],
  "page-17": [
    {
      selector: ".paralight-main-shot img",
      x: 73,
      y: 24,
      title: "目的地价值",
      description: "将地理信息、体验场景和出发理由放在同一阅读路径中，帮助用户快速判断产品是否适合自己。",
    },
    {
      selector: ".paralight-shot-stack figure:nth-child(2) img",
      x: 34,
      y: 42,
      title: "内容节奏",
      description: "把长段资料拆成短段、图片和留白，让复杂旅行信息保持可扫读。",
    },
  ],
  "page-20": [
    {
      selector: ".research-board figure:first-child img",
      x: 42,
      y: 18,
      title: "案例分类",
      description: "用统一字段归纳案例，方便后续按议题、伙伴类型和传播方向快速调用。",
    },
    {
      selector: ".research-board figure:nth-child(2) img",
      x: 76,
      y: 18,
      title: "线下传播延续",
      description: "活动结束后继续整理可分享的现场内容，让项目影响不只停留在线下。",
    },
  ],
};

function padPage(number) {
  return String(number).padStart(2, "0");
}

function activeIndexOf(slide) {
  return activeSlides.indexOf(slide);
}

function getCurrentSlide() {
  if (forcedActiveSlide) return forcedActiveSlide;
  if (currentIntersectionSlide && activeSlides.includes(currentIntersectionSlide)) return currentIntersectionSlide;
  const deckCenter = deck.scrollLeft + deck.clientWidth / 2;
  return activeSlides.reduce((closest, slide) => {
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const distance = Math.abs(slideCenter - deckCenter);
    return distance < closest.distance ? { slide, distance } : closest;
  }, { slide: activeSlides[0], distance: Infinity }).slide;
}

function getCurrentIndex() {
  return Math.max(0, activeIndexOf(getCurrentSlide()));
}

function getSectionForSlide(slide) {
  if (slide?.id === "page-7") return "featured";
  const index = slides.indexOf(slide);
  if (index <= 0) return "home";
  if (index === 1) return "about";
  if (index >= 4 && index <= 7) return "content";
  if (index >= 8 && index <= 14) return "video";
  if (index >= 15 && index <= 17) return "design";
  if (index >= 18 && index <= 20) return "execution";
  return "contact";
}

function updatePageControls(index = getCurrentIndex()) {
  const total = Math.max(1, activeSlides.length);
  const boundedIndex = Math.min(total - 1, Math.max(0, index));
  const progress = ((boundedIndex + 1) / total) * 100;

  if (progressBar) progressBar.style.width = `${progress}%`;
  if (currentPageLabel) currentPageLabel.textContent = padPage(boundedIndex + 1);
  if (totalPageLabel) totalPageLabel.textContent = padPage(total);
  if (slideRange) {
    const rangeProgress = total > 1 ? (boundedIndex / (total - 1)) * 100 : 0;
    slideRange.max = String(total);
    slideRange.value = String(boundedIndex + 1);
    slideRange.style.setProperty("--range-progress", `${rangeProgress}%`);
  }
  const currentSectionLabel = document.querySelector("#current-section");
  if (currentSectionLabel) {
    currentSectionLabel.textContent = chapterLinks.find((item) => item.section === currentSection)?.label || "作品集";
  }
}

function lockActiveSlide(slide, duration = 520) {
  forcedActiveSlide = slide;
  window.clearTimeout(forcedActiveTimer);
  updateActiveState();
  forcedActiveTimer = window.setTimeout(() => {
    forcedActiveSlide = null;
    updateActiveState();
  }, duration);
}

function scrollToSlide(index, behavior = "smooth") {
  const nextIndex = Math.min(activeSlides.length - 1, Math.max(0, index));
  const nextSlide = activeSlides[nextIndex];
  if (!nextSlide) return;

  const left = nextSlide.offsetLeft - (deck.clientWidth - nextSlide.offsetWidth) / 2;
  deck.scrollTo({ left, behavior });
  nextSlide.scrollTop = 0;
  lockActiveSlide(nextSlide, behavior === "smooth" ? 700 : 160);
  replaceHashForSlide(nextSlide);
  updatePageControls(nextIndex);
}

function scrollToSlideById(id, behavior = "smooth") {
  const slide = document.getElementById(hashAliases[id] || id);
  if (!slide) return;
  if (!activeSlides.includes(slide)) {
    setFilter("全部", false);
  }
  const targetIndex = activeIndexOf(slide);
  if (targetIndex >= 0) scrollToSlide(targetIndex, behavior);
}

function scrollToHash(instant = false) {
  const id = hashAliases[window.location.hash.slice(1)] || window.location.hash.slice(1);
  if (!id) return;
  scrollToSlideById(id, instant ? "auto" : "smooth");
}

function replaceHashForSlide(slide) {
  const section = getSectionForSlide(slide);
  const item = chapterLinks.find((link) => link.section === section);
  const hash = item?.hash || slide.id;
  if (window.location.hash !== `#${hash}`) {
    history.replaceState(null, "", `#${hash}`);
  }
}

function updateActiveState() {
  const currentSlide = getCurrentSlide();
  const index = Math.max(0, activeIndexOf(currentSlide));
  const section = getSectionForSlide(currentSlide);
  currentSection = section;

  slides.forEach((slide) => {
    slide.classList.toggle("is-visible", slide === currentSlide);
  });

  navDots.forEach((dot) => {
    const target = document.querySelector(dot.getAttribute("href"));
    dot.classList.toggle("is-active", target === currentSlide);
    dot.classList.toggle("is-hidden", !activeSlides.includes(target));
  });

  topLinks.forEach((link) => {
    const target = document.querySelector(link.getAttribute("href"));
    link.classList.toggle("is-active", target ? getSectionForSlide(target) === section : false);
  });

  document.querySelectorAll(".toc-link").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.section === section);
  });

  updatePageControls(index);
}

function includeSlide(slide) {
  if (activeFilter === "全部") return true;
  if (["page-1", "page-2", "page-3", "page-4", "page-9", "page-16", "page-19", "page-22"].includes(slide.id)) {
    return true;
  }
  return caseMeta[slide.id]?.categories.includes(activeFilter);
}

function refreshActiveSlides(keepCurrent = true) {
  const current = getCurrentSlide();
  slides.forEach((slide) => {
    slide.classList.toggle("is-filtered-out", !includeSlide(slide));
  });
  activeSlides = slides.filter(includeSlide);
  const nextSlide = keepCurrent && activeSlides.includes(current)
    ? current
    : activeSlides.find((slide) => caseMeta[slide.id]?.categories.includes(activeFilter)) || activeSlides[0];
  updateFilterUI();
  if (nextSlide) scrollToSlide(activeIndexOf(nextSlide), "auto");
}

function setFilter(filter, keepCurrent = true) {
  activeFilter = filter;
  refreshActiveSlides(keepCurrent);
}

function updateFilterUI() {
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.filter === activeFilter);
  });
  document.querySelectorAll(".toc-case-link").forEach((link) => {
    const categories = link.dataset.categories.split("|");
    link.classList.toggle("is-hidden", activeFilter !== "全部" && !categories.includes(activeFilter));
  });
}

// Page navigation dots.
slides.forEach((slide, index) => {
  const link = document.createElement("a");
  link.href = `#${slide.id}`;
  link.setAttribute("aria-label", `跳转到第 ${index + 1} 页：${slide.dataset.title}`);
  pageNav?.appendChild(link);
});

const navDots = Array.from(pageNav?.querySelectorAll("a") || []);

function renderArchiveCard(data) {
  if (!data) return "";
  const fields = [
    ["项目类型", data.type],
    ["我的角色", data.role],
    ["目标用户", data.audience],
    ["使用平台", data.platforms?.join(" / ")],
    ["使用工具", data.tools?.join(" / ")],
    ["核心成果", data.result],
  ].filter(([, value]) => value);

  return `
    <section class="project-archive" aria-label="项目档案">
      <p class="archive-kicker">PROJECT ARCHIVE</p>
      <div class="archive-grid">
        ${fields.map(([label, value]) => `<div class="archive-item"><b>${label}</b><span>${value}</span></div>`).join("")}
      </div>
    </section>
  `;
}

function renderCaseNarrative(data) {
  if (!data) return "";
  const blocks = [
    ["挑战", data.challenge],
    ["行动", data.action],
    ["成果", data.result],
    ["思考", data.insight],
  ].filter(([, value]) => value);

  return `
    <section class="case-narrative" aria-label="挑战、行动与成果">
      ${blocks.map(([label, value]) => `<div class="narrative-item"><b>${label}</b><p>${value}</p></div>`).join("")}
    </section>
  `;
}

function renderProjectTimeline(data, id) {
  if (!data?.timeline?.length) return "";
  return `
    <section class="project-timeline" data-timeline="${id}" aria-label="项目流程">
      <div class="timeline-title-row"><p class="archive-kicker">PROCESS</p><span>点击节点查看我的动作</span></div>
      <div class="timeline-track">
        ${data.timeline.map(([title, description], index) => `
          <button class="timeline-node${index === 0 ? " is-active" : ""}" type="button" data-timeline-index="${index}" aria-expanded="${index === 0}">
            <span class="timeline-step">0${index + 1}</span>
            <b>${title}</b>
            <small>${description}</small>
          </button>
        `).join("")}
      </div>
    </section>
  `;
}

// Case cards: collapse dense project pages into a readable summary first.
function setupCaseCards() {
  Object.entries(caseMeta).forEach(([id, meta]) => {
    const slide = document.getElementById(id);
    const inner = slide?.querySelector(".slide-inner");
    if (!slide || !inner || inner.querySelector(".case-overview-card")) return;

    slide.classList.add("case-slide", "is-collapsed");
    slide.dataset.categories = meta.categories.join("|");

    const detail = document.createElement("div");
    detail.className = "case-detail-content";
    Array.from(inner.children).forEach((child) => detail.appendChild(child));

    const card = document.createElement("article");
    card.className = "case-overview-card";
    const archive = projectArchive[id];
    card.innerHTML = `
      <p class="case-label">Case Study</p>
      <h3>${meta.title}</h3>
      <p class="case-role"><b>我的角色</b><span>${meta.role}</span></p>
      <div class="case-tags">${meta.tags.map((tag) => `<button class="keyword-tag" type="button" data-tip="${tagTips[tag] || ""}">${tag}</button>`).join("")}</div>
      <p class="case-summary">${meta.summary}</p>
      <div class="case-expanded-brief">
        ${renderArchiveCard(archive)}
        ${renderCaseNarrative(archive)}
        ${renderProjectTimeline(archive, id)}
      </div>
      <button class="case-toggle" type="button" aria-expanded="false">查看详情</button>
    `;

    inner.appendChild(card);
    inner.appendChild(detail);

    card.querySelector(".case-toggle").addEventListener("click", () => {
      const expanded = slide.classList.toggle("is-expanded");
      slide.classList.toggle("is-collapsed", !expanded);
      const button = card.querySelector(".case-toggle");
      button.textContent = expanded ? "收起详情" : "查看详情";
      button.setAttribute("aria-expanded", String(expanded));
      if (mobileQuery.matches) {
        window.requestAnimationFrame(() => {
          slide.scrollTo({ top: 0, behavior: "smooth" });
        });
      } else if (!expanded) {
        slide.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    card.querySelectorAll(".timeline-node").forEach((node) => {
      node.addEventListener("click", () => {
        card.querySelectorAll(".timeline-node").forEach((item) => {
          const active = item === node;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-expanded", String(active));
        });
      });
    });
  });
}

// Image annotations stay anchored to image percentages while each image scales.
function setupImageAnnotations() {
  Object.entries(imageAnnotations).forEach(([slideId, annotations]) => {
    const slide = document.getElementById(slideId);
    if (!slide) return;

    annotations.forEach((annotation) => {
      const image = slide.querySelector(annotation.selector);
      if (!image || image.closest(".annotated-image")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "annotated-image";
      image.parentNode.insertBefore(wrapper, image);
      wrapper.appendChild(image);

      const hotspot = document.createElement("button");
      hotspot.type = "button";
      hotspot.className = "image-hotspot";
      hotspot.style.setProperty("--hotspot-x", `${annotation.x}%`);
      hotspot.style.setProperty("--hotspot-y", `${annotation.y}%`);
      hotspot.setAttribute("aria-label", `${annotation.title}：${annotation.description}`);
      hotspot.innerHTML = `<span></span><i>${annotation.title}</i>`;

      const note = document.createElement("div");
      note.className = "hotspot-note";
      note.innerHTML = `<b>${annotation.title}</b><p>${annotation.description}</p><button type="button" aria-label="关闭标注说明">×</button>`;
      wrapper.append(hotspot, note);

      const close = () => {
        hotspot.classList.remove("is-active");
        note.classList.remove("is-open");
      };
      hotspot.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = !note.classList.contains("is-open");
        document.querySelectorAll(".hotspot-note.is-open").forEach((openNote) => {
          openNote.classList.remove("is-open");
          openNote.previousElementSibling?.classList.remove("is-active");
        });
        hotspot.classList.toggle("is-active", isOpen);
        note.classList.toggle("is-open", isOpen);
      });
      note.querySelector("button").addEventListener("click", close);
    });
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest(".annotated-image")) return;
    document.querySelectorAll(".hotspot-note.is-open").forEach((note) => note.classList.remove("is-open"));
    document.querySelectorAll(".image-hotspot.is-active").forEach((hotspot) => hotspot.classList.remove("is-active"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll(".hotspot-note.is-open").forEach((note) => note.classList.remove("is-open"));
    document.querySelectorAll(".image-hotspot.is-active").forEach((hotspot) => hotspot.classList.remove("is-active"));
  });
}

// Directory drawer and case filters.
function setupDirectory() {
  const toggle = document.createElement("button");
  toggle.className = "toc-toggle";
  toggle.type = "button";
  toggle.textContent = "目录";
  toggle.setAttribute("aria-label", "打开章节目录");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "toc-panel");

  const backdrop = document.createElement("div");
  backdrop.className = "toc-backdrop";

  const panel = document.createElement("aside");
  panel.className = "toc-panel";
  panel.id = "toc-panel";
  panel.setAttribute("aria-label", "章节目录与案例筛选");
  panel.innerHTML = `
    <div class="toc-sheet-handle" aria-hidden="true"></div>
    <div class="toc-head">
      <div>
        <p class="toc-eyebrow">Navigation</p>
        <h2>目录</h2>
      </div>
      <button class="toc-close" type="button" aria-label="关闭目录">×</button>
    </div>
    <nav class="toc-list" aria-label="章节跳转">
      ${chapterLinks.map((item) => `<button class="toc-link" type="button" data-target="${item.target}" data-section="${item.section}">${item.label}</button>`).join("")}
    </nav>
    <div class="filter-block">
      <p class="toc-eyebrow">Filter</p>
      <div class="filter-row">
        ${filterOptions.map((filter) => `<button class="filter-chip" type="button" data-filter="${filter}">${filter}</button>`).join("")}
      </div>
    </div>
    <div class="toc-case-list" aria-label="案例快速跳转">
      ${Object.entries(caseMeta).map(([id, meta]) => `<button class="toc-case-link" type="button" data-target="${id}" data-categories="${meta.categories.join("|")}">${meta.title}</button>`).join("")}
    </div>
  `;

  document.body.append(toggle, backdrop, panel);

  const clampValue = (value, min, max) => Math.min(max, Math.max(min, value));
  const storageKey = "zyc-toc-toggle-position";
  const applyTogglePosition = (x, y) => {
    const rect = toggle.getBoundingClientRect();
    const maxX = Math.max(12, window.innerWidth - rect.width - 12);
    const maxY = Math.max(12, window.innerHeight - rect.height - 12);
    const nextX = clampValue(x, 12, maxX);
    const nextY = clampValue(y, 12, maxY);
    toggle.style.left = `${nextX}px`;
    toggle.style.top = `${nextY}px`;
    toggle.style.right = "auto";
    toggle.style.bottom = "auto";
    toggle.classList.add("has-custom-position");
    return { x: nextX, y: nextY };
  };

  try {
    const savedPosition = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (savedPosition && Number.isFinite(savedPosition.x) && Number.isFinite(savedPosition.y)) {
      applyTogglePosition(savedPosition.x, savedPosition.y);
    }
  } catch {
    localStorage.removeItem(storageKey);
  }

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "关闭章节目录" : "打开章节目录");
    panel.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("is-menu-open", open);
  };

  let dragState = null;
  let suppressClick = false;

  // The directory button doubles as a draggable playful control.
  toggle.addEventListener("pointerdown", (event) => {
    if (event.button && event.button !== 0) return;
    const rect = toggle.getBoundingClientRect();
    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };
    toggle.setPointerCapture?.(event.pointerId);
  });

  toggle.addEventListener("pointermove", (event) => {
    if (!dragState || dragState.pointerId !== event.pointerId) return;
    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    if (Math.abs(dx) + Math.abs(dy) > 6) dragState.moved = true;
    if (!dragState.moved) return;
    event.preventDefault();
    toggle.classList.add("is-dragging");
    const position = applyTogglePosition(dragState.originX + dx, dragState.originY + dy);
    try {
      localStorage.setItem(storageKey, JSON.stringify(position));
    } catch {
      /* Local storage can be unavailable in some embedded browsers. */
    }
  });

  const endDrag = (event) => {
    if (!dragState || dragState.pointerId !== event.pointerId) return;
    toggle.releasePointerCapture?.(event.pointerId);
    toggle.classList.remove("is-dragging");
    suppressClick = dragState.moved;
    dragState = null;
    if (suppressClick) window.setTimeout(() => { suppressClick = false; }, 0);
  };

  toggle.addEventListener("pointerup", endDrag);
  toggle.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", () => {
    const rect = toggle.getBoundingClientRect();
    if (toggle.classList.contains("has-custom-position")) applyTogglePosition(rect.left, rect.top);
  });

  toggle.addEventListener("click", (event) => {
    if (suppressClick) {
      event.preventDefault();
      return;
    }
    setOpen(!panel.classList.contains("is-open"));
  });
  panel.querySelector(".toc-close").addEventListener("click", () => setOpen(false));
  backdrop.addEventListener("click", () => setOpen(false));

  panel.querySelectorAll(".toc-link, .toc-case-link").forEach((button) => {
    button.addEventListener("click", () => {
      scrollToSlideById(button.dataset.target);
      setOpen(false);
    });
  });

  panel.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => setFilter(chip.dataset.filter, false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  updateFilterUI();
}

function setupCurrentSectionIndicator() {
  if (!document.querySelector("#current-section") && currentPageLabel) {
    const label = document.createElement("span");
    label.id = "current-section";
    label.className = "current-section-label";
    label.setAttribute("aria-live", "polite");
    label.textContent = chapterLinks[0].label;
    currentPageLabel.closest(".page-indicator")?.insertAdjacentElement("afterend", label);
  }

  const ratios = new Map();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      ratios.set(entry.target, entry.intersectionRatio);
    });
    const visible = activeSlides
      .map((slide) => [slide, ratios.get(slide) || 0])
      .filter(([, ratio]) => ratio > 0.25)
      .sort((a, b) => b[1] - a[1])[0];
    if (!visible) return;
    currentIntersectionSlide = visible[0];
    updateActiveState();
    replaceHashForSlide(visible[0]);
  }, {
    root: mobileQuery.matches ? deck : null,
    threshold: [0.25, 0.4, 0.55, 0.7, 0.85],
  });

  slides.forEach((slide) => observer.observe(slide));
}

// Lightbox: every existing work image can be inspected without changing the page.
function setupLightbox() {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="关闭图片">×</button>
    <button class="lightbox-nav lightbox-prev" type="button" aria-label="上一张">‹</button>
    <div class="lightbox-stage">
      <img class="lightbox-image" alt="" />
      <div class="lightbox-caption" aria-live="polite"></div>
    </div>
    <button class="lightbox-nav lightbox-next" type="button" aria-label="下一张">›</button>
  `;
  document.body.appendChild(lightbox);

  const imageEl = lightbox.querySelector(".lightbox-image");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector(".lightbox-prev");
  const nextBtn = lightbox.querySelector(".lightbox-next");
  const caption = lightbox.querySelector(".lightbox-caption");
  let group = [];
  let current = 0;
  let touchStartX = 0;

  const open = (images, index) => {
    group = images;
    current = index;
    render();
    lightbox.classList.add("is-open");
    document.body.classList.add("is-lightbox-open");
  };

  const close = () => {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-lightbox-open");
  };

  const render = () => {
    const img = group[current];
    if (!img) return;
    imageEl.src = img.currentSrc || img.src;
    imageEl.alt = img.alt || "作品图片";
    const slideTitle = img.closest(".slide")?.dataset.title || "作品案例";
    caption.innerHTML = `<b>${slideTitle}</b><span>${img.alt || "作品图片"}</span><em>${current + 1} / ${group.length}</em>`;
    prevBtn.disabled = group.length < 2;
    nextBtn.disabled = group.length < 2;
  };

  const move = (step) => {
    if (!group.length) return;
    current = (current + step + group.length) % group.length;
    render();
  };

  document.querySelectorAll(".slide img").forEach((img) => {
    img.classList.add("is-zoomable");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `放大查看：${img.alt || "作品图片"}`);
    img.addEventListener("click", () => {
      const scope = img.closest("[data-lightbox-group]") || img.closest(".slide") || document;
      const images = Array.from(scope.querySelectorAll("img.is-zoomable"));
      open(images, Math.max(0, images.indexOf(img)));
    });
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        img.click();
      }
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => move(-1));
  nextBtn.addEventListener("click", () => move(1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  lightbox.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0]?.clientX || 0;
  }, { passive: true });
  lightbox.addEventListener("touchend", (event) => {
    const endX = event.changedTouches[0]?.clientX || touchStartX;
    const delta = endX - touchStartX;
    if (Math.abs(delta) > 44 && group.length > 1) move(delta > 0 ? -1 : 1);
  }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
}

function setupMediaLoadingStates() {
  document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("load", () => {
      image.closest("figure")?.classList.add("is-media-loaded");
    }, { once: true });
    image.addEventListener("error", () => {
      const figure = image.closest("figure");
      figure?.classList.add("is-media-error");
      image.alt = image.alt || "图片暂时无法加载";
      toastApi?.("部分图片暂时无法加载");
    }, { once: true });
  });
}

// Video previews activate only after a real local source is added to data-video-src.
function setupVideoPreviews() {
  let activeVideo = null;
  document.querySelectorAll("[data-video-preview]").forEach((container) => {
    const source = container.dataset.videoSrc?.trim();
    if (!source) return;

    const poster = container.querySelector("img");
    if (!poster) return;
    const video = document.createElement("video");
    video.className = "case-video-preview";
    video.src = source;
    video.poster = poster.currentSrc || poster.src;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", "短视频预览，点击播放或暂停");

    const toggleVideo = () => {
      if (video.paused) {
        if (activeVideo && activeVideo !== video) activeVideo.pause();
        activeVideo = video;
        video.play().catch(() => toastApi?.("视频预览暂时无法播放"));
      } else {
        video.pause();
      }
    };
    video.addEventListener("click", toggleVideo);
    container.appendChild(video);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !mobileQuery.matches) {
          if (activeVideo && activeVideo !== video) activeVideo.pause();
          activeVideo = video;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.55 });
    observer.observe(container);
  });
}

function setupContactInfo() {
  const emailButton = document.querySelector('[data-copy="17721123908@163.com"]');
  const phoneButton = document.querySelector('[data-copy="17721123908"]');
  const wechatButton = document.querySelector('[data-copy="zyc499742810"]');
  const resumeLink = document.querySelector('.contact-button[download]');

  [
    [emailButton, contactInfo.email, "邮箱", "已复制邮箱"],
    [phoneButton, contactInfo.phone, "手机", "已复制手机号"],
    [wechatButton, contactInfo.wechat, "微信", "已复制微信号"],
  ].forEach(([button, value, label, toast]) => {
    if (!button || !value) return;
    button.dataset.copy = value;
    button.dataset.toast = toast;
    button.setAttribute("aria-label", `复制${label}：${value}`);
    button.innerHTML = `<span>${label}</span><b>${value}</b>`;
  });

  if (resumeLink && contactInfo.resumeUrl) {
    resumeLink.href = contactInfo.resumeUrl;
    resumeLink.setAttribute("aria-label", "下载简历 PDF");
  }
}

// Tooltips for capability keywords: hover on desktop, tap on mobile.
function setupTagTips() {
  const tooltip = document.createElement("div");
  tooltip.className = "tag-tooltip";
  document.body.appendChild(tooltip);

  const hide = () => {
    tooltip.classList.remove("is-visible");
    activeTooltipTarget = null;
  };

  const show = (target) => {
    const text = target.dataset.tip;
    if (!text) return;
    tooltip.textContent = text;
    tooltip.classList.add("is-visible");
    activeTooltipTarget = target;

    const rect = target.getBoundingClientRect();
    const maxLeft = window.innerWidth - tooltip.offsetWidth - 14;
    const left = Math.max(14, Math.min(rect.left, maxLeft));
    const top = Math.max(14, rect.bottom + 8);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  };

  document.addEventListener("pointerover", (event) => {
    const tag = event.target.closest(".keyword-tag");
    if (tag && !mobileQuery.matches) show(tag);
  });
  document.addEventListener("pointerout", (event) => {
    if (event.target.closest(".keyword-tag") && !mobileQuery.matches) hide();
  });
  document.addEventListener("click", (event) => {
    const tag = event.target.closest(".keyword-tag");
    if (tag && mobileQuery.matches) {
      event.stopPropagation();
      activeTooltipTarget === tag ? hide() : show(tag);
      return;
    }
    if (!event.target.closest(".tag-tooltip")) hide();
  });
}

// Clipboard helpers for the contact page.
function setupCopyActions() {
  const toast = document.createElement("div");
  toast.className = "toast";
  document.body.appendChild(toast);
  let toastTimer = null;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
  };
  toastApi = showToast;

  const fallbackCopy = (text) => {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    if (!copied) throw new Error("fallback copy failed");
  };

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy;
      const label = button.querySelector("span")?.textContent || "内容";
      const originalText = button.querySelector("span")?.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        button.classList.remove("is-copy-error");
        button.classList.add("is-copied");
        if (button.querySelector("span")) button.querySelector("span").textContent = "已复制";
        showToast(button.dataset.toast || "已复制");
      } catch {
        try {
          fallbackCopy(text);
          button.classList.remove("is-copy-error");
          button.classList.add("is-copied");
          if (button.querySelector("span")) button.querySelector("span").textContent = "已复制";
          showToast(button.dataset.toast || "已复制");
        } catch {
          button.classList.add("is-copy-error");
          showToast("复制失败，请长按复制");
        }
      }
      window.clearTimeout(button._copyTimer);
      button._copyTimer = window.setTimeout(() => {
        button.classList.remove("is-copied", "is-copy-error");
        if (button.querySelector("span")) button.querySelector("span").textContent = label || originalText;
      }, 1800);
    });
  });
}

// Progress bar, keyboard and wheel navigation share the filtered slide list.
function setupNavigationControls() {
  if (slideRange) {
    slideRange.addEventListener("input", (event) => {
      scrollToSlide(Number(event.target.value) - 1, "auto");
    });

    slideRange.addEventListener("change", (event) => {
      scrollToSlide(Number(event.target.value) - 1, "smooth");
    });
  }

  if (zoomControl) {
    zoomControl.addEventListener("click", () => {
      const currentSlide = getCurrentSlide();
      if (!document.fullscreenElement) {
        currentSlide.requestFullscreen?.();
        return;
      }
      document.exitFullscreen?.();
    });
  }

  deck.addEventListener("wheel", (event) => {
    if (mobileQuery.matches) return;
    event.preventDefault();
    if (wheelLock) return;

    const direction = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(direction) < 12) return;

    wheelLock = true;
    scrollToSlide(getCurrentIndex() + (direction > 0 ? 1 : -1));
    window.setTimeout(() => {
      wheelLock = false;
    }, 620);
  }, { passive: false });

  document.addEventListener("keydown", (event) => {
    if (event.target.matches("input, textarea, button, a")) return;
    const current = getCurrentIndex();
    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      scrollToSlide(current + 1);
    }
    if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      scrollToSlide(current - 1);
    }
    if (event.key === "Home") scrollToSlide(0);
    if (event.key === "End") scrollToSlide(activeSlides.length - 1);
  });
}

// Custom cursor keeps the existing playful accent but recognizes new controls.
function setupCustomCursor() {
  if (!customCursor || !window.matchMedia("(pointer: fine)").matches) return;
  document.body.classList.add("has-custom-cursor");

  document.addEventListener("pointermove", (event) => {
    customCursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
  });

  document.addEventListener("pointerover", (event) => {
    if (event.target.closest("a, button, input, .outline-card, .is-zoomable, .keyword-tag")) {
      document.body.classList.add("is-cursor-active");
    }
  });

  document.addEventListener("pointerout", (event) => {
    if (event.target.closest("a, button, input, .outline-card, .is-zoomable, .keyword-tag")) {
      document.body.classList.remove("is-cursor-active");
    }
  });

  document.addEventListener("pointerleave", () => customCursor.classList.add("is-hidden"));
  document.addEventListener("pointerenter", () => customCursor.classList.remove("is-hidden"));
}

setupCaseCards();
setupImageAnnotations();
setupDirectory();
setupCurrentSectionIndicator();
setupLightbox();
setupMediaLoadingStates();
setupVideoPreviews();
setupTagTips();
setupContactInfo();
setupCopyActions();
setupNavigationControls();
setupCustomCursor();
refreshActiveSlides();

deck.addEventListener("scroll", updateActiveState, { passive: true });
window.addEventListener("scroll", updateActiveState, { passive: true });
window.addEventListener("resize", updateActiveState);
window.addEventListener("hashchange", () => scrollToHash(false));
window.addEventListener("load", () => {
  scrollToHash(true);
  updateActiveState();
});
if (window.location.hash) {
  window.requestAnimationFrame(() => scrollToHash(true));
}
updateActiveState();
