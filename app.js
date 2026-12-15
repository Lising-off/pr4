const library = new Library({ books, users, loans });
const state = {
  query: "",
  genre: "",
  sortKey: null,
  sortDir: 1
};

const yearSpan = document.querySelector("#year");
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

const authBox = document.querySelector("#auth");
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const actionMessage = document.querySelector("#action-message");
const addForm = document.querySelector("#add-form");
const addError = document.querySelector("#add-error");

function showMessage(text) {
  if (!actionMessage) return;
  if (!text) {
    actionMessage.classList.add("hidden");
    actionMessage.textContent = "";
    return;
  }
  actionMessage.textContent = text;
  actionMessage.classList.remove("hidden");
}

function renderAuth() {
  if (!authBox) return;
  authBox.replaceChildren();
  const span = document.createElement("span");
  if (library.currentUser) {
    span.innerHTML = `Здравствуйте, <b>${library.currentUser.name}</b>!`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Выйти";
    btn.addEventListener("click", () => {
      library.logout();
      renderAuth();
      refresh();
      showMessage("");
    });
    authBox.append(span, btn);
  } else {
    span.textContent = "Вы не авторизованы";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Войти";
    btn.addEventListener("click", () => {
      loginForm.classList.toggle("hidden");
    });
    authBox.append(span, btn);
  }
}

function createRow(book) {
  const tr = document.createElement("tr");
  tr.dataset.id = book.id;
  tr.dataset.available = book.available;

  const tdId = document.createElement("td");
  tdId.textContent = book.id;

  const tdTitle = document.createElement("td");
  tdTitle.textContent = book.title;

  const tdAuthor = document.createElement("td");
  tdAuthor.textContent = book.author;

  const tdYear = document.createElement("td");
  tdYear.textContent = book.year;

  const tdGenre = document.createElement("td");
  tdGenre.textContent = book.genre;

  const tdRating = document.createElement("td");
  const fullStars = Math.round(book.rating);
  tdRating.textContent = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
  tdRating.dataset.value = book.rating;
  if (book.rating >= 4.7) tdRating.classList.add("top");

  const tdAction = document.createElement("td");
  const btn = document.createElement("button");
  btn.className = "take";
  btn.type = "button";
  btn.dataset.id = book.id;
  btn.disabled = !book.available;
  btn.textContent = book.available ? "Взять" : "Выдана";
  btn.setAttribute("title", book.available ? "Взять книгу" : "Книга выдана");

  tdAction.append(btn);
  tr.append(tdId, tdTitle, tdAuthor, tdYear, tdGenre, tdRating, tdAction);
  return tr;
}

function renderCatalog(list) {
  const catalogBody = document.querySelector("#catalog tbody");
  if (!catalogBody) return;

  if (list.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 7;
    emptyCell.textContent = "Книги не найдены";
    emptyRow.append(emptyCell);
    catalogBody.replaceChildren(emptyRow);
    return;
  }
  const rows = list.map(book => createRow(book));
  catalogBody.replaceChildren(...rows);
}

function renderMyBooks() {
  const list = document.querySelector("#my-list");
  if (!list) return;

  if (!library.currentUser) {
    const li = document.createElement("li");
    li.textContent = "Войдите, чтобы увидеть свои книги";
    list.replaceChildren(li);
    return;
  }

  const active = library.getActiveLoans(library.currentUser.id);
  if (active.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Нет книг на руках";
    list.replaceChildren(li);
    return;
  }

  const tpl = document.querySelector("#my-book-tpl");
  const items = active.map(loan => {
    const book = books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = loan.id;

    const titleSpan = document.createElement("span");
    titleSpan.textContent = `${book ? book.title : "Неизвестная книга"} — взята ${loan.takenAt}`;
    li.append(titleSpan);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Вернуть";
    btn.addEventListener("click", () => {
      try {
        library.returnBook(loan.id);
        refresh();
        showMessage("Книга возвращена");
      } catch (e) {
        showMessage(e.message);
      }
    });

    const select = document.createElement("select");
    for (let i = 1; i <= 5; i++) {
      const opt = document.createElement("option");
      opt.value = i;
      opt.textContent = i;
      select.append(opt);
    }
    const rateBtn = document.createElement("button");
    rateBtn.type = "button";
    rateBtn.textContent = "Оценить";
    rateBtn.addEventListener("click", () => {
      try {
        library.rateLoan(loan.id, select.value);
        refresh();
        showMessage("Оценка сохранена");
      } catch (e) {
        showMessage(e.message);
      }
    });

    li.append(btn, select, rateBtn);
    return li;
  });

  list.replaceChildren(...items);
}

function renderHistory() {
  const historyList = document.querySelector("#history");
  if (!historyList) return;

  if (!library.currentUser) {
    const li = document.createElement("li");
    li.textContent = "Войдите, чтобы увидеть историю";
    historyList.replaceChildren(li);
    return;
  }

  const returned = library.getHistory(library.currentUser.id);
  if (returned.length === 0) {
    const li = document.createElement("li");
    li.textContent = "История пуста";
    historyList.replaceChildren(li);
    return;
  }

  const items = returned.map(loan => {
    const book = books.find(b => b.id === loan.bookId);
    const starsCount = loan.rating || 0;
    const stars = "★".repeat(starsCount) + "☆".repeat(5 - starsCount);

    const li = document.createElement("li");
    li.textContent = `${book ? book.title : "Неизвестная книга"} — ${stars}`;
    return li;
  });

  historyList.replaceChildren(...items);
}

function refresh() {
  const list = library.find(state);
  renderCatalog(list);
  renderMyBooks();
  renderHistory();
}

const catalogBody = document.querySelector("#catalog tbody");
if (catalogBody) {
  catalogBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button.take");
    if (!btn) return;
    const bookId = Number(btn.dataset.id);
    try {
      library.takeBook(bookId);
      refresh();
      showMessage("Книга взята");
    } catch (err) {
      showMessage(err.message);
    }
  });
}

const thead = document.querySelector("#catalog thead");
if (thead) {
  thead.addEventListener("click", (e) => {
    const th = e.target.closest("th[data-sort]");
    if (!th) return;
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir = -state.sortDir;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
}

const searchInput = document.querySelector("#q");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    refresh();
  });
}

const genreSelect = document.querySelector("#genre-filter");
if (genreSelect) {
  genreSelect.addEventListener("change", (e) => {
    state.genre = e.target.value;
    refresh();
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loginError.textContent = "";
    const formData = Object.fromEntries(new FormData(loginForm));
    try {
      library.login(formData.login, formData.password);
      loginForm.reset();
      loginForm.classList.add("hidden");
      renderAuth();
      refresh();
      showMessage("");
    } catch (err) {
      loginError.textContent = err.message;
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && loginForm && !loginForm.classList.contains("hidden")) {
    loginForm.classList.add("hidden");
    loginError.textContent = "";
  }
});

if (addForm) {
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addError.textContent = "";
    const formData = Object.fromEntries(new FormData(addForm));
    try {
      library.addBook(formData);
      addForm.reset();
      refresh();
      showMessage("Книга добавлена");
    } catch (err) {
      addError.textContent = err.message;
    }
  });
}

renderAuth();
refresh();