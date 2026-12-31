# MyShop

An online shop with an Angular front end and an Express API.

| Folder | What it is |
|---|---|
| `myshop` | Front end (Angular) |
| `myshop-api` | API (Express, JWT) |

## Run it

Start the API first:

```
cd myshop-api
npm install
copy .env.example .env
npm start
```

Open `.env` and set your own `ADMIN_PASSWORD` and `JWT_SECRET` before the first start.

Then start the front end in a second terminal:

```
cd myshop
npm install
npm start
```

Open http://localhost:4200
