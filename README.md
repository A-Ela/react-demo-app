<div align="center">

# React Demo App

**Phone login · searchable user list · detail pages**
A small, well-tested React app built with hooks, Context and the public JSONPlaceholder API.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-29-C21325?logo=jest&logoColor=white)
![Tests](https://img.shields.io/badge/tests-232%20passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)
![Node](https://img.shields.io/badge/node-%E2%89%A518-339933?logo=nodedotjs&logoColor=white)

<br />

<img src="docs/screenshots/login.png" alt="Login page with an auto-formatted phone number" width="230" />
&nbsp;&nbsp;
<img src="docs/screenshots/list-mobile.png" alt="User list on a phone" width="230" />
&nbsp;&nbsp;
<img src="docs/screenshots/detail.png" alt="User detail page on desktop" width="400" />

</div>

---

## Features

- **Country-aware phone login.** Enter a number in international format. The country code decides how many digits are valid (a UAE number has 9 digits after `+971`, a US number has 10 after `+1`), and the field reformats the number as you type or paste.
- **Searchable user list.** Fetches users from JSONPlaceholder and filters them live by name, username or email.
- **Detail pages.** Contact, address and company information, with tappable email, phone and website links.
- **Protected routes.** Logged-out visitors are sent to the login page. The session survives a refresh (`localStorage`) and is cleared on logout.
- **Loading, empty and error states** everywhere data is fetched, with plain-language messages and a retry button.
- **Responsive and accessible.** Works from 375 px phones to wide desktops, with 44 px touch targets, keyboard support, labelled form fields, live-region result counts and a page title per route.
- **232 automated tests** with 100% coverage (see [Testing](#testing)).

## Quick start

**Requirements:** [Node.js](https://nodejs.org) 18 or newer (developed and tested on Node 22) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open **http://localhost:5173** and log in with the demo number:

```
+254 712 345678
```

(You can type it any way you like, for example `+254712345678` or `+254-712-345-678`. The field tidies it up.)

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run all tests once |
| `npm run test:watch` | Re-run tests on every change |
| `npm run test:coverage` | Run tests and print a coverage report |

## How to use the app

1. **Log in.** Type a phone number. It is reformatted as you go, so what you see is exactly what is saved and shown in the header.
   - Valid numbers from any country pass validation, but the mock login only accepts `+254 712 345678`. Any other valid number shows "not registered".
   - Invalid numbers get a specific error: missing country code, unknown code, or wrong digit count with an example number for that country.
2. **Browse and search users.** Type in the search box to filter instantly. The count updates ("3 of 10 users"), and "Clear search" appears when nothing matches.
3. **Open a user.** Click any row to see their details, then use **Back to users** to return.
4. **Log out** from the header to clear the saved session.

### Phone number examples

| You type | The field shows | Result |
|---|---|---|
| `+254712345678` | `+254 712 345678` | accepted (demo number) |
| `+254-(712)-345-678` | `+254 712 345678` | accepted (demo number) |
| `+971-50-123-4567` | `+971 50 123 4567` | valid UAE number, "not registered" |
| `+1 (415) 555-2671` | `+1 415 555 2671` | valid US number, "not registered" |
| `+971 50 123 456` | `+971 50 123 456` | error: one digit short for the UAE, shows an example |
| `0712345678` | `0712345678` | error: start with your country code |
| `+999 123 456 789` | `+999123456789` | error: country code not recognised |

## Project structure

```
src/
├── components/     Header, ProtectedRoute, PhoneInput, SearchBar, UserCard, Avatar, Loader, ErrorMessage
├── context/        AuthContext: login state, persisted to localStorage
├── hooks/          useFetch (data / loading / error / retry), useDocumentTitle
├── pages/          LoginPage, MainPage, DetailPage
├── services/       api.js (JSONPlaceholder calls), auth.js (mock login), errors.js (ApiError + friendly messages)
├── utils/          phone.js (country-aware validation + formatting), validators.js
├── test/           shared fixtures and the renderApp helper
├── routes.js       every route path in one place
├── App.jsx         route table
└── main.jsx        entry point
```

Tests sit next to the code they cover (`*.test.js` / `*.test.jsx`).

## Design notes

- **State management:** React Hooks plus the Context API. There is no Redux, because the only shared state is the login session.
- **Data fetching:** one small `useFetch` hook handles loading, errors, retry and request cancellation. Pages never touch `fetch` directly, they go through `services/api.js`.
- **Errors for people, details for developers:** the API layer throws a typed `ApiError`, and one function turns it into a short sentence ("We couldn't find that user."). Raw status codes are never shown.
- **Phone numbers:** validation and formatting use [`libphonenumber-js`](https://www.npmjs.com/package/libphonenumber-js), a port of Google's phone-number library, so each country's real numbering rules apply. The `PhoneInput` component keeps the caret beside the digit being edited while it reformats.
- **Styling:** hand-written CSS with design tokens (colours, spacing, touch-target size) in `src/styles.css`. No UI library.

## Testing

```bash
npm test                 # run everything
npm run test:coverage    # with a coverage table
npx jest src/utils       # one folder
npx jest -t "search"     # tests whose name contains "search"
```

**232 tests in 15 suites**, all passing, with 100% statement, branch, function and line coverage. All network calls are mocked, so the tests run offline and typically finish in under ten seconds.

| Suite | Tests | What it covers |
|---|---:|---|
| `utils/phone.test.js` | 64 | Valid numbers from 9 countries, per-country digit rules, separators, country-code errors, live formatting, 15-digit cap, caret helpers |
| `pages/LoginPage.test.jsx` | 26 | Validation errors, auto-formatting while typing and pasting, redirect, saved session, focus handling, accessibility |
| `pages/MainPage.test.jsx` | 21 | Loading, error and retry, live search, result count, empty states, navigation, logout |
| `utils/validators.test.js` | 19 | Accepted and rejected inputs through the public `validatePhone` API |
| `components/components.test.jsx` | 17 | Loader, ErrorMessage, SearchBar, UserCard, avatar initials |
| `pages/DetailPage.test.jsx` | 13 | Loading, details, contact links, error and retry, page title |
| `services/errors.test.js` | 12 | Friendly error messages for each failure type |
| `App.test.jsx` | 11 | Route protection, refresh persistence, one full journey (login, search, detail, back, logout) |
| `components/PhoneInput.test.jsx` | 11 | Typing, pasting, caret position, backspace behaviour, digit cap |
| `services/auth.test.js` | 11 | Mock login with differently formatted numbers |
| `context/AuthContext.test.jsx` | 8 | Login, logout, persistence, unavailable storage |
| `hooks/useFetch.test.js` | 8 | Loading, success, failure, retry, refetch, abort on unmount |
| `services/api.test.js` | 6 | URLs, status errors, network failure, abort signal |
| `hooks/useDocumentTitle.test.js` | 3 | Tab title per page |
| `routes.test.js` | 2 | Route builders |

Tests use **Jest** and **React Testing Library**. Elements are found by role, label and text (what a user sees), not by class names or test IDs.

## Task requirements

| Requirement | Where it lives |
|---|---|
| Login page with phone validation and mock login | `pages/LoginPage.jsx`, `utils/phone.js`, `services/auth.js` |
| Error messages for invalid input | `getPhoneError` in `utils/phone.js` |
| Redirect to the main page on success | `LoginPage.jsx` |
| Main page with items from a public API | `pages/MainPage.jsx`, `services/api.js` |
| Search that filters as you type | `MainPage.jsx` |
| Click an item to open its detail page | `components/UserCard.jsx`, `routes.js` |
| Detail page with a way back | `pages/DetailPage.jsx` |
| Hooks, Context API or Redux Toolkit | Hooks and `context/AuthContext.jsx` |
| Loading and error states | `hooks/useFetch.js`, `components/Loader.jsx`, `components/ErrorMessage.jsx` |
| Modular file structure | `components/`, `pages/`, `services/`, `hooks/`, `context/`, `utils/` |
| localStorage for login state | `context/AuthContext.jsx` |
| Responsive, clean UI with custom CSS | `src/styles.css` |
| At least one unit test with Jest and RTL | 232 tests, see above |
| README with setup | You're reading it |

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` prints an audit notice | It refers to development tooling. Run `npm audit` to see details; the app itself ships only React, React Router and `libphonenumber-js`. |
| "Port 5173 is in use" | Vite picks the next free port and prints it. Use the address it shows. |
| The user list shows an error | The app needs internet access to reach `jsonplaceholder.typicode.com`. Check your connection and press **Try again**. |
| Login says the number "isn't registered" | The mock login accepts only `+254 712 345678`. |
| Old Node version errors | Use Node 18 or newer (`node -v`). |

## Tech stack

React 18 · React Router 6 · Vite 5 · libphonenumber-js · Jest 29 · React Testing Library · plain CSS

Data provided by [JSONPlaceholder](https://jsonplaceholder.typicode.com), a free fake REST API.
