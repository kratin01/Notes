const list = document.querySelector("main");
const statusLine = document.querySelector("#status");
const key = "notes.markdown.v1";
let writable = true;

function save() {
  if (!writable) return;
  try {
    const notes = Array.from(list.querySelectorAll("textarea"), t => t.value);
    localStorage.setItem(key, JSON.stringify(notes));
    statusLine.textContent = "Saved in this browser";
  } catch { statusLine.textContent = "Unable to save. Copy your notes before closing."; }
}

function insert(value, editing) {
  const card = document.querySelector("template").content.firstElementChild.cloneNode(true);
  const field = card.querySelector("textarea");
  const view = card.querySelector(".preview");
  const edit = card.querySelector(".edit");
  const remove = card.querySelector(".del");
  field.value = value;

  function switchMode(editing) {
    if (!editing) {
      if (window.marked && window.DOMPurify) {
        view.innerHTML = DOMPurify.sanitize(marked.parse(field.value), {
          ALLOWED_TAGS: ["h1","h2","h3","h4","p","br","ol","ul","li","strong","em","code","pre","del","blockquote","hr","a","table","thead","tbody","tr","th","td"],
          ALLOWED_ATTR: ["href","title"]
        });
      } else view.textContent = field.value;
    }
    field.hidden = !editing;
    view.hidden = editing;
    edit.textContent = editing ? "Preview" : "Edit";
    if (editing) field.focus();
  }

  edit.addEventListener("click", () => switchMode(field.hidden));
  remove.addEventListener("click", () => {
    if (field.value && !confirm("Delete this note?")) return;
    card.remove();
    save();
  });
  field.addEventListener("input", save);
  if (editing) list.prepend(card);
  else list.append(card);
  switchMode(editing || !value);
}

document.querySelector("#add").addEventListener("click", () => insert("", true));
try {
  const notes = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(notes) || notes.some(n => typeof n !== "string")) throw new Error();
  notes.forEach(note => insert(note, false));
} catch {
  writable = false;
  statusLine.textContent = "Cannot open saved notes. Changes will only last for this visit.";
}
