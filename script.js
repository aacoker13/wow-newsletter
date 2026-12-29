// Ashli’s Cheesy Adventure: editor, draft storage, and interactive issue behavior.

(() => {
  const key = "ashli-cheesy-prototype-v1";
  const defaults = {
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
    prereqs:
      "Required item #1 | Level TBD | Add location and gathering instructions.\nRequired item #2 | Level TBD | Add location and gathering instructions.\nRequired item #3 | Level TBD | Add location and gathering instructions.",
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
      "Past expeditions will appear here after their event dates. This first prototype includes one editable sample issue.",
    discord: "",
    items: null,
    steps:
      "Investigate the torch | Level TBD | Location TBD | Add the starting location and interaction details.\nFollow the first clue | Level TBD | Location TBD | Add NPCs, travel, and objectives.\nBring the items together | Level TBD | Location TBD | Confirm which party members must carry each item.\nUnlock the next encounter | Level TBD | Location TBD | Add the final requirements and group strategy.",
  };
  const sectionKeys = ["intro", "overview", "lore", "gather", "trail", "closing", "riddle"];
  const defaultSections = Object.fromEntries(sectionKeys.map(k => [k, true]));
  let data;
  try {
    data = { ...defaults, ...JSON.parse(localStorage.getItem(key) || "{}") };
  } catch (e) {
    data = { ...defaults };
  }
  data.sections = { ...defaultSections, ...(data.sections || {}) };
  const $ = (id) => document.getElementById(id);
  let items = Array.isArray(data.items)
    ? data.items
    : data.prereqs
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const a = line.split("|").map((v) => v.trim());
          return {
            name: a[0] || "",
            level: a[1] || "",
            location: "",
            instructions: a[2] || "",
            image: "",
            discord: "",
          };
        });
  const validUrl = (u) => {
    try {
      const x = new URL(u);
      return ["https:", "http:"].includes(x.protocol);
    } catch (e) {
      return false;
    }
  };
  const safeUrl = (u) => (validUrl(u) ? esc(u) : "");
  const esc = (s) =>
    String(s || "").replace(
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
  const lines = (s) =>
    s
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 60)
      .map((x) => x.split("|").map((y) => y.trim()));
  function render() {
    for (const [id, k] of Object.entries({
      homeFeatureLabel: "featureLabel",
      homeEditorTitle: "editorTitle",
      homeEditorText: "editorText",
      homeEditorSign: "editorSign",
      homeAdTitle: "adTitle",
      homeAdText: "adText",
      homeAdNote: "adNote",
      homeArchiveText: "archiveText",
    }))
      $(id).textContent = data[k] || defaults[k];
    $("homeTitle").textContent = data.title;
    $("homeIntro").textContent = data.intro;
    $("issueTitle").textContent = data.title;
    $("issueIntro").textContent = data.intro;
    $("loreText").textContent = data.lore;
    $("closingText").textContent = data.closing;
    $("riddleText").textContent = data.riddle;
    $("answer").textContent = data.answer;
    $("answer").classList.add("hidden");
    $("reveal").textContent = "Reveal Answer";
    $("dateTag").textContent =
      "Event date: " +
      (data.date
        ? new Date(data.date + "T12:00:00").toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
          })
        : "To be announced");
    for (const [id, k] of Object.entries({
      fFeatureLabel: "featureLabel",
      fEditorTitle: "editorTitle",
      fEditorText: "editorText",
      fEditorSign: "editorSign",
      fAdTitle: "adTitle",
      fAdText: "adText",
      fAdNote: "adNote",
      fArchiveText: "archiveText",
      fTitle: "title",
      fDate: "date",
      fIntro: "intro",
      fLore: "lore",
      fClosing: "closing",
      fRiddle: "riddle",
      fAnswer: "answer",
      fDiscord: "discord",
      fSteps: "steps",
    }))
      $(id).value = data[k];
    const make = (arr, prefix) =>
      lines(arr)
        .map(
          (row, i) =>
            `<details class="item"><summary>${esc(prefix)} ${i + 1}: ${esc(row[0] || "Untitled")} <span class="level">${esc(row[1] || "")}</span></summary><div class="inside"><label class="check"><input type="checkbox"> Track collection progress in your Discord expedition thread</label><p>${esc(row.slice(2).join(" | ") || "Instructions coming soon.")}</p></div></details>`,
        )
        .join("");
    $("prereqs").innerHTML = items
      .map(
        (it, i) =>
          `<details class="item"><summary>🎒 ${esc(it.name || "Unnamed item")} <span class="level">${esc(it.level)}</span></summary><div class="inside item-body">${safeUrl(it.image) ? `<img class="item-photo large" src="${safeUrl(it.image)}" alt="${esc(it.name)}">` : it.image && it.image.startsWith("data:image/") ? `<img class="item-photo large" src="${it.image}" alt="${esc(it.name)}">` : ""}<p><strong>Location:</strong> ${esc(it.location || "To be confirmed")}</p><p>${esc(it.instructions || "Instructions coming soon.")}</p>${safeUrl(it.discord) ? `<a class="link" target="_blank" rel="noopener noreferrer" href="${safeUrl(it.discord)}">💬 Discuss this item on Discord ↗</a>` : ""}</div></details>`,
      )
      .join("");
    $("discordMain").innerHTML = safeUrl(data.discord)
      ? `<a class="btn" target="_blank" rel="noopener noreferrer" href="${safeUrl(data.discord)}">💬 Coordinate This Expedition on Discord ↗</a>`
      : "";
    $("steps").innerHTML = lines(data.steps)
      .map(
        (row, i) =>
          `<details class="item"><summary>Step ${i + 1}: ${esc(row[0] || "Untitled")} <span class="level">${esc(row[1] || "")}</span></summary><div class="inside item-body">${safeUrl(row[4]) ? `<img class="item-photo" src="${safeUrl(row[4])}" alt="Step reference image">` : ""}<p><strong>Location:</strong> ${esc(row[2] || "To be confirmed")}</p><p>${esc(row[3] || "Instructions coming soon.")}</p>${safeUrl(row[5]) ? `<a class="link" target="_blank" rel="noopener noreferrer" href="${safeUrl(row[5])}">📜 Helpful resource ↗</a>` : ""}</div></details>`,
      )
      .join("");
    applySectionVisibility();
    renderEditors();
  }
  function applySectionVisibility() {
    document.querySelectorAll("[data-issue-section]").forEach(el => {
      el.classList.toggle("hidden", data.sections[el.dataset.issueSection] === false);
    });
    document.querySelectorAll("[data-section-toggle]").forEach(box => {
      box.checked = data.sections[box.dataset.sectionToggle] !== false;
    });
  }
  document.querySelectorAll("[data-section-toggle]").forEach(box => {
    box.addEventListener("change", () => {
      data.sections[box.dataset.sectionToggle] = box.checked;
      applySectionVisibility();
    });
  });
  document.getElementById("showAllSections").addEventListener("click", () => {
    sectionKeys.forEach(k => data.sections[k] = true);
    applySectionVisibility();
  });
  document.getElementById("hideAllSections").addEventListener("click", () => {
    sectionKeys.forEach(k => data.sections[k] = false);
    applySectionVisibility();
  });
  function renderEditors() {
    const root = $("itemEditors");
    root.innerHTML = items
      .map(
        (it, i) =>
          `<div class="item-editor" data-index="${i}"><div class="flex"><strong>Item ${i + 1}</strong><button type="button" class="btn secondary removeItem">Remove</button></div><div class="formrow"><label class="field">Item name<input data-field="name" value="${esc(it.name)}"></label><label class="field">Recommended level<input data-field="level" value="${esc(it.level)}"></label></div><label class="field">Location<input data-field="location" value="${esc(it.location)}"></label><label class="field">Collection instructions<textarea data-field="instructions">${esc(it.instructions)}</textarea></label><label class="field">Image URL (optional)<input data-field="image" value="${it.image.startsWith("data:") ? "" : esc(it.image)}" placeholder="https://..."></label><label class="field">Or upload image (local prototype, max 250 KB)<input class="upload" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>${it.image ? '<p class="muted">Image selected. Uploading another image replaces it.</p>' : ""}<label class="field">Item Discord thread URL (optional)<input data-field="discord" value="${esc(it.discord)}" placeholder="https://discord.com/channels/..."></label></div>`,
      )
      .join("");
    root.querySelectorAll(".item-editor").forEach((card) => {
      const i = Number(card.dataset.index);
      card.querySelectorAll("[data-field]").forEach((input) =>
        input.addEventListener("input", () => {
          items[i][input.dataset.field] = input.value;
        }),
      );
      card.querySelector(".removeItem").addEventListener("click", () => {
        items.splice(i, 1);
        renderEditors();
      });
      card.querySelector(".upload").addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 250000) {
          alert(
            "Please choose an image smaller than 250 KB for this local prototype.",
          );
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          items[i].image = String(reader.result);
          renderEditors();
        };
        reader.readAsDataURL(file);
      });
    });
  }
  function view(v) {
    ["home", "issue", "editor"].forEach((x) =>
      $(x).classList.toggle("hidden", x !== v),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document
    .querySelectorAll("[data-view]")
    .forEach((b) => b.addEventListener("click", () => view(b.dataset.view)));
  function save() {
    for (const [id, k] of Object.entries({
      fFeatureLabel: "featureLabel",
      fEditorTitle: "editorTitle",
      fEditorText: "editorText",
      fEditorSign: "editorSign",
      fAdTitle: "adTitle",
      fAdText: "adText",
      fAdNote: "adNote",
      fArchiveText: "archiveText",
      fTitle: "title",
      fDate: "date",
      fIntro: "intro",
      fLore: "lore",
      fClosing: "closing",
      fRiddle: "riddle",
      fAnswer: "answer",
      fDiscord: "discord",
      fSteps: "steps",
    }))
      data[k] = $(id).value.trim() || defaults[k];
    data.items = items;
    try {
      localStorage.setItem(key, JSON.stringify(data));
      $("saveStatus").textContent = "Draft saved in this browser.";
    } catch (e) {
      $("saveStatus").textContent =
        "Preview updated, but browser storage is unavailable.";
    }
    render();
  }
  $("addItem").addEventListener("click", () => {
    items.push({
      name: "New item",
      level: "",
      location: "",
      instructions: "",
      image: "",
      discord: "",
    });
    renderEditors();
  });
  $("save").addEventListener("click", save);
  $("preview").addEventListener("click", () => {
    save();
    view("issue");
  });
  $("previewHome").addEventListener("click", () => {
    save();
    view("home");
  });
  $("reset").addEventListener("click", () => {
    if (!confirm("Reset your local draft to the sample issue?")) return;
    data = { ...defaults, sections: { ...defaultSections } };
    items = data.prereqs.split("\n").map((line) => {
      const a = line.split("|").map((v) => v.trim());
      return {
        name: a[0],
        level: a[1],
        location: "",
        instructions: a[2],
        image: "",
        discord: "",
      };
    });
    localStorage.removeItem(key);
    render();
    $("saveStatus").textContent = "Sample restored.";
  });
  $("reveal").addEventListener("click", () => {
    const show = $("answer").classList.toggle("hidden");
    $("reveal").textContent = show ? "Reveal Answer" : "Hide Answer";
  });
  $("expand").addEventListener("click", () =>
    document.querySelectorAll("#steps details").forEach((d) => (d.open = true)),
  );
  $("collapse").addEventListener("click", () =>
    document
      .querySelectorAll("#steps details")
      .forEach((d) => (d.open = false)),
  );
  render();
})();
