# GymCat

Web UI matches the GymCat Figma frames: Today, Workout, and Progress. Expo web exports a static site (`web.output` is `static`) and `vercel.json` rewrites client routes to `index.html`.

## Routes

- `/welcome` onboarding landing (signed-out visitors land here)
- `/signup` step-by-step sign-up: email, password, name, body stats, goal, favourite lifts
- `/login` log in with the account saved on this device
- `/` today
- `/workout` workout session
- `/exercises` exercise library with rotatable chalkboard demos (`?id=` selects one)
- `/nutrition` calorie balance and logged meals
- `/progress` training record

## Chalkboard demos and particles

- `src/three/mannequin.ts` is a jointed cat skeleton; `src/data/exercises.ts` gives each exercise two key poses.
- `src/three/chalk.ts` poses the skeleton with three.js maths, projects it, and draws it on a 2D canvas as hand-drawn chalk on slate: wobbly strokes that redraw a few times a second, red hatching on the working muscles, handwritten labels and a dashed range-of-motion arrow. `drawChalkStill` renders the same figure as a still for thumbnails.
- `src/three/food-cloud.ts` draws meals as morphing point clouds; `src/components/particle-number.tsx` draws the weekly workout count as grain.
- The 3D views run on web only; native builds show a note instead.

## Profile

The sidebar profile opens a sheet with cat avatars and app themes. Themes swap CSS variables (`--accent`, `--hot`, …) and redraw the favicon; choices are saved with AsyncStorage.

## Accounts

For now accounts are local only. Sign-up stores the profile and a salted SHA-256 password hash in AsyncStorage (`src/lib/prefs.tsx`), and sets a daily calorie target (Mifflin–St Jeor × 1.55, adjusted for the goal). `Shell` redirects signed-out visitors to `/welcome`. The Google and Apple buttons are placeholders until real accounts (Supabase) are wired up.

## Run

```bash
npm install
npx expo start
```

Web export:

```bash
npx expo export --platform web
```
