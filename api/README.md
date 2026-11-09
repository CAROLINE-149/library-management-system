# Library Management System

A library management system with a NestJS API and a PostgreSQL database managed through Prisma.

## Tech Stack
- NestJS (TypeScript)
- Prisma ORM
- PostgreSQL (hosted on Supabase)

## Getting Started

### Prerequisites
- Node.js 18+
- A PostgreSQL database (hosted)

### Setup
```bash
cd api
npm install
cp .env.example .env     # then put your real DATABASE_URL in .env
npx prisma migrate dev   # create the tables
npx prisma db seed       # insert sample genres and books
npm run start:dev
```

### Environment Variables
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (see `api/.env.example`) |

## Data Model
- **User**: has a `role` (`PATRON` or `LIBRARIAN`)
- **Genre**: a category that groups books
- **Book**: belongs to one Genre via `genreId`
- **Review** *(stretch)*: a user's rating and comment on a book

## Schema Decisions

### Why Book references Genre instead of embedding it
- Many books share one genre, so embedding would duplicate the genre data on every book.
- Renaming a genre means updating one row, not every book.
- The foreign key means a book cannot point to a genre that doesn't exist.
- Genre can be queried on its own and can gain fields later (description, slug).
- Tradeoff: reading a book with its genre needs a join (`include: { genre: true }`), which the `genreId` index keeps cheap.

### Why Role is an enum
The database only accepts `PATRON` or `LIBRARIAN`, which prevents typos and makes permission checks type-safe.

### Other choices
- `isbn` is `@unique` to prevent duplicate books.
- `@@index([genreId])` speeds up "books in genre X" queries.
- `@@unique([bookId, userId])` on Review allows one review per user per book.

## Prisma vs. a Document Database *(stretch)*
One thing that felt different: <write your own observation here>.

## Useful Commands
| Command | Purpose |
|---|---|
| `npx prisma migrate dev` | Apply schema changes |
| `npx prisma db seed` | Seed the database |
| `npx prisma studio` | Browse the data in a UI |