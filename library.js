class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  login(login, password) {
    const user = this.users.find(u => u.login === login && u.password === password);
    if (!user) {
      throw new Error("Неверный логин или пароль");
    }
    this.currentUser = user;
    return user;
  }

  logout() {
    this.currentUser = null;
  }

  find({ query = "", genre = "", sortKey = null, sortDir = 1 } = {}) {
    const q = query.trim().toLowerCase();
    let result = this.books.filter(book => {
      const matchesQuery = !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      const matchesGenre = !genre || book.genre === genre;
      return matchesQuery && matchesGenre;
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];
        let cmp = 0;
        if (typeof valA === "string" && typeof valB === "string") {
          cmp = valA.localeCompare(valB, "ru");
        } else {
          cmp = valA - valB;
        }
        return cmp * sortDir;
      });
    }

    return result;
  }

  takeBook(bookId) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы взять книгу");
    }
    const book = this.books.find(b => b.id === bookId);
    if (!book) {
      throw new Error("Книга не найдена");
    }
    if (!book.available) {
      throw new Error("Книга уже выдана");
    }

    const maxId = this.loans.length ? Math.max(...this.loans.map(l => l.id)) : 0;
    const newLoan = {
      id: maxId + 1,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    };
    this.loans.push(newLoan);
    book.available = false;
    return newLoan;
  }

  addBook(data) {
    const title = String(data.title || "").trim();
    const author = String(data.author || "").trim();
    const year = Number(data.year);
    const genre = String(data.genre || "").trim();
    const rating = Number(data.rating);

    const allowedGenres = ["Роман", "Повесть", "Фантастика", "Антиутопия"];

    if (title.length < 2) {
      throw new Error("Название должно быть не короче 2 символов");
    }
    if (!author) {
      throw new Error("Автор не может быть пустым");
    }
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Год должен быть целым числом от 1450 до 2026");
    }
    if (!allowedGenres.includes(genre)) {
      throw new Error("Недопустимый жанр");
    }

    const maxId = this.books.length ? Math.max(...this.books.map(b => b.id)) : 0;
    const newBook = {
      id: maxId + 1,
      title,
      author,
      year,
      genre,
      rating: Number.isFinite(rating) ? rating : 0,
      available: true
    };
    this.books.push(newBook);
    return newBook;
  }

  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && !l.returnedAt);
  }

  getHistory(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt);
  }

  returnBook(loanId) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) {
      throw new Error("Выдача не найдена");
    }
    if (loan.returnedAt) {
      throw new Error("Книга уже возвращена");
    }
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(b => b.id === loan.bookId);
    if (book) {
      book.available = true;
    }
    return loan;
  }

  rateLoan(loanId, rating) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) {
      throw new Error("Выдача не найдена");
    }
    if (!loan.returnedAt) {
      throw new Error("Сначала верните книгу");
    }
    const num = Number(rating);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      throw new Error("Оценка должна быть целым числом от 1 до 5");
    }
    loan.rating = num;
    return loan;
  }
}  