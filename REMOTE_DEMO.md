# Rulare demo remote

1. Porneste backend-ul:

```bash
npm run backend
```

2. Deschide un tunel ngrok catre backend:

```bash
ngrok http 3000
```

3. Copiaza URL-ul HTTPS primit de la ngrok in `.env.local`:

```bash
VITE_IMOCHECK_BACKEND_URL=https://abc-123.ngrok-free.app
```

4. Reporneste frontend-ul dupa schimbarea din `.env.local`:

```bash
npm run dev:remote
```

5. Daca vrei sa dai si aplicatia frontend mai departe printr-un link public, deschide inca un tunel:

```bash
ngrok http 8080
```
