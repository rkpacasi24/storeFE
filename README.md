# storeFE

Frontend de storeFE hecho con React 19, TypeScript y Vite.

## Instalación

```bash
npm install
cp .env.example .env   # configura VITE_API_URL
npm run dev
```

Abre http://localhost:5173.

## Scripts

```bash
npm run dev       # servidor de desarrollo
npm run build     # build de producción
npm run lint      # ESLint
npm run format    # Prettier: formatea todo el código
npm run format:check  # Prettier: solo revisa, sin cambiar nada
npm run preview   # previsualizar el build
```

## Formato

El código se formatea con Prettier (`.prettierrc.json`). En VS Code instala la extensión recomendada **Prettier** y se formatea al guardar. Antes de un commit puedes correr `npm run format`.

## Stack

React 19, TypeScript, Vite, React Router, Axios, Zustand, i18next, MUI y Tailwind.
