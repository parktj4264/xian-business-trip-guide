const STORAGE_KEYS = {
  theme: "xian-guide-theme",
  checks: "xian-guide-checks-v1",
  favorites: "xian-guide-favorites-v1"
};

const checklistGroups = [
  {
    number: "A",
    title: "입국 · 예약",
    items: [
      ["passport", "여권 유효기간과 훼손 여부 확인"],
      ["entry-rule", "여행 목적·체류기간에 맞는 입국 조건 확인"],
      ["return-ticket", "귀국 또는 제3국행 항공권 저장"],
      ["hotel-booking", "숙소 예약내역과 연락처 저장"],
      ["cn-address", "숙소 영문·중문 주소 오프라인 저장"],
      ["arrival-card", "공식 전자 입국카드 작성·화면 캡처"],
      ["insurance", "여행자보험 보장 내용과 연락처 확인"],
      ["copies", "여권·예약정보 사본을 별도 보관"],
      ["weather", "출발 7일 전 날씨·여행경보 확인"],
      ["internal", "회사 출입·업무 준비는 내부 가이드로 확인"]
    ]
  },
  {
    number: "B",
    title: "앱 · 결제",
    items: [
      ["esim", "eSIM·로밍 설치와 개통 시점 확인"],
      ["wechat", "WeChat 설치·실명 인증·카드 등록"],
      ["alipay", "Alipay 설치·실명 인증·카드 등록"],
      ["payment-test", "결제 앱의 소액 결제 가능 여부 확인"],
      ["map", "Amap 설치·로그인·주요 장소 즐겨찾기"],
      ["translation", "Papago 중국어 오프라인 번역 확인"],
      ["delivery", "Meituan·Dianping 필요 시 가입"],
      ["card-primary", "해외 결제 가능한 주 카드 준비"],
      ["card-backup", "주 카드와 다른 예비 카드 준비"],
      ["cash", "비상용 RMB 소액 현금 분리 보관"]
    ]
  },
  {
    number: "C",
    title: "짐 · 건강",
    items: [
      ["phone-charger", "휴대전화·충전기·충전 케이블"],
      ["earphones", "이어폰"],
      ["adapter", "범용 멀티어댑터 또는 멀티탭"],
      ["powerbank", "규정에 맞는 보조배터리"],
      ["medicine", "상비약·처방약·필요 시 영문 처방전"],
      ["mask", "마스크"],
      ["tissue", "휴대용 티슈·물티슈"],
      ["umbrella", "우산 또는 양우산"],
      ["toiletries", "개인 세면도구"],
      ["slippers", "숙소용 슬리퍼"],
      ["sportswear", "운동복·운동화"],
      ["swimwear", "수영복·수영모(필요 시)"],
      ["deodorizer", "탈취제·세탁용품"],
      ["tea", "차 티백·개인 음료(선택)"],
      ["sun", "자외선 차단제·휴대용 선풍기"],
      ["layer", "강한 냉방 대비 얇은 겉옷"]
    ]
  }
];

const apps = [
  { mark: "微", name: "WeChat", purpose: "연락 · 미니프로그램 · WeChat Pay", prep: "실명 인증과 카드 등록", color: "#2aa566" },
  { mark: "支", name: "Alipay", purpose: "결제 · 교통 · 생활 서비스", prep: "실명 인증과 소액 테스트", color: "#1677ff" },
  { mark: "高", name: "Amap / 高德地图", purpose: "현지 지도 · 대중교통 · 길찾기", prep: "숙소 중문 주소 즐겨찾기", color: "#2c82df" },
  { mark: "P", name: "Papago", purpose: "한국어 ↔ 중국어 번역 보조", prep: "오프라인 번역 확인", color: "#21c36b" },
  { mark: "美", name: "Meituan / 美团", purpose: "음식 배달 · 생활 서비스", prep: "휴대전화 인증", color: "#f4b000" },
  { mark: "点", name: "Dianping / 大众点评", purpose: "식당 검색 · 후기 · 쿠폰", prep: "쿠폰 조건과 예약 확인", color: "#ff6b2c" },
  { mark: "淘", name: "Taobao / 淘宝", purpose: "온라인 쇼핑 · 숙소 배송", prep: "중문 주소와 수취인 확인", color: "#ff5a23" },
  { mark: "滴", name: "DiDi", purpose: "공식 차량 호출", prep: "해외 번호·결제수단 등록", color: "#ff7f32" }
];

