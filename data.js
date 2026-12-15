const users = [
  { id: 1, name: "Анна", login: "anna", password: "123" },
  { id: 2, name: "Иван", login: "ivan", password: "123" },
  { id: 3, name: "Мария", login: "maria", password: "123" }
];

const books = [
  { id: 1, title: "Война и мир", author: "Л. Толстой", year: 1869, genre: "Роман", rating: 4.8, available: true },
  { id: 2, title: "Собачье сердце", author: "М. Булгаков", year: 1925, genre: "Повесть", rating: 4.6, available: true },
  { id: 3, title: "Преступление и наказание", author: "Ф. Достоевский", year: 1866, genre: "Роман", rating: 4.9, available: false },
  { id: 4, title: "Мастер и Маргарита", author: "М. Булгаков", year: 1967, genre: "Роман", rating: 4.9, available: true },
  { id: 5, title: "Дюна", author: "Ф. Герберт", year: 1965, genre: "Фантастика", rating: 4.7, available: true },
  { id: 6, title: "1984", author: "Дж. Оруэлл", year: 1949, genre: "Антиутопия", rating: 4.2, available: false }
];

const loans = [
  { id: 1, userId: 1, bookId: 1, takenAt: "2026-10-01", returnedAt: "2026-10-10", rating: 5 },
  { id: 2, userId: 1, bookId: 2, takenAt: "2026-10-15", returnedAt: "2026-10-25", rating: 4 },
  { id: 3, userId: 1, bookId: 4, takenAt: "2026-11-02", returnedAt: null, rating: null },
  { id: 4, userId: 1, bookId: 5, takenAt: "2026-11-05", returnedAt: null, rating: null },
  { id: 5, userId: 2, bookId: 3, takenAt: "2026-11-01", returnedAt: null, rating: null }
];
