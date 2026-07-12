const INTERNAL_DATA_URL = new URL("./assets/internal-guide.v1.enc.json", import.meta.url);
const ORIGINAL_NOTES_URL = new URL("./assets/xian-original-notes.txt", import.meta.url);
const INTERNAL_AAD = "xian-guide/internal/v1";
const EXPECTED_ITERATIONS = 600000;
const MAX_CIPHERTEXT_BYTES = 1024 * 1024;
const PUBLIC_GUIDE_KEY = "YQfMXndGr3nYynd9zIL0u3nU1ppLcx61";
const CHECK_STORAGE_KEY = "xian-internal-checks-v1";
const RESTAURANT_STORAGE_KEY = "xian-internal-restaurant-favorites-v1";

const internalGuide = document.getElementById("internalGuide");
const guideMeta = document.getElementById("guideMeta");
const jumpNavRoot = document.getElementById("internalJumpNav");
const sectionsRoot = document.getElementById("internalSections");
const internalSearch = document.getElementById("internalSearch");
const internalToast = document.getElementById("internalToast");

let guideData = null;
let plaintextBytes = null;
let toastTimer = null;
const searchIndex = new Map();
let restaurantState = null;
let printRestaurantCount = null;

const escapeHTML = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const linkifyOriginal = (value = "") => {
  const text = String(value);
  const matches = [...text.matchAll(/https?:\/\/[^\s]+/g)];
  if (!matches.length) return escapeHTML(text);
  let cursor = 0;
  let output = "";
  matches.forEach((match) => {
    output += escapeHTML(text.slice(cursor, match.index));
    const href = safeHref(match[0]);
    output += href
      ? `<a href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(match[0])}</a>`
      : escapeHTML(match[0]);
    cursor = match.index + match[0].length;
  });
  return output + escapeHTML(text.slice(cursor));
};

const splitOriginalNotes = (notes) => {
  const routeMarker = "공항에서 내려서 회사가는 셔틀 타러가는길";
  const todoMarker = "# SCS 출장 TO DO LIST #";
  const packingMarker = "# 출장 준비물 #";
  const workMarker = "# 시안에서 업무하기";
  const chatMarker = "[김민지 삼성] [오후 2:03]";
  const routeAt = notes.indexOf(routeMarker);
  const todoAt = notes.indexOf(todoMarker);
  const packingAt = notes.indexOf(packingMarker);
  const workAt = notes.indexOf(workMarker);
  const chatAt = notes.indexOf(chatMarker);
  if ([routeAt, todoAt, packingAt, workAt, chatAt].some((index) => index < 0)) throw new Error("invalid-source-notes");

  return [
    { id: "arrival", number: "01", title: "도착·호텔·출퇴근 안내", text: notes.slice(0, routeAt).trim() },
    { id: "airport-route", number: "02", title: routeMarker, text: notes.slice(routeAt + routeMarker.length, todoAt).trim() },
    { id: "todo", number: "03", title: "SCS 출장 TO DO LIST", text: notes.slice(todoAt + todoMarker.length, packingAt).trim() },
    { id: "packing", number: "04", title: "출장 준비물", text: notes.slice(packingAt + packingMarker.length, workAt).trim() },
    { id: "work", number: "05", title: "시안에서 업무하기", text: notes.slice(workAt + workMarker.length, chatAt).trim() },
    { id: "chat-notes", number: "06", title: "원문 대화 메모", text: notes.slice(chatAt).trim() }
  ];
};

const renderOriginalLines = (text) => text.replaceAll("\r\n", "\n").split("\n").map((line) => {
  if (!line.trim()) return '<div class="source-spacer" aria-hidden="true"></div>';
  if (line.includes("================================") || /^\s{12,}\S/.test(line)) return `<pre class="source-diagram">${escapeHTML(line)}</pre>`;

  const classes = ["source-line"];
  if (/^\d+\.\s/.test(line)) classes.push("source-numbered");
  else if (/^\s*\d+\)\s/.test(line)) classes.push("source-subnumbered");
  else if (/^\s*[-*]\s/.test(line)) classes.push("source-bullet");
  else if (/^\[[^\]]+\]\s\[[^\]]+\]/.test(line)) classes.push("source-chat-line");

  if (/^(Smdm 깔지마셈|호텔 셔틀 6;40|아침 호텔 텍아|Jlvpm은|기내용 간식 핏요없음|ㄹㅇ 타오바오)/i.test(line.trim())) classes.push("source-followup");
  if (/^(telnet\s|\s*:)/i.test(line)) classes.push("source-code-line");
  return `<p class="${classes.join(" ")}">${linkifyOriginal(line)}</p>`;
}).join("");

