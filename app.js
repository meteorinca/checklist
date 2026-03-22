const STORAGE_KEY = "moeing-checklist-maker-v1";

const defaultData = {
  activeChecklistId: null,
  checklists: []
};

const demoChecklist = () => ({
  id: crypto.randomUUID(),
  title: "NORMAL CHECKLIST",
  subtitle: "737-800NG",
  sections: [
    {
      id: crypto.randomUUID(),
      title: "PREFLIGHT",
      items: [
        { id: crypto.randomUUID(), left: "Oxygen", right: "TESTED, 100%" },
        { id: crypto.randomUUID(), left: "Instrument Xfer & Display Switches", right: "NORMAL, AUTO" },
        { id: crypto.randomUUID(), left: "Window Heat", right: "ON" },
        { id: crypto.randomUUID(), left: "Parking Brake", right: "SET" }
      ]
    },
    {
      id: crypto.randomUUID(),
      title: "BEFORE START",
      items: [
        { id: crypto.randomUUID(), left: "Flight Deck Door", right: "CLOSED & LOCKED" },
        { id: crypto.randomUUID(), left: "Passenger Signs", right: "ON" },
        { id: crypto.randomUUID(), left: "MCP", right: "SET" },
        { id: crypto.randomUUID(), left: "Taxi & Takeoff Briefing", right: "COMPLETED" }
      ]
    },
    {
      id: crypto.randomUUID(),
      title: "BEFORE TAXI",
      items: [
        { id: crypto.randomUUID(), left: "Generators", right: "ON" },
        { id: crypto.randomUUID(), left: "Probe Heat", right: "ON" },
        { id: crypto.randomUUID(), left: "Autobrake", right: "RTO" },
        { id: crypto.randomUUID(), left: "Flight Controls", right: "CHECKED" }
      ]
    },
    {
      id: crypto.randomUUID(),
      title: "BEFORE TAKEOFF",
      items: [
        { id: crypto.randomUUID(), left: "Flaps", right: "___ GREEN LIGHT" },
        { id: crypto.randomUUID(), left: "Stabilizer Trim", right: "___ UNITS" }
      ]
    },
    {
      id: crypto.randomUUID(),
      title: "AFTER TAKEOFF",
      items: [
        { id: crypto.randomUUID(), left: "Engine Bleeds", right: "ON" },
        { id: crypto.randomUUID(), left: "Landing Gear", right: "UP & OFF" },
        { id: crypto.randomUUID(), left: "Flaps", right: "UP, NO LIGHTS" }
      ]
    },
    {
      id: crypto.randomUUID(),
      title: "LANDING",
      items: [
        { id: crypto.randomUUID(), left: "Speed Brake", right: "ARMED" },
        { id: crypto.randomUUID(), left: "Landing Gear", right: "DOWN" },
        { id: crypto.randomUUID(), left: "Flaps", right: "___ GREEN LIGHT" }
      ]
    }
  ]
});

let state = loadState();

const checklistList = document.getElementById("checklistList");
const checklistTitleInput = document.getElementById("checklistTitleInput");
const checklistSubtitleInput = document.getElementById("checklistSubtitleInput");
const sectionsEditor = document.getElementById("sectionsEditor");
const previewChecklistTitle = document.getElementById("previewChecklistTitle");
const previewChecklistSubtitle = document.getElementById("previewChecklistSubtitle");

const previewSectionsLeft = document.getElementById("previewSectionsLeft");
const previewSectionsRight = document.getElementById("previewSectionsRight");

document.getElementById("newChecklistBtn").addEventListener("click", createChecklist);
document.getElementById("duplicateChecklistBtn").addEventListener("click", duplicateChecklist);
document.getElementById("deleteChecklistBtn").addEventListener("click", deleteChecklist);
document.getElementById("addSectionBtn").addEventListener("click", addSection);
document.getElementById("exportMdBtn").addEventListener("click", exportMarkdown);
document.getElementById("importMdInput").addEventListener("change", importMarkdown);
document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("resetDemoBtn").addEventListener("click", loadDemo);

