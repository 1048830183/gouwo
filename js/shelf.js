// ===== shelf.js 书架模块 =====
let books = [];
let currentBookId = null;

function loadBooks(){
  books = lsGet(LS_KEY, []);
  renderShelf();
}
function saveBooks(){
  lsSet(LS_KEY, books);
}
function renderShelf(){
  const grid = $("#shelfGrid");
  const countEl = $("#shelfCount");
  countEl.textContent = books.length + "本";
  grid.innerHTML = "";
  books.forEach(bk=>{
    const card = document.createElement("div");
    card.className = "book-card";
    card.innerHTML = `
      <div class="book-cover">${esc(bk.title.slice(0,1))}</div>
      <div class="book-info">
        <div class="book-title" title="${esc(bk.title)}">${esc(bk.title)}</div>
        <div class="book-meta">${bk.chars || 0}字</div>
        <button class="book-del" data-id="${esc(bk.id)}">删除</button>
      </div>
    `;
    card.querySelector(".book-cover").onclick = ()=>openBook(bk.id);
    card.querySelector(".book-del").onclick = (e)=>{
      e.stopPropagation();
      if(!confirm("确定删除这本书？")) return;
      books = books.filter(x=>x.id!==bk.id);
      saveBooks();
      renderShelf();
    };
    grid.appendChild(card);
  })
}
function newBook(title, content=""){
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
  const bk = {
    id,
    title,
    content,
    chars: content.length,
    progress: 0,
    images: []
  };
  books.unshift(bk);
  saveBooks();
  renderShelf();
  return id;
}
function openBook(id){
  const bk = books.find(x=>x.id===id);
  if(!bk) return;
  currentBookId = id;
  $("#shelfView").classList.remove("show");
  $("#readerView").classList.add("show");
  renderBookContent(bk);
}
function backToShelf(){
  $("#readerView").classList.remove("show");
  $("#shelfView").classList.add("show");
  currentBookId = null;
}
function getCurrentBook(){
  return books.find(x=>x.id===currentBookId);
}
function updateCurrentBook(partial){
  const bk = getCurrentBook();
  if(!bk) return;
  Object.assign(bk, partial);
  saveBooks();
}
