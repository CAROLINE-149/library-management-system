import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();

const genres = ['Fiction', 'Science Fiction', 'History', 'Technology'];

const books = [
  // Fiction
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', year: 1960, genre: 'Fiction' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', year: 1813, genre: 'Fiction' },
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', year: 1958, genre: 'Fiction' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', year: 1925, genre: 'Fiction' },
  // Science Fiction
  { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', year: 1965, genre: 'Science Fiction' },
  { title: 'Neuromancer', author: 'William Gibson', isbn: '9780441569595', year: 1984, genre: 'Science Fiction' },
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '9780441478125', year: 1969, genre: 'Science Fiction' },
  { title: 'Foundation', author: 'Isaac Asimov', isbn: '9780553293357', year: 1951, genre: 'Science Fiction' },
  // History
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316110', year: 2011, genre: 'History' },
  { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '9780393317558', year: 1997, genre: 'History' },
  { title: 'The Rise and Fall of the Third Reich', author: 'William L. Shirer', isbn: '9781451651683', year: 1960, genre: 'History' },
  { title: 'A People’s History of the United States', author: 'Howard Zinn', isbn: '9780062397348', year: 1980, genre: 'History' },
  // Technology
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', year: 2008, genre: 'Technology' },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', isbn: '9780135957059', year: 1999, genre: 'Technology' },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '9781449373320', year: 2017, genre: 'Technology' },
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen et al.', isbn: '9780262046305', year: 2022, genre: 'Technology' },
];

async function main() {
  const genreIds: Record<string, number> = {};
  for (const name of genres) {
    const g = await prisma.genre.upsert({ where: { name }, update: {}, create: { name } });
    genreIds[name] = g.id;
  }

  for (const b of books) {
    await prisma.book.upsert({
      where: { isbn: b.isbn },
      update: {},
      create: {
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        publishedYear: b.year,
        copiesTotal: 3,
        genreId: genreIds[b.genre],
      },
    });
  }
  console.log(`Seeded ${genres.length} genres and ${books.length} books`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

await prisma.user.upsert({
  where: { email: 'librarian@library.com' },
  update: {},
  create: {
    name: 'Head Librarian',
    email: 'librarian@library.com',
    password: await bcrypt.hash('librarian123', 10),
    role: 'LIBRARIAN',
  },
});  

for (const s of [
  { name: 'Study Room 1', capacity: 4 },
  { name: 'Study Room 2', capacity: 6 },
  { name: 'Computer Lab', capacity: 20 },
  { name: 'Meeting Room', capacity: 10 },
]) {
  await prisma.space.upsert({ where: { name: s.name }, update: {}, create: s });
}