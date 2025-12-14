# OptiFolio

OptiFolio is a mean-variance optimization tool for financial assets. It helps investors visualize the Efficient Frontier using historical data for popular ETFs.

## Features
- Select up to 3 Assets (ETFs)
- Calculate Expected Return & Volatility
- Visualize the Efficient Frontier
- Analyze Correlation Matrices

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Deployment

### GitHub
1. Initialize git: `git init`
2. Add files: `git add .`
3. Commit: `git commit -m "Initial commit"`
4. Push to your repo.

### Netlify
1. Log in to Netlify.
2. Select "New site from Git".
3. Choose your repository.
4. Settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

## Tech Stack
- React
- TypeScript
- Tailwind CSS
- Recharts
- Vite
