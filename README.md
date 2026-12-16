# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

# A React + TypeScript + Vite project for the Renewal Health Lead Management System (LMS) UI.

  🚀 Prerequisites

  Node.js: v22.19.0 (recommended)

  Package Manager: npm (comes with Node)

  ⚠️ Make sure you’re using the correct Node.js version. You can use nvm
    nvm install 22.19.0
    nvm use 22.19.0

# 📦 Setup

  Clone the repo and install dependencies:
    git clone <repo-url>
    cd renewal-health-lms-ui
    npm install

# Environment Variables

    Vite uses .env files for configuration.

    .env → default config (applies to all modes)

    .env.development → overrides for development

    .env.staging → overrides for staging

    .env.production → overrides for production

  All variables must be prefixed with VITE_ (example: VITE_API_URL).
     
     Example .env:
      VITE_APP_NAME="Lead Management System"
      VITE_PAGE_SIZE=20
      VITE_API_URL=http://localhost:3000/api


<!-- npm run dev → .env + .env.development

npm run dev:staging → .env + .env.staging

npm run build → .env + .env.production

npm run build:staging → .env + .env.staging 
npx eslint . for linting
-->
