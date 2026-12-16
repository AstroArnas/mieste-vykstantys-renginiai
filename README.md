# mieste-vykstantys-renginiai

## Naudotos Technologijos

# Frontend
- axios
- react
- react-router-dom
- tailwindcss

# Backend
- bcryptjs
- busboy
- cors
- dotenv
- express
- jsonwebtoken
- mongoose

## Paleidimas

Backend aplanke sukurkite .env failą:
```
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/mieste-renginiai
  JWT_SECRET=your_long_random_secret
  ADMIN_PASSWORD=admin123
```

# Backend
```
  cd backend
  npm install
  node seed.js
  npm run dev
```

# Frontend
```
  cd ../frontend
  npm install
  npm run dev
```

## Prisijungimas
- Admin - admin@gmail.com - admin123 (pagal nustatyta .env nustatymai)
- Client - client@gmail.com - client123

## Funcionalumas
- Administratorius gali patvirtinti renginį, blokuoti netinkamą turinį ir vartotojus, įvesti renginių kategorijas
- Vartotojas gali pridėti renginį nurodydamas pavadinimą, kategoriją, laiką, vietą, nuotrauką. Vartotojas gali koreguoti savo paskelbtus renginius, juos ištrinti.