const safeStorage = {
  get(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
  }
};

const readChecks = () => {
  try {
    const parsed = JSON.parse(safeStorage.get(CHECK_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const base64ToBytes = (value) => {
  if (typeof value !== "string" || !/^[A-Za-z0-9+/]*={0,2}$/.test(value)) throw new Error("invalid-envelope");
  const decoded = window.atob(value);
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
};

const safeHref = (value) => {
  try {
    const parsed = new URL(value, window.location.href);
    return ["https:", "mailto:", "tel:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
};

const safeDataImage = (value) => {
  if (typeof value !== "string" || value.length > 900000) return null;
  return /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value) ? value : null;
};

const validateEnvelope = (envelope) => {
  if (!envelope || envelope.v !== 1) throw new Error("invalid-envelope");
  if (envelope.kdf?.name !== "PBKDF2" || envelope.kdf?.hash !== "SHA-256" || envelope.kdf?.iterations !== EXPECTED_ITERATIONS) throw new Error("invalid-envelope");
  if (envelope.cipher?.name !== "AES-GCM" || envelope.cipher?.tagLength !== 128) throw new Error("invalid-envelope");
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  if (salt.byteLength !== 16 || iv.byteLength !== 12 || ciphertext.byteLength < 17 || ciphertext.byteLength > MAX_CIPHERTEXT_BYTES) throw new Error("invalid-envelope");
  return { salt, iv, ciphertext };
};

const validatePayload = (payload) => {
  if (!payload || payload.v !== 1 || typeof payload.title !== "string" || !Array.isArray(payload.quickFacts) || !Array.isArray(payload.sections)) throw new Error("invalid-payload");
  if (payload.sections.length < 1 || payload.sections.length > 30) throw new Error("invalid-payload");
  return payload;
};

const decryptPayload = async (passphrase) => {
  if (!window.crypto?.subtle) throw new Error("unsupported-browser");
  const response = await fetch(INTERNAL_DATA_URL, { cache: "no-store", credentials: "same-origin" });
  if (!response.ok) throw new Error("fetch-failed");
  const envelope = await response.json();
  const { salt, iv, ciphertext } = validateEnvelope(envelope);
  const encoder = new TextEncoder();
  const passwordBytes = encoder.encode(passphrase.normalize("NFKC"));
  const aadBytes = encoder.encode(INTERNAL_AAD);

  try {
    const material = await window.crypto.subtle.importKey("raw", passwordBytes, "PBKDF2", false, ["deriveKey"]);
    const key = await window.crypto.subtle.deriveKey(
      { name: "PBKDF2", hash: "SHA-256", salt, iterations: EXPECTED_ITERATIONS },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv, additionalData: aadBytes, tagLength: 128 },
      key,
      ciphertext
    );
    plaintextBytes = new Uint8Array(decrypted);
    const payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(plaintextBytes));
    return validatePayload(payload);
  } finally {
    passwordBytes.fill(0);
    aadBytes.fill(0);
    salt.fill(0);
    iv.fill(0);
    ciphertext.fill(0);
  }
};

const showToast = (message) => {
  window.clearTimeout(toastTimer);
  internalToast.textContent = message;
  internalToast.classList.add("show");
  toastTimer = window.setTimeout(() => internalToast.classList.remove("show"), 2200);
};

const copyText = async (value) => {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
};

const renderListItem = (item) => {
  if (typeof item === "string") return escapeHTML(item);
  const title = item?.title ? `<strong>${escapeHTML(item.title)}</strong>` : "";
  const text = item?.text ? `${title ? " — " : ""}${escapeHTML(item.text)}` : "";
  return `${title}${text}`;
};

const renderBlock = (block) => {
  const wideClass = block.wide ? " wide" : "";
  const title = block.title ? `<h4>${escapeHTML(block.title)}</h4>` : "";

  if (block.type === "callout") {
    const tone = ["warning", "info", "amber"].includes(block.tone) ? block.tone : "info";
    return `<div class="internal-callout ${tone}${wideClass}"><span aria-hidden="true">${tone === "warning" ? "!" : "i"}</span><div><strong>${escapeHTML(block.title)}</strong><p>${escapeHTML(block.text)}</p></div></div>`;
  }

  if (block.type === "steps" || block.type === "route") {
    const steps = (block.items || []).map((item, index) => `
      <div class="route-step">
        <span class="route-marker">${escapeHTML(item.marker || String(index + 1))}</span>
        <div><strong>${escapeHTML(item.title)}</strong><p>${escapeHTML(item.text || "")}</p></div>
      </div>
    `).join("");
    return `<section class="internal-block${wideClass}">${title}<div class="route-list">${steps}</div></section>`;
  }

  if (block.type === "list") {
    const items = (block.items || []).map((item) => `<li>${renderListItem(item)}</li>`).join("");
    return `<section class="internal-block${wideClass}">${title}<ul class="internal-list">${items}</ul></section>`;
  }

  if (block.type === "checklist") {
    const checks = readChecks();
    const items = (block.items || []).map((item) => `
      <label class="internal-check-item">
        <input type="checkbox" value="${escapeHTML(item.id)}" ${checks[item.id] ? "checked" : ""}>
        <span class="internal-check-box" aria-hidden="true"></span>
        <span class="internal-check-copy"><strong>${escapeHTML(item.label)}</strong>${item.note ? `<small>${escapeHTML(item.note)}</small>` : ""}</span>
      </label>
    `).join("");
    return `<section class="internal-block${wideClass}">${title}<div class="internal-checklist">${items}</div></section>`;
  }

  if (block.type === "kv") {
    const rows = (block.rows || []).map((row) => {
      const href = row.href ? safeHref(row.href) : null;
      const value = href
        ? `<a href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(row.value)}</a>`
        : escapeHTML(row.value);
      const note = row.note ? `<br><small>${escapeHTML(row.note)}</small>` : "";
      const copyButton = row.copy ? `<button class="copy-value" type="button" data-copy="${escapeHTML(row.copy)}">복사</button>` : "";
      return `<div class="internal-kv-row"><dt>${escapeHTML(row.label)}</dt><dd>${value}${note}</dd>${copyButton}</div>`;
    }).join("");
    return `<section class="internal-block${wideClass}">${title}<dl class="internal-kv">${rows}</dl></section>`;
  }

  if (block.type === "restaurants") {
    const image = safeDataImage(block.sourceImage);
    return `
      <section class="internal-block internal-restaurant-explorer wide" id="internalRestaurantExplorer">
        <div class="internal-restaurant-heading">
          <div><p class="internal-block-eyebrow">원본 표</p><h4>맛집 목록 50곳</h4><p>제공받은 맛집 표의 지역, 식당명, 주요 메뉴, 별점, 특징 및 후기입니다.</p></div>
          <span>전체 50곳</span>
        </div>
        ${image ? `
          <figure class="internal-source-table" id="internalSourceTable">
            <button class="source-image-button" id="sourceImageToggle" type="button" aria-expanded="false" aria-label="맛집 50곳 원본표 크게 보기">
              <img src="${image}" alt="지역, 식당명, 주요 메뉴, 별점, 특징 및 후기가 담긴 50개 식당 원본 표" width="631" height="919">
              <span>원본표 크게 보기</span>
            </button>
            <figcaption>제공받은 이미지 원본 · 아래 카드와 같은 50개 행</figcaption>
          </figure>` : ""}
        <div class="internal-restaurant-controls" role="search" aria-label="맛집 검색 및 필터">
          <label class="internal-restaurant-search"><span class="sr-only">식당, 메뉴, 후기 검색</span><input id="internalRestaurantSearch" type="search" placeholder="식당 · 메뉴 · 후기 검색" autocomplete="off"></label>
          <label><span>지역</span><select id="internalRegionFilter"><option value="all">전체 지역</option></select></label>
          <label><span>평점</span><select id="internalRatingFilter"><option value="0">모든 평점</option><option value="5">5점만</option><option value="4">4점 이상</option><option value="3">3점 이상</option></select></label>
          <label><span>정렬</span><select id="internalRestaurantSort"><option value="source">원본표 순서</option><option value="recommended">추천순</option><option value="rating">별점순</option><option value="name">이름순</option></select></label>
          <button class="internal-favorite-filter" id="internalFavoriteFilter" type="button" aria-pressed="false">♡ 찜만</button>
        </div>
        <div class="internal-restaurant-summary" id="internalRestaurantSummary" role="status" aria-live="polite"></div>
        <div class="internal-restaurant-grid" id="internalRestaurantGrid"></div>
        <div class="internal-restaurant-empty" id="internalRestaurantEmpty" hidden><strong>조건에 맞는 식당이 없습니다.</strong><span>검색어나 필터를 넓혀보세요.</span></div>
        <button class="internal-load-more" id="internalRestaurantLoadMore" type="button">12곳 더 보기</button>
      </section>`;
  }

  return "";
};

const readRestaurantFavorites = () => {
  try {
    const parsed = JSON.parse(safeStorage.get(RESTAURANT_STORAGE_KEY) || "[]");
    return new Set(Array.isArray(parsed) ? parsed.filter(Number.isInteger) : []);
  } catch {
    return new Set();
  }
};

const restaurantStars = (rating) => rating
  ? `<span class="internal-stars" aria-label="5점 만점에 ${rating}점">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>`
  : '<span class="internal-stars no-rating" aria-label="별점 미평가">미평가</span>';

const getFilteredRestaurants = () => {
  if (!restaurantState) return [];
  const query = restaurantState.search.value.trim().toLocaleLowerCase("ko");
  const region = restaurantState.region.value;
  const minRating = Number(restaurantState.rating.value);
  const favoritesOnly = restaurantState.favoriteFilter.getAttribute("aria-pressed") === "true";

  const result = restaurantState.items.filter((restaurant) => {
    const haystack = `${restaurant.region} ${restaurant.name} ${restaurant.menu} ${restaurant.note}`.toLocaleLowerCase("ko");
    return (!query || haystack.includes(query))
      && (region === "all" || restaurant.region === region)
      && Number(restaurant.rating || 0) >= minRating
      && (!favoritesOnly || restaurantState.favorites.has(restaurant.id));
  });

  const mode = restaurantState.sort.value;
  const collator = new Intl.Collator("ko");
  return result.sort((a, b) => {
    if (mode === "name") return collator.compare(a.name, b.name);
    if (mode === "rating") return Number(b.rating || 0) - Number(a.rating || 0) || a.id - b.id;
    if (mode === "recommended") return Number(b.recommended) - Number(a.recommended) || Number(b.rating || 0) - Number(a.rating || 0) || a.id - b.id;
    return a.id - b.id;
  });
};

const renderInternalRestaurants = (restoreFocusId = null) => {
  if (!restaurantState) return;
  const filtered = getFilteredRestaurants();
  const visible = filtered.slice(0, restaurantState.visible);
  restaurantState.summary.innerHTML = `<strong>${filtered.length}</strong>곳 표시 <span>· 전체 ${restaurantState.items.length}곳</span>`;
  restaurantState.grid.innerHTML = visible.map((restaurant) => `
    <article class="internal-restaurant-card">
      <div class="internal-restaurant-topline">
        <span class="internal-region-chip">${escapeHTML(restaurant.region)}</span>
        <button class="internal-favorite-button" type="button" data-restaurant-favorite="${restaurant.id}" aria-pressed="${restaurantState.favorites.has(restaurant.id)}" aria-label="${escapeHTML(restaurant.name)} ${restaurantState.favorites.has(restaurant.id) ? "찜 해제" : "찜하기"}">${restaurantState.favorites.has(restaurant.id) ? "♥" : "♡"}</button>
      </div>
      <p class="internal-row-number">원본 ${String(restaurant.id).padStart(2, "0")}</p>
      <h5>${escapeHTML(restaurant.name)}</h5>
      <p class="internal-restaurant-menu">${escapeHTML(restaurant.menu)}</p>
      <div>${restaurantStars(Number(restaurant.rating || 0))}${restaurant.recommended ? '<span class="internal-pick">추천</span>' : ""}</div>
      <p class="internal-restaurant-note">${escapeHTML(restaurant.note)}</p>
    </article>
  `).join("");
  restaurantState.empty.hidden = filtered.length > 0;
  restaurantState.loadMore.hidden = filtered.length <= restaurantState.visible;

  if (restoreFocusId) {
    restaurantState.grid.querySelector(`[data-restaurant-favorite="${restoreFocusId}"]`)?.focus();
  }
};

const setupRestaurantExplorer = (items) => {
  const root = document.getElementById("internalRestaurantExplorer");
  if (!root || !Array.isArray(items)) return;

  const normalized = items.slice(0, 100).map((item, index) => ({
    id: Number.isInteger(item.id) ? item.id : index + 1,
    region: String(item.region || ""),
    name: String(item.name || ""),
    menu: String(item.menu || ""),
    rating: Number.isFinite(Number(item.rating)) ? Math.max(0, Math.min(5, Number(item.rating))) : 0,
    note: String(item.note || ""),
    recommended: Boolean(item.recommended)
  }));

  restaurantState = {
    items: normalized,
    favorites: readRestaurantFavorites(),
    visible: 12,
    search: document.getElementById("internalRestaurantSearch"),
    region: document.getElementById("internalRegionFilter"),
    rating: document.getElementById("internalRatingFilter"),
    sort: document.getElementById("internalRestaurantSort"),
    favoriteFilter: document.getElementById("internalFavoriteFilter"),
    summary: document.getElementById("internalRestaurantSummary"),
    grid: document.getElementById("internalRestaurantGrid"),
    empty: document.getElementById("internalRestaurantEmpty"),
    loadMore: document.getElementById("internalRestaurantLoadMore")
  };

  [...new Set(normalized.map((item) => item.region))].forEach((region) => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    restaurantState.region.append(option);
  });

  const resetView = () => {
    restaurantState.visible = 12;
    renderInternalRestaurants();
  };
  restaurantState.search.addEventListener("input", resetView);
  [restaurantState.region, restaurantState.rating, restaurantState.sort].forEach((control) => control.addEventListener("change", resetView));
  restaurantState.favoriteFilter.addEventListener("click", () => {
    const pressed = restaurantState.favoriteFilter.getAttribute("aria-pressed") !== "true";
    restaurantState.favoriteFilter.setAttribute("aria-pressed", String(pressed));
    restaurantState.favoriteFilter.textContent = `${pressed ? "♥" : "♡"} 찜만`;
    resetView();
  });
  restaurantState.grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-restaurant-favorite]");
    if (!(button instanceof HTMLButtonElement)) return;
    const id = Number(button.dataset.restaurantFavorite);
    if (restaurantState.favorites.has(id)) restaurantState.favorites.delete(id);
    else restaurantState.favorites.add(id);
    safeStorage.set(RESTAURANT_STORAGE_KEY, JSON.stringify([...restaurantState.favorites]));
    renderInternalRestaurants(id);
  });
  restaurantState.loadMore.addEventListener("click", () => {
    restaurantState.visible += 12;
    renderInternalRestaurants();
  });

  const sourceToggle = document.getElementById("sourceImageToggle");
  const sourceTable = document.getElementById("internalSourceTable");
  sourceToggle?.addEventListener("click", () => {
    const expanded = sourceToggle.getAttribute("aria-expanded") !== "true";
    sourceToggle.setAttribute("aria-expanded", String(expanded));
    sourceToggle.setAttribute("aria-label", `맛집 50곳 원본표 ${expanded ? "접기" : "크게 보기"}`);
    sourceToggle.querySelector("span").textContent = expanded ? "원본표 접기" : "원본표 크게 보기";
    sourceTable?.classList.toggle("is-expanded", expanded);
  });

  renderInternalRestaurants();
};