const restaurants = [
  { id: 1, region: "취장", name: "清真·锦翔炝锅鱼", local: "Jinxiang Choke Fish", menu: "마라샹궈", rating: 4, note: "닭·새우 마라샹궈", recommended: false },
  { id: 2, region: "취장", name: "刘大咖火锅鸡(总店)", local: "", menu: "닭훠궈", rating: 4, note: "중라(매움)보다 웨이라 추천", recommended: false },
  { id: 3, region: "취장", name: "Muslim Jinxiang Choke Fish", local: "", menu: "새우요리 · 훠궈", rating: 4, note: "새우요리로 알려진 곳", recommended: false },
  { id: 4, region: "취장", name: "O’ eat Viaggio", local: "", menu: "양식", rating: 4, note: "분위기가 좋고 스테이크가 무난", recommended: false },
  { id: 5, region: "취장", name: "翠花上酸菜", local: "", menu: "꿔바로우 · 맛탕", rating: 5, note: "꿔바로우, 맛탕, 알배추당면 추천", recommended: true },
  { id: 6, region: "취장", name: "刘记火锅鸡(总店)", local: "", menu: "닭훠궈", rating: 5, note: "웨이라 추천, 맛있음", recommended: true },
  { id: 7, region: "취장", name: "낙타", local: "", menu: "꼬치", rating: 5, note: "가성비가 좋고 쯔마장 마라반 추천", recommended: true },
  { id: 8, region: "조이시티", name: "아저씨새우훠궈", local: "", menu: "새우깐궈 · 훠궈", rating: 5, note: "새우깐궈 후 훠궈 탕 추가", recommended: true },
  { id: 9, region: "조이시티", name: "悦得闲", local: "", menu: "딤섬", rating: 4, note: "빨간색 새우 딤섬 추천", recommended: false },
  { id: 10, region: "체인", name: "하이디라오", local: "海底捞", menu: "훠궈", rating: 4, note: "안정적으로 대중적인 맛", recommended: false },
  { id: 11, region: "체인", name: "녹차식당", local: "", menu: "중식", rating: 4, note: "항정살, 새우마늘당면, 가지볶음", recommended: false },
  { id: 12, region: "이치뤼엔", name: "현미식당", local: "", menu: "한식", rating: 4, note: "문어빨판볶음과 뼈전골", recommended: false },
  { id: 13, region: "완상청", name: "葛花溪火锅", local: "상호 재확인 권장", menu: "고급 훠궈", rating: 4, note: "고급스러운 뷰", recommended: false },
  { id: 14, region: "성벽", name: "Commune", local: "", menu: "바 · 맥주", rating: 4, note: "트러플 피자, 저녁 방문 추천", recommended: false },
  { id: 15, region: "성벽", name: "韩豚韩国烤肉", local: "", menu: "구이", rating: 4, note: "무한리필과 소주", recommended: false },
  { id: 16, region: "성벽", name: "LuYu", local: "", menu: "카오위", rating: 5, note: "3월 출장자 TOP 3", recommended: true },
  { id: 17, region: "성벽", name: "很久以前羊肉串", local: "", menu: "양꼬치", rating: 5, note: "청결한 편, 4월 출장자 TOP 3", recommended: true },
  { id: 18, region: "성벽", name: "Sharky", local: "", menu: "햄버거 · 양식", rating: 4, note: "트러플 햄버거와 저녁 라이브 공연", recommended: false },
  { id: 19, region: "성벽", name: "LENBACH", local: "", menu: "독일맥주", rating: 4, note: "남문 로터리 뷰가 좋음", recommended: false },
  { id: 20, region: "성벽", name: "Shensheng Meat Store", local: "", menu: "스테이크", rating: 3, note: "1.2kg 단위, 대기가 길고 술은 불가", recommended: false },
  { id: 21, region: "성벽", name: "老李家面", local: "", menu: "빵빵면 등", rating: 5, note: "빵빵면과 러자모우 추천", recommended: true },
  { id: 22, region: "메이꾸이윈", name: "란샹쯔", local: "", menu: "중식", rating: 4, note: "쌀밥 제공, 버섯·가지볶음", recommended: false },
  { id: 23, region: "리장", name: "윤설리", local: "", menu: "샤브샤브", rating: 4, note: "얼큰한 국물, 야채를 우릴수록 진함", recommended: false },
  { id: 24, region: "리장", name: "쯔미카페", local: "상호 재확인 권장", menu: "음료", rating: 3, note: "리장 고성 뷰 맛집", recommended: false },
  { id: 25, region: "뤼띠", name: "잔칫집", local: "", menu: "한식", rating: 3, note: "고기가 다소 질기다는 후기", recommended: false },
  { id: 26, region: "뤼띠", name: "한국관", local: "", menu: "한식", rating: 4, note: "등촌식 샤브샤브, 불족발·갈비찜", recommended: false },
  { id: 27, region: "뤼띠", name: "昶丰臭桂鱼", local: "", menu: "굴비찜", rating: 3, note: "굴비 두 마리와 면사리", recommended: false },
  { id: 28, region: "뤼띠", name: "따로왕", local: "", menu: "한식", rating: 5, note: "삼겹살과 곱창구이", recommended: true },
  { id: 29, region: "뤼띠", name: "老手手抓", local: "", menu: "소·양 수육", rating: 5, note: "냄새가 적고 부드러움", recommended: true },
  { id: 30, region: "뤼띠", name: "황소고집", local: "", menu: "BBQ", rating: 0, note: "무난하다는 후기", recommended: false },
  { id: 31, region: "따도웨이", name: "탄위", local: "", menu: "카오위", rating: 3, note: "가지튀김과 가라아게", recommended: false },
  { id: 32, region: "까오신", name: "同福龙虾", local: "", menu: "빙룽샤", rating: 5, note: "3월 출장자 TOP 3", recommended: true },
  { id: 33, region: "까오신", name: "BlueFrog", local: "", menu: "수제버거", rating: 4, note: "월요일 1+1, 굽기 조절 가능", recommended: false },
  { id: 34, region: "까오신", name: "Up & Down 9", local: "", menu: "중식", rating: 2, note: "평범하다는 후기", recommended: false },
  { id: 35, region: "까오신", name: "맥도날드", local: "McDonald’s", menu: "햄버거", rating: 3, note: "빅맥은 무난", recommended: false },
  { id: 36, region: "까오신", name: "Xiao Diao Pear Soup", local: "小吊梨汤", menu: "베이징덕", rating: 3, note: "조금 느끼할 수 있음", recommended: false },
  { id: 37, region: "까오신", name: "부오모", local: "", menu: "양식", rating: 3, note: "스테이크가 질기다는 후기", recommended: false },
  { id: 38, region: "까오신", name: "Wuli Pass", local: "", menu: "훠궈", rating: 3, note: "토마토 훠궈가 맛있음", recommended: false },
  { id: 39, region: "까오신", name: "샤오룽칸", local: "小龙坎", menu: "훠궈", rating: 4, note: "로컬 느낌의 훠궈", recommended: false },
  { id: 40, region: "까오신", name: "지푸라기", local: "", menu: "중식", rating: 5, note: "생선·후추새우 등 한국인 입맛에 잘 맞음", recommended: true },
  { id: 41, region: "까오신", name: "부산거거", local: "", menu: "한식", rating: 3, note: "제육덮밥 배달 추천", recommended: false },
  { id: 42, region: "까오신", name: "덩시엔", local: "", menu: "훠궈", rating: 5, note: "스키야키 훠궈 추천", recommended: true },
  { id: 43, region: "까오신", name: "이상새우", local: "", menu: "새우샹궈", rating: 4, note: "배달은 덜 매운맛 추천", recommended: false },
  { id: 44, region: "까오신", name: "삽자루", local: "", menu: "마라샹궈", rating: 5, note: "삽자루에 담아 주는 퍼포먼스", recommended: true },
  { id: 45, region: "까오신", name: "양저예", local: "상호 재확인 권장", menu: "꼬치", rating: 5, note: "소고기·닭오돌뼈·가지 추천", recommended: true },
  { id: 46, region: "까오신", name: "팔기초원", local: "", menu: "양꼬치", rating: 5, note: "한국화된 무난한 맛", recommended: true },
  { id: 47, region: "까오신", name: "Tomato Garden", local: "", menu: "토마토 훠궈", rating: 5, note: "3월 출장자 TOP 3", recommended: true },
  { id: 48, region: "까오신", name: "존재 만두집", local: "", menu: "만두 · 밥", rating: 0, note: "혼밥하기 좋음", recommended: false },
  { id: 49, region: "까오신", name: "이도옥", local: "", menu: "양다리구이", rating: 4, note: "양다리는 예약 필수", recommended: false },
  { id: 50, region: "까오신", name: "Shrimp Factory", local: "", menu: "새우 · 마파두부", rating: 4, note: "강추 맛집", recommended: true }
];