previewChecklistTitle.addEventListener("blur", (e) => {
  const current = getActiveChecklist();
  if (!current) return;
  current.title = e.target.textContent.trim();
  persistAndRender();
});

previewChecklistSubtitle.addEventListener("blur", (e) => {
  const current = getActiveChecklist();
  if (!current) return;
  current.subtitle = e.target.textContent.trim();
  persistAndRender();
});

checklistTitleInput.addEventListener("change", (e) => {
  const current = getActiveChecklist();
  if (!current) return;
  current.title = e.target.value;
  persistAndRender();
});

checklistSubtitleInput.addEventListener("change", (e) => {
  const current = getActiveChecklist();
  if (!current) return;
  current.subtitle = e.target.value;
  persistAndRender();
});

if (!state.checklists.length) {
  const demo = demoChecklist();
  state.checklists.push(demo);
  state.activeChecklistId = demo.id;
  saveState();
}

renderAll();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultData);
    const parsed = JSON.parse(raw);
    if (!parsed.checklists || !Array.isArray(parsed.checklists)) {
      return structuredClone(defaultData);
    }
    return parsed;
  } catch {
    return structuredClone(defaultData);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function persistAndRender() {
  saveState();
  renderAll();
}

function getActiveChecklist() {
  return state.checklists.find(c => c.id === state.activeChecklistId) || null;
}

function createChecklist() {
  const newChecklist = {
    id: crypto.randomUUID(),
    title: "NEW CHECKLIST",
    subtitle: "AIRCRAFT / TYPE",
    sections: [
      {
        id: crypto.randomUUID(),
        title: "SECTION 1",
        items: [
          { id: crypto.randomUUID(), left: "Item name", right: "STATUS" }
        ]
      }
    ]
  };

  state.checklists.unshift(newChecklist);
  state.activeChecklistId = newChecklist.id;
  persistAndRender();
}

function duplicateChecklist() {
  const current = getActiveChecklist();
  if (!current) return;

  const cloned = JSON.parse(JSON.stringify(current));
  cloned.id = crypto.randomUUID();
  cloned.title = `${current.title} COPY`;
  cloned.sections = cloned.sections.map(section => ({
    ...section,
    id: crypto.randomUUID(),
    items: section.items.map(item => ({
      ...item,
      id: crypto.randomUUID()
    }))
  }));

  state.checklists.unshift(cloned);
  state.activeChecklistId = cloned.id;
  persistAndRender();
}

function deleteChecklist() {
  const current = getActiveChecklist();
  if (!current) return;

  const ok = window.confirm(`Delete "${current.title}"?`);
  if (!ok) return;

  state.checklists = state.checklists.filter(c => c.id !== current.id);

  if (!state.checklists.length) {
    const demo = demoChecklist();
    state.checklists.push(demo);
    state.activeChecklistId = demo.id;
  } else {
    state.activeChecklistId = state.checklists[0].id;
  }

  persistAndRender();
}

function addSection() {
  const current = getActiveChecklist();
  if (!current) return;

  current.sections.push({
    id: crypto.randomUUID(),
    title: "NEW SECTION",
    items: [
      { id: crypto.randomUUID(), left: "New item", right: "VALUE" }
    ]
  });

  persistAndRender();
}

function loadDemo() {
  const ok = window.confirm("Replace current data with the demo checklist?");
  if (!ok) return;

  const demo = demoChecklist();
  state = {
    activeChecklistId: demo.id,
    checklists: [demo]
  };
  persistAndRender();
}

function renderAll() {
  renderChecklistList();
  renderInputs();
  renderSectionEditors();
  renderPreview();
}

function renderChecklistList() {
  checklistList.innerHTML = "";
  const current = getActiveChecklist();

  state.checklists.forEach(checklist => {
    const item = document.createElement("button");
    item.className = "checklist-item" + (current && checklist.id === current.id ? " active" : "");
    item.type = "button";
    item.innerHTML = `
      <div class="checklist-item-title">${escapeHtml(checklist.title || "Untitled")}</div>
      <div class="checklist-item-subtitle">${escapeHtml(checklist.subtitle || "No subtitle")}</div>
    `;
    item.addEventListener("click", () => {
      state.activeChecklistId = checklist.id;
      persistAndRender();
    });
    checklistList.appendChild(item);
  });
}

function renderInputs() {
  const current = getActiveChecklist();
  if (!current) return;

  checklistTitleInput.value = current.title || "";
  checklistSubtitleInput.value = current.subtitle || "";
}

function renderSectionEditors() {
  sectionsEditor.innerHTML = "";
  const current = getActiveChecklist();

  if (!current || !current.sections.length) {
    sectionsEditor.innerHTML = `<div class="empty-state">No sections yet. Add one to get started.</div>`;
    return;
  }

  const sectionTemplate = document.getElementById("sectionEditorTemplate");
  const itemTemplate = document.getElementById("itemEditorTemplate");

  current.sections.forEach((section, sectionIndex) => {
    const sectionNode = sectionTemplate.content.firstElementChild.cloneNode(true);

    const titleInput = sectionNode.querySelector(".section-title-input");
    const itemsEditor = sectionNode.querySelector(".items-editor");
    const addItemBtn = sectionNode.querySelector(".add-item-btn");
    const deleteSectionBtn = sectionNode.querySelector(".delete-section-btn");
    const moveUpBtn = sectionNode.querySelector(".move-up-btn");
    const moveDownBtn = sectionNode.querySelector(".move-down-btn");

    titleInput.value = section.title || "";
    titleInput.addEventListener("change", (e) => {
      section.title = e.target.value;
      persistAndRender();
    });

    addItemBtn.addEventListener("click", () => {
      section.items.push({
        id: crypto.randomUUID(),
        left: "New item",
        right: "VALUE"
      });
      persistAndRender();
    });

    deleteSectionBtn.addEventListener("click", () => {
      const ok = window.confirm(`Delete section "${section.title}"?`);
      if (!ok) return;
      current.sections.splice(sectionIndex, 1);
      persistAndRender();
    });

    moveUpBtn.addEventListener("click", () => {
      if (sectionIndex === 0) return;
      swap(current.sections, sectionIndex, sectionIndex - 1);
      persistAndRender();
    });

    moveDownBtn.addEventListener("click", () => {
      if (sectionIndex === current.sections.length - 1) return;
      swap(current.sections, sectionIndex, sectionIndex + 1);
      persistAndRender();
    });

    section.items.forEach((item, itemIndex) => {
      const itemNode = itemTemplate.content.firstElementChild.cloneNode(true);

      const leftInput = itemNode.querySelector(".item-left-input");
      const rightInput = itemNode.querySelector(".item-right-input");
      const deleteItemBtn = itemNode.querySelector(".delete-item-btn");
      const moveItemUpBtn = itemNode.querySelector(".move-item-up-btn");
      const moveItemDownBtn = itemNode.querySelector(".move-item-down-btn");

      leftInput.value = item.left || "";
      rightInput.value = item.right || "";

      leftInput.addEventListener("change", (e) => {
        item.left = e.target.value;
        persistAndRender();
      });

      rightInput.addEventListener("change", (e) => {
        item.right = e.target.value;
        persistAndRender();
      });

      deleteItemBtn.addEventListener("click", () => {
        section.items.splice(itemIndex, 1);
        persistAndRender();
      });

      moveItemUpBtn.addEventListener("click", () => {
        if (itemIndex === 0) return;
        swap(section.items, itemIndex, itemIndex - 1);
        persistAndRender();
      });

      moveItemDownBtn.addEventListener("click", () => {
        if (itemIndex === section.items.length - 1) return;
        swap(section.items, itemIndex, itemIndex + 1);
        persistAndRender();
      });

      itemsEditor.appendChild(itemNode);
    });

    sectionsEditor.appendChild(sectionNode);
  });
}

function renderPreview() {
  const current = getActiveChecklist();
  if (!current) return;

  if (document.activeElement !== previewChecklistTitle) {
    previewChecklistTitle.textContent = (current.title || "NORMAL CHECKLIST").toUpperCase();
  }
  if (document.activeElement !== previewChecklistSubtitle) {
    previewChecklistSubtitle.textContent = current.subtitle || "AIRCRAFT / TYPE";
  }

  previewSectionsLeft.innerHTML = "";
  previewSectionsRight.innerHTML = "";

  const sections = current.sections || [];
  const splitIndex = Math.ceil(sections.length / 2);

  const leftSections = sections.slice(0, splitIndex);
  const rightSections = sections.slice(splitIndex);

  leftSections.forEach(section => {
    previewSectionsLeft.appendChild(buildPreviewSection(section));
  });

  rightSections.forEach(section => {
    previewSectionsRight.appendChild(buildPreviewSection(section));
  });
}
function buildPreviewSection(section) {
  const sectionEl = document.createElement("div");
  sectionEl.className = "preview-section";

  const titleEl = document.createElement("div");
  titleEl.className = "preview-section-title";
  titleEl.textContent = section.title || "UNTITLED";

  const itemsEl = document.createElement("div");
  itemsEl.className = "preview-items";

  (section.items || []).forEach(item => {
    const row = document.createElement("div");
    row.className = "preview-row";

    const left = document.createElement("div");
    left.className = "preview-left";
    left.textContent = item.left || "";

    const right = document.createElement("div");
    right.className = "preview-right";
    right.textContent = item.right || "";

    row.appendChild(left);
    row.appendChild(right);
    itemsEl.appendChild(row);
  });

  sectionEl.appendChild(titleEl);
  sectionEl.appendChild(itemsEl);

  return sectionEl;
}

function exportMarkdown() {
  const current = getActiveChecklist();
  if (!current) return;

  let md = `# ${current.title || "Untitled"}\n\n`;
  md += `> ${current.subtitle || ""}\n\n`;

  current.sections.forEach(section => {
    md += `## ${section.title || "Untitled Section"}\n\n`;
    section.items.forEach(item => {
      md += `- ${item.left || ""} ::: ${item.right || ""}\n`;
    });
    md += `\n`;
  });

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeTitle = (current.title || "checklist").replace(/[^\w\-]+/g, "_");
  a.href = url;
  a.download = `${safeTitle}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

function importMarkdown(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const text = String(reader.result || "");
      const parsed = parseMarkdownChecklist(text);

      if (!parsed) {
        alert("Could not parse this Markdown file.");
        return;
      }

      parsed.id = crypto.randomUUID();
      parsed.sections = parsed.sections.map(section => ({
        ...section,
        id: crypto.randomUUID(),
        items: section.items.map(item => ({
          ...item,
          id: crypto.randomUUID()
        }))
      }));

      state.checklists.unshift(parsed);
      state.activeChecklistId = parsed.id;
      persistAndRender();
    } catch (err) {
      console.error(err);
      alert("Import failed.");
    } finally {
      event.target.value = "";
    }
  };

  reader.readAsText(file);
}

function parseMarkdownChecklist(md) {
  const lines = md.split(/\r?\n/);
  let title = "IMPORTED CHECKLIST";
  let subtitle = "";
  const sections = [];
  let currentSection = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("# ")) {
      title = line.slice(2).trim();
      continue;
    }

    if (line.startsWith("> ")) {
      subtitle = line.slice(2).trim();
      continue;
    }

    if (line.startsWith("## ")) {
      currentSection = {
        title: line.slice(3).trim(),
        items: []
      };
      sections.push(currentSection);
      continue;
    }

    if (line.startsWith("- ")) {
      if (!currentSection) {
        currentSection = {
          title: "SECTION",
          items: []
        };
        sections.push(currentSection);
      }

      const body = line.slice(2);
      const parts = body.split(":::");
      currentSection.items.push({
        left: (parts[0] || "").trim(),
        right: (parts[1] || "").trim()
      });
    }
  }

  return {
    title,
    subtitle,
    sections: sections.length
      ? sections
      : [
          {
            title: "SECTION",
            items: [
              { left: "Item", right: "VALUE" }
            ]
          }
        ]
  };
}

function swap(arr, a, b) {
  const temp = arr[a];
  arr[a] = arr[b];
  arr[b] = temp;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return map[m];
  });
}