const renderGuide = (notes, payload) => {
  const sourceSections = splitOriginalNotes(notes);
  const restaurantBlock = payload.sections.flatMap((section) => section.blocks || []).find((block) => block.type === "restaurants");
  const allSections = [...sourceSections, { id: "restaurants", number: "07", title: "맛집 목록 50곳" }];

  guideMeta.textContent = "제공받은 원문의 문장, 순서, 말투와 오탈자를 그대로 두고 읽기 편하게 구간만 나눴습니다.";
  jumpNavRoot.innerHTML = allSections.map((section) => `<a href="#${escapeHTML(section.id)}">${escapeHTML(section.number)} ${escapeHTML(section.title)}</a>`).join("");

  sectionsRoot.innerHTML = sourceSections.map((section) => `
    <section class="source-section" id="${escapeHTML(section.id)}" aria-labelledby="${escapeHTML(section.id)}-title">
      <header class="source-section-header"><span>${escapeHTML(section.number)}</span><h2 id="${escapeHTML(section.id)}-title">${escapeHTML(section.title)}</h2></header>
      <div class="source-copy">${renderOriginalLines(section.text)}</div>
    </section>
  `).join("") + `
    <section class="source-section source-restaurant-section" id="restaurants" aria-labelledby="restaurants-title">
      <header class="source-section-header"><span>07</span><h2 id="restaurants-title">맛집 목록 50곳</h2></header>
      <div class="source-restaurant-body">${restaurantBlock ? renderBlock(restaurantBlock) : ""}</div>
    </section>`;

  if (restaurantBlock) setupRestaurantExplorer(restaurantBlock.items || []);

  searchIndex.clear();
  sourceSections.forEach((section) => {
    const element = document.getElementById(section.id);
    if (element) searchIndex.set(element, `${section.title} ${section.text}`.toLocaleLowerCase("ko"));
  });
  const restaurantElement = document.getElementById("restaurants");
  if (restaurantElement && restaurantBlock) searchIndex.set(restaurantElement, JSON.stringify(restaurantBlock.items || []).toLocaleLowerCase("ko"));
};