const escapeHTML = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const safeStorage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
};

const readJSON = (key, fallback) => {
  try {
    const value = safeStorage.get(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const toast = document.getElementById("toast");
let toastTimer;
const showToast = (message) => {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
};

// Theme
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const preferredTheme = safeStorage.get(STORAGE_KEYS.theme)
  || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const applyTheme = (theme) => {
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#0e1916" : "#10211d");
};

applyTheme(preferredTheme);
themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  safeStorage.set(STORAGE_KEYS.theme, next);
  applyTheme(next);
});

// Header and mobile navigation
const siteHeader = document.getElementById("siteHeader");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const mainContent = document.getElementById("main");
const siteFooter = document.querySelector(".site-footer");
let menuRestoreFocus = null;

const syncHeader = () => siteHeader.classList.toggle("scrolled", window.scrollY > 24);
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

const setPageInert = (isInert) => {
  mainContent.inert = isInert;
  siteFooter.inert = isInert;
};

const openMenu = () => {
  menuRestoreFocus = document.activeElement;
  navLinks.classList.add("open");
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "메뉴 닫기");
  document.body.classList.add("menu-open");
  setPageInert(true);
  window.setTimeout(() => navLinks.querySelector("a")?.focus(), 190);
};

const closeMenu = (restoreFocus = true) => {
  const wasOpen = navLinks.classList.contains("open");
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "메뉴 열기");
  document.body.classList.remove("menu-open");
  setPageInert(false);
  if (wasOpen && restoreFocus) {
    const target = menuRestoreFocus instanceof HTMLElement ? menuRestoreFocus : menuToggle;
    target.focus();
  }
  menuRestoreFocus = null;
};

