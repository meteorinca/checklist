let checklists = JSON.parse(localStorage.getItem('moeing_checklists')) || [
    { id: Date.now(), title: "737-800 NORMAL", sections: [{ title: "PREFLIGHT", items: [{ label: "Oxygen", value: "TESTED, 100%" }] }] }
];
let activeId = checklists[0]?.id;

const listEl = document.getElementById('checklist-list');
const canvasEl = document.getElementById('sections-container');
const titleDisplay = document.getElementById('checklist-title-display');

// --- Initialization ---
function init() {
    renderSidebar();
    renderEditor();
}

// --- Rendering ---
function renderSidebar() {
    listEl.innerHTML = '';
    checklists.forEach(c => {
        const li = document.createElement('li');
        li.textContent = c.title;
        if (c.id === activeId) li.className = 'active';
        li.onclick = () => { activeId = c.id; renderSidebar(); renderEditor(); };
        listEl.appendChild(li);
    });
}

function renderEditor() {
    const checklist = checklists.find(c => c.id === activeId);
    if (!checklist) {
        canvasEl.innerHTML = "<h2>Select or create a checklist</h2>";
        return;
    }

    titleDisplay.textContent = checklist.title;
    canvasEl.innerHTML = '';

    checklist.sections.forEach((section, sIdx) => {
        const sDiv = document.createElement('div');
        sDiv.className = 'section-wrapper';
        sDiv.innerHTML = `
            <div class="section-header" contenteditable="true" onblur="updateData()">${section.title}</div>
            <div class="items-container"></div>
            <button class="no-print" onclick="addItem(${sIdx})">+ Item</button>
            <button class="no-print btn-danger" style="padding: 2px 5px" onclick="deleteSection(${sIdx})">X</button>
        `;

        const itemsCont = sDiv.querySelector('.items-container');
        section.items.forEach((item, iIdx) => {
            const iDiv = document.createElement('div');
            iDiv.className = 'checklist-item';
            iDiv.innerHTML = `
                <div class="item-label" contenteditable="true" onblur="updateData()">${item.label}</div>
                <div class="item-value" contenteditable="true" onblur="updateData()">${item.value}</div>
                <button class="no-print" onclick="deleteItem(${sIdx}, ${iIdx})">x</button>
            `;
            itemsCont.appendChild(iDiv);
        });
        canvasEl.appendChild(sDiv);
    });
}

// --- Data Operations ---
function updateData() {
    const checklist = checklists.find(c => c.id === activeId);
    checklist.title = titleDisplay.textContent;
    
    const sectionNodes = document.querySelectorAll('.section-wrapper');
    checklist.sections = Array.from(sectionNodes).map(sNode => {
        const title = sNode.querySelector('.section-header').textContent;
        const items = Array.from(sNode.querySelectorAll('.checklist-item')).map(iNode => ({
            label: iNode.querySelector('.item-label').textContent,
            value: iNode.querySelector('.item-value').textContent
        }));
        return { title, items };
    });
    save();
}

function save() {
    localStorage.setItem('moeing_checklists', JSON.stringify(checklists));
    renderSidebar();
}

// --- Actions ---
document.getElementById('add-checklist-btn').onclick = () => {
    const newCl = { id: Date.now(), title: "NEW CHECKLIST", sections: [] };
    checklists.push(newCl);
    activeId = newCl.id;
    save();
    renderEditor();
};

window.addItem = (sIdx) => {
    checklists.find(c => c.id === activeId).sections[sIdx].items.push({ label: "Item", value: "SET" });
    save();
    renderEditor();
};

document.getElementById('add-section-btn').onclick = () => {
    checklists.find(c => c.id === activeId).sections.push({ title: "NEW SECTION", items: [] });
    save();
    renderEditor();
};

window.deleteItem = (sIdx, iIdx) => {
    checklists.find(c => c.id === activeId).sections[sIdx].items.splice(iIdx, 1);
    save();
    renderEditor();
};

window.deleteSection = (sIdx) => {
    checklists.find(c => c.id === activeId).sections.splice(sIdx, 1);
    save();
    renderEditor();
};

document.getElementById('print-btn').onclick = () => window.print();

// --- Markdown Export ---
document.getElementById('export-btn').onclick = () => {
    const checklist = checklists.find(c => c.id === activeId);
    let md = `# ${checklist.title}\n\n`;
    checklist.sections.forEach(s => {
        md += `## ${s.title}\n`;
        s.items.forEach(i => md += `- ${i.label}: **${i.value}**\n`);
        md += `\n`;
    });
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${checklist.title}.md`;
    a.click();
};

init();