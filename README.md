# User API

A simple REST API built with TypeScript, Express.js, PostgreSQL, and Prisma.

## Overview

This project is a basic user management API that allows users to be created, retrieved, updated, and deleted.

It was built as a hands-on project to practise backend development with TypeScript and database integration.

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- Prisma ORM

## Features

- Create a user
- Get all users
- Get a user by ID
- Update a user
- Delete a user
- Validate user input
- Handle invalid IDs and missing users

## Project Structure

```text
user-api/
├── migrations/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── controllers/
│   │   └── UserController.ts
│   ├── db/
│   │   └── db.ts
│   ├── prisma/
│   │   ├── contract.d.ts
│   │   └── contract.json
│   ├── routes/
│   │   └── index.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── prisma.config.ts
└── tsconfig.json
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd user-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a template.

Add your PostgreSQL database connection URL and server port.

### 4. Run database migrations

Make sure your PostgreSQL database exists and your `DATABASE_URL` is correctly configured in `.env`.

Run the following command to apply the existing migrations and create the database tables:

```bash
npx prisma db migrate
```

### 5. Start the development server

```bash
npm run dev
```

The server runs on port `5000` by default in the example configuration.

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Create a user |
| GET | `/users` | Get all users |
| GET | `/users/:id` | Get a user by ID |
| PUT | `/users/:id` | Update a user |
| DELETE | `/users/:id` | Delete a user |

## Build

To compile the TypeScript project:

```bash
npm run build
```