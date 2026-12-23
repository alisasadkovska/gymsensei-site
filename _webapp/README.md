# GymSensei web app

Source of https://gymsensei.fitness/app/ (React + Vite + Firebase). The built
app is copied to `../app/`, which GitHub Pages serves.

```
cd _webapp
npm install
npm run prep     # machines, exercises and strings from ../../GymSensei (iOS project)
npm run dev      # http://localhost:5173/app/
npm run build    # builds and copies to ../app
```

Firebase web config: `src/config.js`.