const loadGuide = async () => {
  try {
    const [notesResponse, payload] = await Promise.all([
      fetch(ORIGINAL_NOTES_URL, { cache: "no-store", credentials: "same-origin" }),
      decryptPayload(PUBLIC_GUIDE_KEY)
    ]);
    if (!notesResponse.ok) throw new Error("source-notes-failed");
    const notes = await notesResponse.text();
    guideData = payload;
    renderGuide(notes, payload);
  } catch (error) {
    guideMeta.textContent = error?.message === "unsupported-browser"
      ? "이 브라우저에서는 가이드를 불러올 수 없습니다. 최신 브라우저를 사용하세요."
      : "가이드를 불러오지 못했습니다. 페이지를 새로고침해 주세요.";
  } finally {
    internalGuide.removeAttribute("aria-busy");
  }
};

internalSearch.addEventListener("input", () => {
  const query = internalSearch.value.trim().toLocaleLowerCase("ko");
  let matches = 0;
  searchIndex.forEach((text, element) => {
    const match = !query || text.includes(query);
    element.classList.toggle("is-filtered-out", !match);
    if (match) matches += 1;
  });
  if (query && matches === 0) showToast("일치하는 내부 안내가 없습니다.");
});

sectionsRoot.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLInputElement) || event.target.type !== "checkbox") return;
  const checks = readChecks();
  checks[event.target.value] = event.target.checked;
  safeStorage.set(CHECK_STORAGE_KEY, JSON.stringify(checks));
});

sectionsRoot.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!(button instanceof HTMLButtonElement)) return;
  const copied = await copyText(button.dataset.copy || "");
  showToast(copied ? "복사했습니다." : "복사하지 못했습니다. 값을 길게 눌러 복사하세요.");
});

window.addEventListener("beforeprint", () => {
  if (!restaurantState) return;
  printRestaurantCount = restaurantState.visible;
  restaurantState.visible = restaurantState.items.length;
  renderInternalRestaurants();
});

window.addEventListener("afterprint", () => {
  if (!restaurantState || !Number.isInteger(printRestaurantCount)) return;
  restaurantState.visible = printRestaurantCount;
  printRestaurantCount = null;
  renderInternalRestaurants();
});

loadGuide();
