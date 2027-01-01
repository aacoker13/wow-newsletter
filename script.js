/* Ashli's Cheesy Adventure V5: manual, file-based publication workflow. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const storeKey = "ashli-cheesy-v5-local";
  const legacyKey = "ashli-cheesy-prototype-v1";
  const sectionLabels = {
    intro: "This Week’s Scoop",
    overview: "At a Glance",
    lore: "Whispers Across Azeroth",
    gather: "Gather These",
    trail: "The Adventure Trail",
    closing: "From the Editor’s Hooves",
    riddle: "The Cheese Board",
  };
  const defaultSections = () =>
    Object.fromEntries(Object.keys(sectionLabels).map((k) => [k, true]));
  const defaultSite = {
    featureLabel: "Featured dispatch · Issue 001",
    editorTitle: "New career. Same questionable business instincts.",
    editorText:
      "After the unfortunate reception of my artisan cheeses, I have turned my hooves toward journalism. Apparently a mysterious torch is more appealing than fresh Tauren dairy. Fine. I’ll bring you news instead.",
    editorSign: "Yours in adventure (and leftovers), Ashli Fernwhisper",
    adTitle: "🧀 Teet to Table",
    adText: "Farm fresh. Tauren tested. Adventurer questioned.",
    adNote:
      "No known stat buffs. Complimentary awkward conversations while supplies last.",
    archiveText:
      "Past expeditions and completed adventures are preserved here.",
  };
  const defaultIssue = () => ({
    id: "dawn-waker-secret",
    status: "draft",
    title: "The Dawn Waker Secret",
    date: "",
    intro:
      "A mysterious torch. Three elusive items. A trail of trouble that might just lead to a raid. Ashli investigates, so you don’t have to wander Azeroth entirely confused.",
    lore: "Somewhere beyond the well-traveled roads, a strange torch has drawn the attention of our guild. What secrets does it guard? Our investigation begins here.",
    closing:
      "Start collecting what you can, ask for help with the dangerous bits, and share your discoveries with the guild. If you accidentally pull the entire dungeon, at least make it a good story.",
    riddle:
      "What travels everywhere with an adventurer, gets heavier with treasure, and never complains?",
    answer: "Your bags!",
    discord: "",
    items: [1, 2, 3].map((n) => ({
      name: `Required item #${n}`,
      level: "Level TBD",
      location: "",
      instructions: "Add location and gathering instructions.",
      image: "",
      discord: "",
    })),
    steps:
      "Investigate the torch | Level TBD | Location TBD | Add the starting location and interaction details.\nFollow the first clue | Level TBD | Location TBD | Add NPCs, travel, and objectives.\nBring the items together | Level TBD | Location TBD | Confirm which party members must carry each item.\nUnlock the next encounter | Level TBD | Location TBD | Add the final requirements and group strategy.",
    headings: {
      overview: "At a Glance",
      lore: "Whispers Across Azeroth",
      gather: "Gather These",
      trail: "The Adventure Trail",
      closing: "From the Editor’s Hooves",
      riddle: "The Cheese Board",
    },
    overviewTitle: "Our Mission",
    overviewBody: "",
    overviewNote: "",
    loreSubheading: "What the Rumors Say",
    trailSubheading: "Follow the Hoofprints",
    closingSubheading: "Before We Ride",
    riddleSubheading: "Riddle of the Week",
    sections: defaultSections(),
  });
  const fieldMap = {
    fTitle: "title",
    fDate: "date",
    fIntro: "intro",
    fLore: "lore",
    fClosing: "closing",
    fRiddle: "riddle",
    fAnswer: "answer",
    fDiscord: "discord",
    fSteps: "steps",
    fOverviewTitle: "overviewTitle",
    fOverviewBody: "overviewBody",
    fOverviewNote: "overviewNote",
    fLoreSubheading: "loreSubheading",
    fTrailSubheading: "trailSubheading",
    fClosingSubheading: "closingSubheading",
    fRiddleSubheading: "riddleSubheading",
  };
  const headingMap = {
    fHeadingOverview: "overview",
    fHeadingLore: "lore",
    fHeadingGather: "gather",
    fHeadingTrail: "trail",
    fHeadingClosing: "closing",
    fHeadingRiddle: "riddle",
  };
  const siteMap = {
    fFeatureLabel: "featureLabel",
    fEditorTitle: "editorTitle",
    fEditorText: "editorText",
    fEditorSign: "editorSign",
    fAdTitle: "adTitle",
    fAdText: "adText",
    fAdNote: "adNote",
    fArchiveText: "archiveText",
  };
  const esc = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const safeUrl = (x) => {
    try {
      let u = new URL(x);
      return ["https:", "http:"].includes(u.protocol) ? esc(u.href) : "";
    } catch {
      return "";
    }
  };
  const lines = (s) =>
    String(s || "")
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 60)
      .map((v) => v.split("|").map((y) => y.trim()));
  const idNew = () =>
    "issue-" +
    Date.now().toString(36) +
    "-" +
    Math.random().toString(36).slice(2, 7);
  const cleanIssue = (i) => {
    const d = defaultIssue();
    return {
      ...d,
      ...i,
      id: String(i?.id || idNew()),
      status: ["draft", "shared", "published", "archived"].includes(i?.status)
        ? i.status
        : "draft",
      items: Array.isArray(i?.items)
        ? i.items.map((it) => ({ ...it }))
        : d.items,
      headings: { ...d.headings, ...(i?.headings || {}) },
      sections: { ...defaultSections(), ...(i?.sections || {}) },
    };
  };
  let issues = [defaultIssue()];
  let site = { ...defaultSite };
  let currentId = issues[0].id;
  let readingId = currentId;
  let publicData = null;
  let localLoaded = false;
  let activeView = "home";
  let previewLocalHome = false;
  const current = () => issues.find((i) => i.id === currentId);
  const readIssue = () =>
    issues.find((i) => i.id === readingId) ||
    publicData?.issues?.find((i) => i.id === readingId) ||
    current();
  const notice = (text) => {
    $("publicationNotice").textContent = text;
  };
  const persist = () => {
    try {
      localStorage.setItem(
        storeKey,
        JSON.stringify({ version: 5, site, issues, currentId }),
      );
      return true;
    } catch (e) {
      $("saveStatus").textContent =
        "Browser storage is full or unavailable. Export a backup before leaving.";
      return false;
    }
  };
  function restoreLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      if (saved && Array.isArray(saved.issues)) {
        issues = saved.issues.map(cleanIssue);
        site = { ...defaultSite, ...saved.site };
        if (!issues.length) issues = [defaultIssue()];
        currentId = issues.some((i) => i.id === saved.currentId)
          ? saved.currentId
          : issues[0].id;
        localLoaded = true;
        return;
      }
      const legacy = JSON.parse(localStorage.getItem(legacyKey) || "null");
      if (legacy) {
        const old = { ...legacy };
        if (!Array.isArray(old.items))
          old.items = String(old.prereqs || "")
            .split("\n")
            .filter(Boolean)
            .map((line) => {
              const a = line.split("|").map((x) => x.trim());
              return {
                name: a[0],
                level: a[1],
                location: "",
                instructions: a[2],
                image: "",
                discord: "",
              };
            });
        issues = [
          cleanIssue({ ...old, id: "dawn-waker-secret", status: "draft" }),
        ];
        site = {
          ...defaultSite,
          ...Object.fromEntries(
            Object.keys(defaultSite)
              .filter((k) => k in legacy)
              .map((k) => [k, legacy[k]]),
          ),
        };
        currentId = issues[0].id;
        localLoaded = true;
        persist();
      }
    } catch (e) {
      console.warn("Could not restore local draft", e);
    }
  }
  function saveFields() {
    const d = current();
    if (!d) return;
    for (const [id, k] of Object.entries(fieldMap)) d[k] = $(id).value;
    d.headings = { ...defaultIssue().headings, ...(d.headings || {}) };
    for (const [id, k] of Object.entries(headingMap))
      d.headings[k] = $(id).value;
    for (const [id, k] of Object.entries(siteMap)) site[k] = $(id).value;
    persist();
  }
  function populateEditor() {
    const d = current();
    if (!d) return;
    for (const [id, k] of Object.entries(fieldMap)) $(id).value = d[k] || "";
    d.headings = { ...defaultIssue().headings, ...(d.headings || {}) };
    for (const [id, k] of Object.entries(headingMap))
      $(id).value = d.headings[k] || "";
    for (const [id, k] of Object.entries(siteMap)) $(id).value = site[k] || "";
    renderItemEditors();
    renderSectionControls();
    renderManager();
    $("saveStatus").textContent = `Editing: ${d.title} (${d.status})`;
  }
  function renderSectionControls() {
    const d = current();
    $("sectionControls").innerHTML = Object.entries(sectionLabels)
      .map(
        ([k, label]) =>
          `<label class="section-toggle"><input type="checkbox" data-toggle="${k}" ${d.sections[k] !== false ? "checked" : ""}><span>${esc(label)}</span></label>`,
      )
      .join("");
    $("sectionControls")
      .querySelectorAll("[data-toggle]")
      .forEach((box) =>
        box.addEventListener("change", () => {
          d.sections[box.dataset.toggle] = box.checked;
          persist();
          renderIssue(readIssue());
        }),
      );
  }
  function renderItemEditors() {
    const root = $("itemEditors");
    const d = current();
    root.innerHTML = d.items
      .map(
        (
          it,
          i,
        ) => `<div class="item-editor" data-index="${i}"><div class="flex"><strong>Item ${i + 1}</strong><button type="button" class="btn secondary removeItem">Remove</button></div>
      <div class="formrow"><label class="field">Item name<input data-field="name" value="${esc(it.name || "")}"></label><label class="field">Recommended level<input data-field="level" value="${esc(it.level || "")}"></label></div>
      <label class="field">Location<input data-field="location" value="${esc(it.location || "")}"></label>
      <label class="field">Collection instructions<textarea data-field="instructions">${esc(it.instructions || "")}</textarea></label>
      <label class="field">Image URL<input data-field="image" value="${String(it.image || "").startsWith("data:") ? "" : esc(it.image || "")}"></label>
      <label class="field">Or upload image (max 250 KB)<input class="upload" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>
      ${it.image ? '<p class="muted">Image selected. Uploading a new one replaces it.</p>' : ""}
      <label class="field">Discord thread URL<input data-field="discord" value="${esc(it.discord || "")}"></label></div>`,
      )
      .join("");
    root.querySelectorAll(".item-editor").forEach((card) => {
      const i = Number(card.dataset.index);
      card.querySelectorAll("[data-field]").forEach((el) =>
        el.addEventListener("input", () => {
          d.items[i][el.dataset.field] = el.value;
        }),
      );
      card.querySelector(".removeItem").addEventListener("click", () => {
        d.items.splice(i, 1);
        persist();
        renderItemEditors();
      });
      card.querySelector(".upload").addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 250000) {
          alert("Choose an image smaller than 250 KB.");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          d.items[i].image = String(reader.result);
          persist();
          renderItemEditors();
        };
        reader.readAsDataURL(file);
      });
    });
  }
  function renderManager() {
    const order = { published: 0, shared: 1, draft: 2, archived: 3 };
    $("publicationList").innerHTML = [...issues]
      .sort((a, b) => order[a.status] - order[b.status])
      .map(
        (i) =>
          `<div class="publication-row ${i.id === currentId ? "active" : ""}"><div><strong>${esc(i.title || "Untitled")}</strong><span class="muted">${esc(i.status.toUpperCase())}${i.date ? " · " + esc(i.date) : ""}</span></div><button type="button" class="btn secondary selectIssue" data-id="${esc(i.id)}">${i.id === currentId ? "Selected" : "Edit Issue"}</button></div>`,
      )
      .join("");
    $("publicationList")
      .querySelectorAll(".selectIssue")
      .forEach((b) =>
        b.addEventListener("click", () => {
          saveFields();
          currentId = b.dataset.id;
          readingId = currentId;
          persist();
          populateEditor();
          renderIssue(current());
        }),
      );
    const status = current()?.status;
    $("publishIssue").disabled = status === "published";
    $("archiveIssue").disabled = status !== "published";
    $("restoreIssue").disabled = status !== "archived";
    $("draftIssue").disabled = status === "draft";
    $("shareDraftIssue").disabled = status === "shared";
    $("copyDraftLink").disabled = status !== "shared";
  }
  function renderIssue(d) {
    if (!d) return;
    $("issueTitle").textContent = d.title || "Untitled";
    $("issueIntro").textContent = d.intro || "";
    for (const [key, element] of Object.entries({
      overview: "headingOverview",
      lore: "headingLore",
      gather: "headingGather",
      trail: "headingTrail",
      closing: "headingClosing",
      riddle: "headingRiddle",
    })) {
      $(element).textContent =
        d.headings?.[key] || defaultIssue().headings[key];
    }
    $("overviewTitle").textContent = d.overviewTitle || "";
    $("overviewBody").textContent = d.overviewBody || "";
    $("overviewNote").textContent = d.overviewNote || "";
    $("overviewNote").classList.toggle(
      "hidden",
      !String(d.overviewNote || "").trim(),
    );
    for (const [element, key] of Object.entries({
      loreSubheading: "loreSubheading",
      trailSubheading: "trailSubheading",
      closingSubheading: "closingSubheading",
      riddleSubheading: "riddleSubheading",
    }))
      $(element).textContent = d[key] || "";
    $("loreText").textContent = d.lore || "";
    $("closingText").textContent = d.closing || "";
    $("riddleText").textContent = d.riddle || "";
    $("answer").textContent = d.answer || "";
    $("answer").classList.add("hidden");
    $("reveal").textContent = "Reveal Answer";
    $("dateTag").textContent =
      "Event date: " +
      (d.date
        ? new Date(d.date + "T12:00:00").toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
          })
        : "To be announced");
    $("readingStatus").textContent =
      `${d.status === "draft" ? "Draft preview" : d.status === "archived" ? "Archived issue" : d.status === "shared" ? "Shared draft · For review" : "Published issue"}`;
    $("prereqs").innerHTML = (d.items || [])
      .map(
        (it) =>
          `<details class="item"><summary>🎒 ${esc(it.name || "Unnamed item")} <span class="level">${esc(it.level || "")}</span></summary><div class="inside item-body">${safeUrl(it.image) ? `<img class="item-photo large" src="${safeUrl(it.image)}" alt="${esc(it.name || "Item")}">` : String(it.image || "").startsWith("data:image/") ? `<img class="item-photo large" src="${esc(it.image)}" alt="${esc(it.name || "Item")}">` : ""}<p><strong>Location:</strong> ${esc(it.location || "To be confirmed")}</p><p>${esc(it.instructions || "Instructions coming soon.")}</p>${safeUrl(it.discord) ? `<a class="link" href="${safeUrl(it.discord)}" target="_blank" rel="noopener noreferrer">💬 Discuss this item on Discord ↗</a>` : ""}</div></details>`,
      )
      .join("");
    $("discordMain").innerHTML = safeUrl(d.discord)
      ? `<a class="btn" href="${safeUrl(d.discord)}" target="_blank" rel="noopener noreferrer">💬 Coordinate This Expedition on Discord ↗</a>`
      : "";
    $("steps").innerHTML = lines(d.steps)
      .map(
        (row, i) =>
          `<details class="item"><summary>Step ${i + 1}: ${esc(row[0] || "Untitled")} <span class="level">${esc(row[1] || "")}</span></summary><div class="inside item-body">${safeUrl(row[4]) ? `<img class="item-photo" src="${safeUrl(row[4])}" alt="Step reference image">` : ""}<p><strong>Location:</strong> ${esc(row[2] || "To be confirmed")}</p><p>${esc(row[3] || "Instructions coming soon.")}</p>${safeUrl(row[5]) ? `<a class="link" href="${safeUrl(row[5])}" target="_blank" rel="noopener noreferrer">📜 Helpful resource ↗</a>` : ""}</div></details>`,
      )
      .join("");
    document
      .querySelectorAll("[data-issue-section]")
      .forEach((el) =>
        el.classList.toggle(
          "hidden",
          d.sections?.[el.dataset.issueSection] === false,
        ),
      );
  }
  const card = (i) =>
    `<article class="issue-card"><h3>${esc(i.title || "Untitled")}</h3><p>${esc((i.intro || "").slice(0, 190))}</p><button type="button" class="btn secondary readIssue" data-id="${esc(i.id)}">Read Issue →</button></article>`;
  function renderHome() {
    // On GitHub Pages, published data is read from the committed issues.json file.
    // Local unpublished changes remain visible only in the Editor's Desk.
    const shared = (!previewLocalHome && publicData) || { site, issues };
    $("homePreviewNotice").classList.toggle("hidden", !previewLocalHome);
    const visible = shared.issues || [];
    const published = visible.filter((i) => i.status === "published");
    const archived = visible.filter((i) => i.status === "archived");
    const featured = published[0];
    $("featuredStory").classList.toggle("hidden", !featured);
    $("homeTitle").textContent = featured?.title || "";
    $("homeIntro").textContent = featured?.intro || "";
    const config = shared.site || site;
    const siteDisplay = {
      homeFeatureLabel: "featureLabel",
      homeEditorTitle: "editorTitle",
      homeEditorText: "editorText",
      homeEditorSign: "editorSign",
      homeAdTitle: "adTitle",
      homeAdText: "adText",
      homeAdNote: "adNote",
    };
    for (const [id, k] of Object.entries(siteDisplay))
      $(id).textContent = config[k] || defaultSite[k];
    $("publishedIssues").innerHTML = published.length
      ? published.map(card).join("")
      : "<p>No published issues yet. Check back after Ashli files her next dispatch!</p>";
    renderArchives(archived);
    document
      .querySelectorAll("#home .readIssue")
      .forEach((b) =>
        b.addEventListener("click", () => openPublicIssue(b.dataset.id)),
      );
  }
  function renderArchives(archived) {
    const q = ($("archiveSearch").value || "").trim().toLowerCase();
    const matches = archived.filter((i) =>
      (i.title + " " + i.intro + " " + i.lore).toLowerCase().includes(q),
    );
    $("archiveIntro").textContent =
      (publicData?.site || site).archiveText || defaultSite.archiveText;
    $("archivedIssues").innerHTML = matches.length
      ? matches.map(card).join("")
      : '<p class="muted">No matching archived issues.</p>';
    $("archivedIssues")
      .querySelectorAll(".readIssue")
      .forEach((b) =>
        b.addEventListener("click", () => openPublicIssue(b.dataset.id)),
      );
  }
  function draftLink(i) {
    return location.href.split("#")[0] + "#draft=" + encodeURIComponent(i.id);
  }
  async function copyDraftLink() {
    saveFields();
    const i = current();
    if (i.status !== "shared") return;
    const link = draftLink(i);
    try {
      await navigator.clipboard.writeText(link);
      notice(
        "Draft link copied. Export issues.json and commit it to GitHub before sharing.",
      );
    } catch {
      window.prompt("Copy this draft link:", link);
    }
  }
  function openHashDraft() {
    const match = location.hash.match(/^#draft=(.+)$/);
    if (!match) return;
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      return;
    }
    const i = publicData?.issues?.find(
      (x) => x.id === id && x.status === "shared",
    );
    if (i) {
      readingId = i.id;
      renderIssue(i);
      view("issue");
    }
  }
  function openPublicIssue(id) {
    const source = publicData?.issues || issues;
    const i = source.find((x) => x.id === id);
    if (!i) return;
    readingId = id;
    renderIssue(i);
    view("issue");
  }
  function view(v) {
    activeView = v;
    ["home", "issue", "archives", "editor"].forEach((k) =>
      $(k).classList.toggle("hidden", k !== v),
    );
    document.querySelectorAll("nav [data-view]").forEach((b) => {
      const active = b.dataset.view === v;
      b.classList.toggle("secondary", !active);
      b.setAttribute("aria-current", active ? "page" : "false");
    });
    if (v === "home" || v === "archives") renderHome();
    if (v === "editor") populateEditor();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function save() {
    saveFields();
    renderManager();
    $("saveStatus").textContent =
      "Saved locally. Download issues.json and commit it to GitHub to update the public site.";
  }
  function setStatus(status) {
    saveFields();
    current().status = status;
    persist();
    renderManager();
    renderIssue(current());
    renderHome();
    notice(
      `Marked ${status} locally. Download issues.json and commit it to GitHub to update all devices.`,
    );
  }
  function exportData() {
    saveFields();
    const output = {
      version: 5,
      site,
      issues: issues.filter((i) => i.status !== "draft"),
    };
    const blob = new Blob([JSON.stringify(output, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "issues.json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notice(
      "Downloaded issues.json. Replace the file in your GitHub Pages repository and commit. Drafts remain private to this browser.",
    );
  }
  async function importData(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.issues)) throw Error("Missing issues array");
      if (
        !confirm(
          "Importing will replace this browser’s local issues and drafts. Continue?",
        )
      )
        return;
      issues = parsed.issues.map(cleanIssue);
      if (!issues.length) issues = [defaultIssue()];
      site = { ...defaultSite, ...(parsed.site || {}) };
      currentId = issues[0].id;
      readingId = currentId;
      persist();
      populateEditor();
      renderIssue(current());
      renderHome();
      notice(
        "Imported. Changes are local until you export and commit issues.json.",
      );
    } catch (e) {
      alert("Could not import this JSON file: " + e.message);
    }
  }
  async function loadPublic() {
    if (location.protocol === "file:") return;
    try {
      const res = await fetch("issues.json", { cache: "no-store" });
      if (!res.ok) return;
      const parsed = await res.json();
      if (!Array.isArray(parsed.issues)) return;
      publicData = {
        site: { ...defaultSite, ...parsed.site },
        issues: parsed.issues
          .filter((i) => ["published", "archived", "shared"].includes(i.status))
          .map(cleanIssue),
      };
      if (!localLoaded && publicData.issues.length) {
        issues = publicData.issues.map((i) => ({ ...i }));
        site = { ...publicData.site };
        currentId = issues[0].id;
        readingId = currentId;
        populateEditor();
      }
      renderHome();
      openHashDraft();
    } catch (e) {
      console.info("No published issues.json found yet.");
    }
  }
  // Wire up controls
  restoreLocal();
  for (const [id, k] of Object.entries(fieldMap))
    $(id).addEventListener("change", () => {
      current()[k] = $(id).value;
    });
  $("addItem").addEventListener("click", () => {
    saveFields();
    current().items.push({
      name: "New item",
      level: "",
      location: "",
      instructions: "",
      image: "",
      discord: "",
    });
    persist();
    renderItemEditors();
  });
  $("showAllSections").addEventListener("click", () => {
    Object.keys(sectionLabels).forEach((k) => (current().sections[k] = true));
    persist();
    renderSectionControls();
    renderIssue(current());
  });
  $("hideAllSections").addEventListener("click", () => {
    Object.keys(sectionLabels).forEach((k) => (current().sections[k] = false));
    persist();
    renderSectionControls();
    renderIssue(current());
  });
  $("newIssue").addEventListener("click", () => {
    saveFields();
    const i = defaultIssue();
    i.id = idNew();
    i.title = "Untitled Adventure";
    i.intro = "";
    i.lore = "";
    i.items = [];
    i.steps = "";
    i.status = "draft";
    issues.push(i);
    currentId = i.id;
    readingId = i.id;
    persist();
    populateEditor();
    renderIssue(i);
    notice("New draft created locally.");
  });
  $("save").addEventListener("click", save);
  $("preview").addEventListener("click", () => {
    save();
    readingId = currentId;
    renderIssue(current());
    view("issue");
  });
  $("previewHome").addEventListener("click", () => {
    save();
    previewLocalHome = true;
    view("home");
  });
  $("publishIssue").addEventListener("click", () => setStatus("published"));
  $("shareDraftIssue").addEventListener("click", () => setStatus("shared"));
  $("copyDraftLink").addEventListener("click", copyDraftLink);
  $("archiveSearch").addEventListener("input", renderHome);
  $("archiveIssue").addEventListener("click", () => setStatus("archived"));
  $("restoreIssue").addEventListener("click", () => setStatus("published"));
  $("draftIssue").addEventListener("click", () => setStatus("draft"));
  $("deleteIssue").addEventListener("click", () => {
    if (
      !confirm(
        `Permanently delete "${current().title}" from your local collection? This will also remove it from the next exported issues.json.`,
      )
    )
      return;
    issues = issues.filter((i) => i.id !== currentId);
    if (!issues.length) {
      const fresh = defaultIssue();
      fresh.id = idNew();
      fresh.title = "Untitled Adventure";
      fresh.items = [];
      issues.push(fresh);
    }
    currentId = issues[0].id;
    readingId = currentId;
    persist();
    populateEditor();
    renderIssue(current());
    renderHome();
    notice(
      "Deleted locally. Export and commit issues.json to remove it from the public site.",
    );
  });
  $("exportIssues").addEventListener("click", exportData);
  $("importIssues").addEventListener("change", (e) => {
    importData(e.target.files[0]);
    e.target.value = "";
  });
  $("reset").addEventListener("click", () => {
    if (!confirm("Reset the selected issue to the sample Dawn Waker draft?"))
      return;
    const fresh = defaultIssue();
    fresh.id = currentId;
    issues[issues.findIndex((i) => i.id === currentId)] = fresh;
    persist();
    populateEditor();
    renderIssue(current());
  });
  $("reveal").addEventListener("click", () => {
    const hidden = $("answer").classList.toggle("hidden");
    $("reveal").textContent = hidden ? "Reveal Answer" : "Hide Answer";
  });
  $("expand").addEventListener("click", () =>
    document.querySelectorAll("#steps details").forEach((d) => (d.open = true)),
  );
  $("collapse").addEventListener("click", () =>
    document
      .querySelectorAll("#steps details")
      .forEach((d) => (d.open = false)),
  );
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.addEventListener("click", () => {
      if (activeView === "editor") saveFields();
      if (b.dataset.view === "home") previewLocalHome = false;
      if (b.dataset.view === "issue") {
        const published = (publicData?.issues || issues).find(
          (i) => i.status === "published",
        );
        if (!published) {
          view("home");
          return;
        }
        readingId = published.id;
        renderIssue(published);
      }
      view(b.dataset.view);
    }),
  );
  window.addEventListener("hashchange", openHashDraft);
  populateEditor();
  renderIssue(current());
  renderHome();
  view("home");
  loadPublic();
})();