menuToggle.addEventListener("click", () => {
  if (navLinks.classList.contains("open")) closeMenu();
  else openMenu();
});

navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));
document.addEventListener("keydown", (event) => {
  if (!navLinks.classList.contains("open")) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeMenu();
    return;
  }
  if (event.key !== "Tab") return;

  const focusable = [...siteHeader.querySelectorAll('a[href], button:not([disabled])')]
    .filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 820 && navLinks.classList.contains("open")) closeMenu(false);
});

// Active navigation and reveal effects
const sections = [...document.querySelectorAll("main section[id]")];
const navAnchors = [...navLinks.querySelectorAll("a")];
const activeObserver = new IntersectionObserver((entries) => {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  navAnchors.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`));
}, { rootMargin: "-30% 0px -58%", threshold: [0.05, 0.2, 0.5] });
sections.forEach((section) => activeObserver.observe(section));

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduceMotion) {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px" });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}

// Checklist
const checklistRoot = document.getElementById("preflightChecklist");
const progressRing = document.getElementById("progressRing");
const progressValue = document.getElementById("progressValue");
const savedChecks = readJSON(STORAGE_KEYS.checks, {});
let checkedItems = savedChecks && typeof savedChecks === "object" && !Array.isArray(savedChecks) ? savedChecks : {};

const renderChecklist = () => {
  checklistRoot.innerHTML = checklistGroups.map((group) => `
    <section class="checklist-group" aria-labelledby="check-${escapeHTML(group.number)}">
      <h4 id="check-${escapeHTML(group.number)}"><span>${escapeHTML(group.number)}</span>${escapeHTML(group.title)}</h4>
      ${group.items.map(([id, label]) => `
        <label class="check-item">
          <input type="checkbox" value="${escapeHTML(id)}" ${checkedItems[id] ? "checked" : ""}>
          <span class="check-box" aria-hidden="true"></span>
          <span>${escapeHTML(label)}</span>
        </label>
      `).join("")}
    </section>
  `).join("");
  updateProgress();
};

const updateProgress = () => {
  const allItems = checklistGroups.flatMap((group) => group.items);
  const complete = allItems.filter(([id]) => checkedItems[id]).length;
  const percent = Math.round((complete / allItems.length) * 100);
  progressValue.textContent = `${percent}%`;
  progressRing.style.setProperty("--progress", `${percent * 3.6}deg`);
  progressRing.setAttribute("aria-label", `체크리스트 진행률 ${percent}%`);
};

checklistRoot.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  checkedItems[event.target.value] = event.target.checked;
  safeStorage.set(STORAGE_KEYS.checks, JSON.stringify(checkedItems));
  updateProgress();
});

document.getElementById("resetChecklist").addEventListener("click", () => {
  if (!window.confirm("체크리스트를 모두 초기화할까요?")) return;
  checkedItems = {};
  safeStorage.remove(STORAGE_KEYS.checks);
  renderChecklist();
  showToast("체크리스트를 초기화했습니다.");
});

document.getElementById("printGuide").addEventListener("click", () => window.print());
renderChecklist();

// App cards
document.getElementById("appGrid").innerHTML = apps.map((app) => `
  <article class="app-card">
    <span class="app-logo" style="--app-color:${escapeHTML(app.color)}" aria-hidden="true">${escapeHTML(app.mark)}</span>
    <div><strong>${escapeHTML(app.name)}</strong><p>${escapeHTML(app.purpose)}</p><small>${escapeHTML(app.prep)}</small></div>
  </article>
`).join("");

// Copyable phrases
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy || "";
    try {
      await navigator.clipboard.writeText(value);
      showToast(`“${value}”를 복사했습니다.`);
    } catch {
      showToast("복사하지 못했습니다. 문구를 길게 눌러 복사하세요.");
    }
  });
});

// Restaurant explorer
const restaurantGrid = document.getElementById("restaurantGrid");
const restaurantSearch = document.getElementById("restaurantSearch");
const regionFilter = document.getElementById("regionFilter");
const ratingFilter = document.getElementById("ratingFilter");
const sortRestaurants = document.getElementById("sortRestaurants");
const favoriteFilter = document.getElementById("favoriteFilter");
const restaurantCount = document.getElementById("restaurantCount");
const restaurantEmpty = document.getElementById("restaurantEmpty");
const loadMoreRestaurants = document.getElementById("loadMoreRestaurants");
const collator = new Intl.Collator("ko");
const savedFavorites = readJSON(STORAGE_KEYS.favorites, []);
let favorites = new Set(Array.isArray(savedFavorites) ? savedFavorites : []);
let visibleRestaurants = 12;

[...new Set(restaurants.map((restaurant) => restaurant.region))].forEach((region) => {
  const option = document.createElement("option");
  option.value = region;
  option.textContent = region;
  regionFilter.append(option);
});

const restaurantStars = (rating) => rating
  ? `<span class="stars" aria-label="5점 만점에 ${rating}점">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>`
  : `<span class="stars" aria-label="평점 없음">미평가</span>`;

const getFilteredRestaurants = () => {
  const query = restaurantSearch.value.trim().toLocaleLowerCase("ko");
  const region = regionFilter.value;
  const minRating = Number(ratingFilter.value);
  const favoritesOnly = favoriteFilter.getAttribute("aria-pressed") === "true";
  const filtered = restaurants.filter((restaurant) => {
    const haystack = `${restaurant.name} ${restaurant.local} ${restaurant.menu} ${restaurant.note} ${restaurant.region}`.toLocaleLowerCase("ko");
    return (!query || haystack.includes(query))
      && (region === "all" || restaurant.region === region)
      && restaurant.rating >= minRating
      && (!favoritesOnly || favorites.has(restaurant.id));
  });

  const sortMode = sortRestaurants.value;
  return filtered.sort((a, b) => {
    if (sortMode === "name") return collator.compare(a.name, b.name);
    if (sortMode === "rating") return b.rating - a.rating || Number(b.recommended) - Number(a.recommended) || collator.compare(a.name, b.name);
    return Number(b.recommended) - Number(a.recommended) || b.rating - a.rating || a.id - b.id;
  });
};

const renderRestaurants = () => {
  const filtered = getFilteredRestaurants();
  const visible = filtered.slice(0, visibleRestaurants);
  restaurantCount.textContent = String(filtered.length);
  restaurantGrid.innerHTML = visible.map((restaurant) => `
    <article class="restaurant-card">
      <div class="restaurant-topline">
        <span class="region-chip">${escapeHTML(restaurant.region)}</span>
        <button class="favorite-button" type="button" data-favorite="${restaurant.id}" aria-pressed="${favorites.has(restaurant.id)}" aria-label="${escapeHTML(restaurant.name)} ${favorites.has(restaurant.id) ? "찜 해제" : "찜하기"}">${favorites.has(restaurant.id) ? "♥" : "♡"}</button>
      </div>
      <div>
        <h3>${escapeHTML(restaurant.name)}</h3>
        <p class="chinese-name">${escapeHTML(restaurant.local)}</p>
        <p class="menu">${escapeHTML(restaurant.menu)}</p>
        <div>${restaurantStars(restaurant.rating)}${restaurant.recommended ? '<span class="top-badge">PICK</span>' : ""}</div>
      </div>
      <p class="review">${escapeHTML(restaurant.note)}</p>
    </article>
  `).join("");

  restaurantEmpty.hidden = filtered.length > 0;
  loadMoreRestaurants.hidden = filtered.length <= visibleRestaurants;
};

const resetRestaurantPagination = () => {
  visibleRestaurants = 12;
  renderRestaurants();
};

[regionFilter, ratingFilter, sortRestaurants].forEach((control) => control.addEventListener("change", resetRestaurantPagination));
restaurantSearch.addEventListener("input", resetRestaurantPagination);
favoriteFilter.addEventListener("click", () => {
  const next = favoriteFilter.getAttribute("aria-pressed") !== "true";
  favoriteFilter.setAttribute("aria-pressed", String(next));
  favoriteFilter.querySelector("span").textContent = next ? "♥" : "♡";
  resetRestaurantPagination();
});

restaurantGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!(button instanceof HTMLButtonElement)) return;
  const id = Number(button.dataset.favorite);
  if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
  safeStorage.set(STORAGE_KEYS.favorites, JSON.stringify([...favorites]));
  renderRestaurants();
});

loadMoreRestaurants.addEventListener("click", () => {
  visibleRestaurants += 12;
  renderRestaurants();
});
renderRestaurants();

// Clear locally saved state
document.getElementById("clearAllData").addEventListener("click", () => {
  if (!window.confirm("이 사이트에 저장된 체크리스트, 찜, 테마 설정을 모두 삭제할까요?")) return;
  Object.values(STORAGE_KEYS).forEach((key) => safeStorage.remove(key));
  checkedItems = {};
  favorites = new Set();
  applyTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  renderChecklist();
  renderRestaurants();
  showToast("저장된 데이터를 모두 삭제했습니다.");
});
