# NextStep

NextStep tracks internship applications and answers one question: **what do I need to do today?**

I have applied to more than 100 internships this year. A plain list did not stop me from missing assessment deadlines or forgetting to follow up, so this app works out the urgent ones and puts them at the top.

![Home page with the Do today panel above the list of applications](docs/home.png)

| Checking the form | On a phone |
|---|---|
| ![Form showing an error beside each wrong field](docs/form.jpg) | <img src="docs/phone.jpg" alt="Phone layout" width="240"> |

All companies in the screenshots are made up.

## Features

- **Do today** panel, most urgent first:
  - a deadline that is late, due today, or due within 3 days
  - an application with no news for 7 days, which needs a follow-up
- Add, edit and delete applications, or change the status straight from the list
- Filter by status, and search by company or role
- Download the list you are looking at as a CSV file that opens in Excel
- The server checks every field, and the form shows each error beside its field
- Works on phones and with a keyboard

## Technologies

MongoDB with Mongoose, Express 5, React 19 with Vite, Node.js. Tests use Node's built-in test runner and Supertest.

## How it fits together

```
React (client)  ->  Express API (server)  ->  MongoDB
```

```
client/src
  App.jsx                 holds the data and loads it again after every change
  api.js                  the only file that talks to the server
  format.js               turns data into readable text
  components/             TodayPanel, Filters, ApplicationList, ApplicationForm
server/src
  index.js, app.js        start the server, set up Express
  routes/                 which address runs which function
  controllers/            reads the request, uses the database, sends the answer
  models/Application.js   the shape of an application and its rules
  utils/nextAction.js     decides what needs doing today
  middleware/errors.js    turns every error into a clear JSON reply
```

| Method | Address | What it does |
|---|---|---|
| GET | `/api/applications?status=&search=` | List, with optional filters |
| POST | `/api/applications` | Add one |
| GET, PATCH, DELETE | `/api/applications/:id` | Read, change or delete one |
| POST | `/api/applications/:id/follow-up` | Record a follow-up and restart the 7-day count |
| GET | `/api/applications/summary?today=YYYY-MM-DD` | Number per status, and today's actions |

Two decisions worth knowing:

- **Deadlines are stored as text like `2026-12-14`.** A deadline is a calendar day, so this stops it moving to another day in a different time zone.
- **The "what to do today" rules are one plain function.** It needs no database, so it is easy to test.

## Run it

You need Node.js 22 or newer, and MongoDB running on your computer (or a MongoDB Atlas address).

```bash
# 1. Server
cd server
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run seed             # optional: adds made-up examples to an empty database
npm run dev              # http://localhost:5000

# 2. Client, in a second terminal
cd client
npm install
npm run dev              # http://localhost:5173
```

## Tests

```bash
cd server
npm test
```

12 tests cover the date rules and the API, including wrong input, searching with special characters, and unknown ids. They use a separate `nextstep_test` database and refuse to run on any other.

Adding, editing, following up, searching, filtering, deleting and the CSV download were also checked in the browser with Claude Code, on desktop and phone sizes.

## Known limitations

- There are no user accounts, so it is meant to run on your own computer.
- The list loads everything at once. Hundreds are fine, but thousands would need pages.
- Reminders only show in the app. It does not send emails.
- The React screens were checked in a browser and have no automatic tests.

## AI development experience

The first version was built with Claude Code, Anthropic's coding assistant.

### Where I used Code0

I ran these in the Code0 VS Code extension (CodeZero), on a free OpenRouter model. I used Claude Code to compare its answers with the source files.

| Task | How Code0 helped | How the answer was checked | Result |
|---|---|---|---|
| Trace the "I followed up" button from the click to the database | Named each file and function in order, from `TodayPanel.jsx` to `application.save()` | Claude Code compared every step with the source | The path was right. It gave the wrong line for `todayString` (3 instead of 11) and left out the `refresh()` that reloads the list after saving. A second question to Code0 gave both correctly. |
| Decide what to do about the status list being in both client and server | Compared four options and recommended one shared file | Claude Code worked out where its example imports would point | The idea is sound, but its example imports point to two different folders (`client/src/shared` and `server/shared`), so they would not work as written. No code was changed. |
| Add the "Download CSV" button | Wrote the feature in `App.jsx` and `format.js`, with correct quoting for commas, quotes and line breaks | Claude Code clicked the button in the browser, with and without a filter, using a company name with commas, quotes and Tamil text | It worked, with four gaps, which Claude Code then fixed: the buttons overflowed on phones and sat in the wrong place on wide screens, the file had no marker telling Excel it is UTF-8, text starting with `=` could run as a formula, and the button was active with an empty list. Code0's version and the fixes are separate commits. |
