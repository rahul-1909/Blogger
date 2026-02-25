# Secure Blog Platform

A full-stack blog platform built with **NestJS** (backend) and **Next.js 15** (frontend), featuring JWT authentication, rate limiting, structured logging, and a clean, modern UI.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Running](#setup--running)
- [API Endpoints](#api-endpoints)
- [Key Design Decisions & Tradeoffs](#key-design-decisions--tradeoffs)
- [What I Would Improve](#what-i-would-improve)
- [Scaling to 1 Million Users](#scaling-to-1-million-users)

---

## Architecture Overview

```
┌──────────────────┐         ┌──────────────────┐         ┌──────────────┐
│   Next.js 15     │  HTTP   │    NestJS API     │  Prisma │  PostgreSQL  │
│   (Frontend)     │ ──────> │    (Backend)      │ ──────> │  (Database)  │
│   Port 3000      │         │    Port 3001      │         │  Port 5432   │
└──────────────────┘         └──────────────────┘         └──────────────┘
```

**Frontend → Backend**: The Next.js frontend communicates with the NestJS backend via a REST API. All protected routes pass a JWT Bearer token in the `Authorization` header.

**Backend → Database**: Prisma ORM generates type-safe queries against PostgreSQL. The schema includes 4 core models: `User`, `Blog`, `Like`, `Comment`.

**Authentication Flow**:
1. User registers/logs in → backend returns `accessToken` (15m) + `refreshToken` (7d)
2. Frontend stores tokens in `localStorage` and attaches `accessToken` to every request
3. Expired tokens can be silently refreshed via the `/auth/refresh` endpoint

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **NestJS** (latest) | Framework — modular, testable, TypeScript-first |
| **Prisma ORM** v6 | Type-safe database access, migrations, schema management |
| **PostgreSQL** | Relational database — ACID, JSON support, proven at scale |
| **Passport.js + JWT** | Authentication strategy — stateless, scalable |
| **bcrypt** (12 rounds) | Password hashing — deliberate slowness deters brute force |
| **@nestjs/throttler** | Rate limiting — 3 configurable tiers |
| **nestjs-pino** | Structured JSON logging — production-grade observability |
| **class-validator** | DTO validation — declarative, automatic pipe integration |

### Frontend
| Technology | Purpose |
|---|---|
| **Next.js 15** (App Router) | React framework — SSR/SSG, file-based routing |
| **TypeScript** (strict) | Type safety across the entire stack |
| **Tailwind CSS** | Utility-first styling — rapid iteration, small bundles |
| **React Context** | Auth state management — lightweight, no extra deps |

---

## Project Structure

```
Rahul 2/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database models (User, Blog, Like, Comment)
│   ├── src/
│   │   ├── main.ts                # Bootstrap, CORS, global pipes
│   │   ├── app.module.ts          # Root module (throttler, logger, config)
│   │   ├── prisma/                # PrismaService (global)
│   │   ├── auth/                  # Register, login, refresh, JWT strategy
│   │   ├── blogs/                 # CRUD for authenticated user's blogs
│   │   ├── public/                # Public feed + blog detail (no auth)
│   │   ├── likes/                 # Like/unlike with unique constraint
│   │   ├── comments/              # Add comment (auth) + list (public)
│   │   └── common/                # Decorators (@CurrentUser, @Public), DTOs
│   ├── .env                       # Environment variables (DO NOT COMMIT)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/                   # Next.js App Router pages
│   │   │   ├── page.tsx           # Landing page
│   │   │   ├── login/             # Login form
│   │   │   ├── register/          # Registration form
│   │   │   ├── dashboard/         # Blog management (CRUD)
│   │   │   ├── feed/              # Public paginated feed
│   │   │   └── blog/[slug]/       # Blog detail + likes + comments
│   │   ├── components/            # Reusable UI components
│   │   ├── lib/api/               # API abstraction layer
│   │   ├── lib/auth/              # AuthContext + Provider
│   │   └── types/                 # Shared TypeScript interfaces
│   ├── .env.local                 # Frontend env (NEXT_PUBLIC_API_URL)
│   └── package.json
└── README.md
```

---

## Setup & Running

### Prerequisites
- **Node.js** >= 18
- **PostgreSQL** running locally (or a remote instance)
- **npm** (comes with Node.js)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
DATABASE_URL="postgresql://user:password@localhost:5432/blogdb?schema=public"
JWT_SECRET="your-jwt-secret-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-min-32-chars"
JWT_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"
PORT=3001
NODE_ENV=development
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 3. Set Up Database

```bash
cd backend

# Create the database tables
npx prisma db push

# Generate Prisma client
npx prisma generate
```

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run start:dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create account (email, password, name) |
| POST | `/auth/login` | No | Returns access + refresh tokens |
| POST | `/auth/refresh` | No | Exchange refresh token for new pair |
| GET | `/auth/profile` | Yes | Current user profile + blog count |

### Blogs (Authenticated)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/blogs` | Yes | Create a new blog |
| GET | `/blogs` | Yes | List user's own blogs |
| GET | `/blogs/:id` | Yes | Get one of user's blogs |
| PATCH | `/blogs/:id` | Yes | Update blog (title, content, published) |
| DELETE | `/blogs/:id` | Yes | Delete blog (ownership enforced) |

### Public
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/feed` | No | Paginated published blogs |
| GET | `/public/blogs/:slug` | No | Full blog by slug |

### Likes
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/blogs/:blogId/like` | Yes | Like a blog |
| DELETE | `/blogs/:blogId/like` | Yes | Unlike a blog |
| GET | `/blogs/:blogId/like/status` | Yes | Check if user liked blog |

### Comments
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/blogs/:blogId/comments` | Yes | Add a comment |
| GET | `/blogs/:blogId/comments` | No | List comments for blog |

---

## Key Design Decisions & Tradeoffs

### 1. NestJS over Express Directly
**Decision**: Used NestJS, which is opinionated and modular.  
**Why**: The module system enforces separation of concerns (auth, blogs, public, likes, comments are fully isolated modules). Dependency injection makes testing straightforward. The decorator-based approach (`@UseGuards`, `@Throttle`, `@Public`) keeps cross-cutting concerns declarative.  
**Tradeoff**: Slightly heavier than raw Express. Worth it for a project of this complexity.

### 2. Prisma over TypeORM / Raw SQL
**Decision**: Prisma ORM with declarative schema.  
**Why**: Type-safe queries generated at build time catch errors before runtime. Schema-as-code means the database is version-controlled. Prisma's `@@unique` constraints and `@@index` directives map directly to the domain (one like per user per blog, fast comment lookups).  
**Tradeoff**: Less control over complex queries vs. raw SQL. Acceptable — our queries are straightforward CRUD + aggregations.

### 3. JWT Stored in localStorage
**Decision**: Access + refresh tokens in `localStorage`.  
**Why**: Simpler than httpOnly cookies for a SPA that calls a separate API origin. Access tokens are short-lived (15m) to limit exposure.  
**Tradeoff**: Vulnerable to XSS. In production, I would use httpOnly secure cookies with SameSite=Strict. For this assessment, the architecture already supports the swap (just move token transport from header to cookie).

### 4. Rate Limiting with Named Tiers
**Decision**: Three rate-limit tiers (short: 3/1s, medium: 20/10s, long: 100/60s) applied per-route.  
**Why**: Auth endpoints (register, login) get aggressive limits to prevent credential stuffing. Public feed gets medium limits. Internal endpoints inherit the long tier from the global guard.  
**Tradeoff**: In-memory throttler resets on restart. Would use Redis-backed throttler in production.

### 5. Slug-Based Blog URLs
**Decision**: Auto-generate URL-friendly slugs from titles, with UUID suffix for uniqueness.  
**Why**: SEO-friendly URLs (`/blog/my-first-post-abc123`) beat ID-based routes. The UUID suffix guarantees uniqueness without a retry loop.  
**Tradeoff**: Slugs don't update when titles change (intentional — prevents link rot).

### 6. Optimistic UI for Likes
**Decision**: Like/unlike updates the UI immediately, rolls back on API failure.  
**Why**: Perceived performance matters. Waiting for a round trip to toggle a heart icon feels sluggish.  
**Tradeoff**: Brief inconsistency if the API fails. The rollback handles this gracefully.

### 7. Structured Logging (Pino)
**Decision**: Pino via `nestjs-pino` with pretty-printing in dev, JSON in production.  
**Why**: Structured logs (JSON) are parseable by log aggregators (ELK, Datadog, CloudWatch). Request correlation IDs come free with pino-http.  
**Tradeoff**: JSON logs are harder to read in the terminal — mitigated by `pino-pretty` in development.

---

## What I Would Improve

Given more time, I would add:

1. **Comprehensive Testing**  
   - Unit tests for all services using Jest + Prisma mocking  
   - E2E tests for critical flows (register → login → create blog → like → comment)  
   - Integration tests with a test database using Docker Compose  

2. **httpOnly Cookie Authentication**  
   - Move token transport from `localStorage` to secure httpOnly cookies  
   - Add CSRF protection via double-submit cookie pattern  

3. **Image Uploads**  
   - Blog cover images and user avatars via S3/Cloudflare R2  
   - Sharp for image processing (resize, WebP conversion)  

4. **Rich Text Editor**  
   - Replace textarea with TipTap or Lexical for rich content  
   - Markdown rendering with syntax highlighting  

5. **Email Verification & Password Reset**  
   - Verification email on registration  
   - "Forgot Password" flow with time-limited tokens  

6. **CI/CD Pipeline**  
   - GitHub Actions: lint → test → build → deploy  
   - Docker multi-stage builds for both services  

7. **API Documentation**  
   - Swagger/OpenAPI via `@nestjs/swagger` decorators  
   - Auto-generated from DTOs  

8. **Caching Layer**  
   - Redis for feed caching (invalidate on publish)  
   - Cache-Control headers for public endpoints  

---

## Scaling to 1 Million Users

### Database Layer
- **Read Replicas**: Route all read queries (feed, blog detail, comments) to PostgreSQL read replicas. Prisma supports this via the `datasourceUrl` override.
- **Connection Pooling**: Use PgBouncer in transaction mode. Prisma's connection limit (default 5) is too low for 1M users — PgBouncer multiplexes thousands of app connections onto ~50 DB connections.
- **Indexing**: Already have indexes on `Blog.slug`, `Like.[userId,blogId]`, `Comment.blogId+createdAt`. Would add partial indexes for `Blog.published=true` queries.
- **Partitioning**: Partition the Comments table by `createdAt` (monthly) once it exceeds ~100M rows.

### Caching
- **Redis**: Cache hot paths — feed (TTL 30s), individual blog (TTL 60s), like counts (TTL 10s). Use cache-aside pattern with invalidation on writes.
- **CDN**: Put Cloudflare/CloudFront in front of the frontend. API responses for public endpoints get `Cache-Control: public, max-age=30`.

### Application Layer
- **Horizontal Scaling**: NestJS is stateless (JWT, no sessions). Deploy N replicas behind a load balancer (ALB/nginx). Health check endpoint at `/health`.
- **Rate Limiting with Redis**: Replace in-memory throttler with `@nestjs/throttler` Redis storage so limits are shared across instances.
- **Background Jobs**: Move heavy operations (email sending, image processing, feed generation) to a job queue (BullMQ + Redis).

### Infrastructure
- **Container Orchestration**: Kubernetes or ECS for auto-scaling based on CPU/request count.
- **Database**: Managed PostgreSQL (AWS RDS, Azure Flexible Server) with automated backups, point-in-time recovery, and failover.
- **Observability**: Prometheus + Grafana for metrics, Pino logs to ELK/Loki, distributed tracing with OpenTelemetry.

### Architecture Evolution
At true 1M+ concurrent users, I would consider:
- **CQRS**: Separate read/write models. Writes go to PostgreSQL, reads are materialized into Redis/Elasticsearch.
- **Event-Driven**: Publish domain events (BlogPublished, BlogLiked, CommentAdded) to a message broker (Kafka/SQS). Consumers update caches, send notifications, update counters.
- **Microservices**: Split auth, blogs, likes, and comments into independent services with their own databases if teams/load demand it. Keep a monolith as long as possible — premature splitting adds operational complexity.

---

## Environment Variables Reference

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | — | PostgreSQL connection string |
| `JWT_SECRET` | — | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | — | Secret for signing refresh tokens |
| `JWT_EXPIRATION` | `15m` | Access token TTL |
| `JWT_REFRESH_EXPIRATION` | `7d` | Refresh token TTL |
| `PORT` | `3001` | Backend server port |
| `NODE_ENV` | `development` | Environment (development/production) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Backend URL for frontend |

---

*Built as a Rival Assessment submission — Secure Blog Platform*
