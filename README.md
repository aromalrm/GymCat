# GymCat

Web UI matches the GymCat Figma frames: Today, Workout, and Progress. Expo web exports a static site (`web.output` is `static`) and `vercel.json` rewrites client routes to `index.html`.

## Routes

- `/` today
- `/workout` workout session
- `/exercises` exercise library with rotatable 3D demos (`?id=` selects one)
- `/nutrition` calorie balance and logged meals
- `/progress` training record

## 3D and particles

- `src/three/mannequin.ts` builds a figure from primitives; `src/data/exercises.ts` gives each exercise two key poses, and `src/three/exercise-scene.ts` animates between them in three.js, keeping feet or hands planted and highlighting the target muscles.
- `src/three/food-cloud.ts` draws meals as morphing point clouds; `src/components/particle-number.tsx` draws the weekly workout count as grain.
- The 3D views run on web only; native builds show a note instead.

## Profile

The sidebar profile opens a sheet with cat avatars and app themes. Themes swap CSS variables (`--accent`, `--hot`, …) and redraw the favicon; choices are saved with AsyncStorage.

## Run

```bash
npm install
npx expo start
```

Web export:

```bash
npx expo export --platform web
```
