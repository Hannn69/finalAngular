# MyShop API

The backend for the MyShop Angular app. Needs Node 22.9 or newer.

## Run it

```
npm install
npm start      # http://localhost:3000/api
npm run dev    # same, but restarts when you change the code
npm test
```

## Settings

Settings are in `.env`. If you don't have that file, copy `.env.example` to `.env`.

| Name | What it does |
|---|---|
| PORT | Port the API runs on |
| CORS_ORIGIN | Address of the Angular app |
| DB_FILE | File where the data is saved |
| JWT_SECRET | Secret used to sign the tokens. Use a long random text and never share it |
| ADMIN_PASSWORD | Password for the first admin, used only when the data file is created |

To start over with fresh data, stop the server and delete `data.json`.

## Folders

A request goes: **route -> middleware -> controller -> model**

| Folder | What it does |
|---|---|
| `routes/` | Which address calls which controller, and who may use it |
| `middleware/` | Runs around the controller: login and role checks, CORS, errors |
| `controllers/` | Reads the request, checks the data and sends the answer |
| `services/` | Shared work: JWT tokens, passwords, creating users |
| `models/` | Reads and changes the saved data |
| `config/` | Loads and saves the data file, and holds the sample products |
| `utils/` | Small helpers for errors |

## Endpoints

All paths start with `/api`. After login or register, send the token as `Authorization: Bearer <token>`.
The token is a JWT and works for 2 hours, or until you log out.
The list of logged-out tokens is kept in memory, so restarting the server clears it.

| Method | Path | Who | Body |
|---|---|---|---|
| POST | /auth/register | anyone | username, name, password |
| POST | /auth/login | anyone | username, password |
| POST | /auth/reset-password | anyone (customer accounts only) | username, name, password |
| POST | /auth/logout | signed in | |
| GET | /auth/me | signed in | |
| GET | /products, /products/:id | anyone | |
| POST | /products | admin | name, price, category, image, description |
| PUT, DELETE | /products/:id | admin | same as POST (PUT only) |
| GET | /categories | anyone | |
| POST | /categories | admin | name |
| PUT, DELETE | /categories/:name | admin | name (PUT only) |
| GET | /orders | customer | |
| POST | /orders | customer | items: [{ productId, quantity }] |
| GET | /users | admin | |
| POST | /users | admin | username, name, password, role |
| PUT, DELETE | /users/:username | admin | name, role, password (PUT only) |
| GET | /roles | admin | |
| POST | /roles | admin | name, access |
