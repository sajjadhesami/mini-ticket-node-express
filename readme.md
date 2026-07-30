# Mini-Ticket

A simple CRUD ticket management system built with **Node.js**, **Express 5** and **SQLite**. Users can register, log in, create tickets and discuss them in threads; employees can additionally edit and delete tickets. A lightweight vanilla-JS frontend is served from the `web/` folder.

![Home page](screenshots/shot-index.png)

## Features

- **Session-based authentication** with `express-session` and `bcrypt` password hashing
- **Role-based access control** — regular users vs. employees (`Is_employee` flag)
  - Any logged-in user can view tickets, create tickets and post thread messages
  - Only employees can update (`PATCH`) or delete tickets
  - Only a logged-in employee can register another employee
- **Ticket threads** — per-ticket conversation messages with author and timestamp
- **SQLite persistence** (`tickets.db`) with automatic schema creation and migrations on startup
- **Static frontend** (plain HTML/CSS/JS) served by Express

## Screenshots

| Page | Preview |
| --- | --- |
| Login (with employee option) | ![Login](screenshots/shot-login.png) |
| Login form | ![Login form](screenshots/shot-tickets2.png) |
| Register (with employee option) | ![Register](screenshots/shot-tickets.png) |
| Ticket detail with thread | ![Thread](screenshots/shot-list.png) |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js (CommonJS) |
| Web framework | Express ^5.2.1 |
| Sessions | express-session ^1.19.0 |
| Password hashing | bcrypt ^6.0.0 |
| Database | sqlite3 ^6.0.1 (file: `tickets.db`) |
| Frontend | Static HTML/CSS/vanilla JS in `web/` |

## Getting Started

```powershell
# Install dependencies
npm install

# Start the server
node app.js
```

The server listens on **http://localhost:3000**. The database file `tickets.db` is created automatically, along with a seeded employee account:

- Username: `Employee1`
- Password: `Password1`

## API Endpoints

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/about` | — | Project description |
| GET | `/me` | — | Current session info (`logged_in`, `userID`, `employee`) |
| POST | `/register` | —* | Register a user (`username`, `password`, `email`, optional `employee`) |
| POST | `/login` | — | Log in with `username` and `password` |
| POST | `/logout` | User | Destroy the current session |
| GET | `/tickets` | User | List all tickets |
| GET | `/tickets/:id` | User | Get a single ticket |
| POST | `/tickets` | User | Create a ticket (`title`, `status`, `description`) |
| PATCH | `/tickets/:id` | Employee | Update a ticket's status, title and description |
| DELETE | `/tickets/:id` | Employee | Delete a ticket |
| GET | `/thread/:id` | User | Get the message thread for a ticket |
| POST | `/thread` | User | Add a message to a ticket thread (`ticketID`, `message`) |

\* Registering with `"employee": true` requires being logged in as an employee.

Sample requests for all endpoints are available in [`requests.http`](requests.http) (usable with the VS Code REST Client extension).

## Database Schema

- **Users** — `User_ID`, `User_name` (unique), `User_password` (bcrypt hash), `User_email` (unique), `Is_employee` (0/1)
- **Tickets** — `ID`, `Status`, `Title`, `Description`, `User_ID` → `Users`
- **TicketThread** — `ID`, `Ticket_ID` → `Tickets`, `User_ID` → `Users`, `Message`, `Created_at`

Startup migrations in [`database.js`](database.js) merge the legacy `Employee` table into `Users` and replace the old `EmployeeTicket` join table with `TicketThread`.

## Project Structure

```
mini-ticket-node-express/
├── app.js          # Express app, routes and auth middleware
├── database.js     # SQLite connection, schema, migrations and queries
├── requests.http   # REST Client sample requests
├── screenshots/    # README screenshots
├── tickets.db      # SQLite database (created at runtime)
└── web/            # Static frontend (index, login, register, tickets, new ticket)
```
