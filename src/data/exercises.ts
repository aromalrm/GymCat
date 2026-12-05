import type { Joint, Muscle, Pose } from "../three/mannequin";

type V3 = [number, number, number];
type J = Partial<Record<Joint, V3>>;

export type Group = "Chest" | "Back" | "Shoulders" | "Arms" | "Legs" | "Core";
export type Equipment = "Barbell" | "Dumbbell" | "Smith Machine" | "Cable" | "Bodyweight" | "Machine";

export type Fixture = "bench" | "rearBench" | "rack" | "towerLow" | "towerHigh" | "dip" | "pullup" | "seat" | "seatLow";

export type Motion = {
  a: Pose;
  b: Pose;
  /** What stays planted while the body moves. */
  anchor: "feet" | "footL" | "hands" | "none";
  /** Where the implement sits. */
  hold?: "hands" | "back" | "chest";
  implement?: "barbell" | "dumbbells" | "dumbbell" | "handle";
  /** Smith machine: bar moves on vertical rails only. */
  rails?: boolean;
  fixtures?: Fixture[];
  /** Seconds per rep. */
  tempo?: number;
  /** Camera yaw in radians (0 = front view). */
  yaw?: number;
};

export type Exercise = {
  id: string;
  name: string;
  group: Group;
  equipment: Equipment;
  primary: Muscle[];
  secondary: Muscle[];
  steps: string[];
  motion: Motion;
};

// Left limbs take [x, y, z]; right limbs mirror y and z.
const arms = (s: V3, e: V3 = [0, 0, 0]): J => ({
  shoulderL: s,
  shoulderR: [s[0], -s[1], -s[2]],
  elbowL: e,
  elbowR: [e[0], -e[1], -e[2]],
});
const legs = (h: V3, k: number, ank = 0): J => ({
  hipL: h,
  hipR: [h[0], -h[1], -h[2]],
  kneeL: [k, 0, 0],
  kneeR: [k, 0, 0],
  ankleL: [ank, 0, 0],
  ankleR: [ank, 0, 0],
});
const pose = (joints: J, root?: Pose["root"]): Pose => ({ joints, root });

// --- Movement patterns -------------------------------------------------------

const stance = legs([0, 0, 0.06], 0, 0);

const squat = (armsJ: J): Pick<Motion, "a" | "b" | "anchor"> => ({
  a: pose({ ...stance, ...armsJ }),
  b: pose({ ...legs([-1.45, 0, 0.12], 1.75, -0.3), spine: [0.6, 0, 0], neck: [-0.45, 0, 0], ...armsJ }),
  anchor: "feet",
});
const barOnBack = arms([0.45, 0, 1.3], [0, 0, 1.75]);
const gobletArms = arms([-0.55, 0, 0.3], [-2.05, 0, 0]);

const benchPress = (dumbbells: boolean): Motion => ({
  a: pose({ ...arms([-1.5, 0, 0.12]), ...legs([0, 0, 0.25], 1.45, -0.1) }, { pos: [0, 0.56, 0], rot: [-Math.PI / 2, 0, 0] }),
  b: pose(
    { ...arms(dumbbells ? [-0.25, 0, 1.25] : [-0.2, 0, 1.15], [-1.4, 0, 0]), ...legs([0, 0, 0.25], 1.45, -0.1) },
    { pos: [0, 0.56, 0], rot: [-Math.PI / 2, 0, 0] },
  ),
  anchor: "none",
  hold: "hands",
  implement: dumbbells ? "dumbbells" : "barbell",
  fixtures: ["bench"],
  tempo: 2.6,
  yaw: 1.15,
});

const hinge = 1.05;
const row = (implement: Motion["implement"], rails = false): Motion => ({
  a: pose({ ...legs([-0.35, 0, 0.08], 0.45, -0.1), spine: [hinge, 0, 0], neck: [-0.7, 0, 0], ...arms([-hinge, 0, 0.12]) }),
  b: pose({ ...legs([-0.35, 0, 0.08], 0.45, -0.1), spine: [hinge, 0, 0], neck: [-0.7, 0, 0], ...arms([-hinge + 1.05, 0, 0.2], [-1.05, 0, 0]) }),
  anchor: "feet",
  hold: "hands",
  implement,
  rails,
  fixtures: rails ? ["rack"] : [],
  tempo: 2.4,
  yaw: 1.2,
});

const curl = (implement: Motion["implement"], hammer = false): Motion => ({
  a: pose({ ...stance, ...arms([0.05, hammer ? 1.2 : 0, 0.08], [-0.12, 0, 0]) }),
  b: pose({ ...stance, ...arms([-0.2, hammer ? 1.2 : 0, 0.08], [-2.15, 0, 0]) }),
  anchor: "feet",
  hold: "hands",
  implement,
  fixtures: implement === "handle" ? ["towerLow"] : [],
  tempo: 2.4,
  yaw: 0.85,
});

const press = (implement: Motion["implement"], fwd = 0): Motion => ({
  a: pose({ ...stance, ...arms([-fwd, 0, 1.45], [0, 0, 1.6]) }),
  b: pose({ ...stance, ...arms([-fwd * 0.4, 0, 2.85], [0, 0, 0.15]) }),
  anchor: "feet",
  hold: "hands",
  implement,
  tempo: 2.6,
  yaw: 0.5,
});

const deadlift = (romanian: boolean): Motion => {
  const low = romanian
    ? { ...legs([-0.15, 0, 0.06], 0.3, -0.15), spine: [1.25, 0, 0] as V3, neck: [-0.6, 0, 0] as V3, ...arms([-1.25, 0, 0.05]) }
    : { ...legs([-1.0, 0, 0.1], 1.3, -0.3), spine: [1.3, 0, 0] as V3, neck: [-0.7, 0, 0] as V3, ...arms([-1.3, 0, 0.05]) };
  return {
    a: pose(low),
    b: pose({ ...stance, ...arms([0, 0, 0.05]) }),
    anchor: "feet",
    hold: "hands",
    implement: "barbell",
    tempo: 3,
    yaw: 1.2,
  };
};

const split = (hold: Motion["hold"], implement: Motion["implement"], rails = false): Motion => {
  const front = (h: number, k: number, a: number): J => ({ hipL: [h, 0, 0.05], kneeL: [k, 0, 0], ankleL: [a, 0, 0] });
  const rear = (h: number, k: number, a: number): J => ({ hipR: [h, 0, -0.05], kneeR: [k, 0, 0], ankleR: [a, 0, 0] });
  const armsJ = hold === "back" ? barOnBack : arms([0, 0, 0.1]);
  return {
    a: pose({ ...front(-0.4, 0.3, 0.1), ...rear(0.5, 1.75, 0.8), ...armsJ, spine: [0.1, 0, 0] }),
    b: pose({ ...front(-1.35, 1.5, -0.15), ...rear(0.05, 2.05, 0.8), ...armsJ, spine: [0.2, 0, 0] }),
    anchor: "footL",
    hold,
    implement,
    rails,
    fixtures: rails ? ["rack", "rearBench"] : ["rearBench"],
    tempo: 2.8,
    yaw: 1.3,
  };
};

const pullArms = { hang: arms([0, 0, 2.8]), top: arms([0, 0, 1.65], [0, 0, 1.5]) };

// --- Catalogue ---------------------------------------------------------------

export const exercises: Exercise[] = [
  {
    id: "bench-press-barbell",
    name: "Bench Press (Barbell)",
    group: "Chest",
    equipment: "Barbell",
    primary: ["chest"],
    secondary: ["triceps", "shoulders"],
    steps: ["Lie flat, eyes under the bar, feet planted.", "Lower the bar to mid-chest with elbows at about 45°.", "Press up and slightly back until your arms lock out."],
    motion: benchPress(false),
  },
  {
    id: "bench-press-dumbbell",
    name: "Bench Press (Dumbbell)",
    group: "Chest",
    equipment: "Dumbbell",
    primary: ["chest"],
    secondary: ["triceps", "shoulders"],
    steps: ["Lie flat with a dumbbell over each shoulder.", "Lower until the dumbbells sit beside your chest.", "Press up, bringing them together at the top."],
    motion: benchPress(true),
  },
  {
    id: "push-up",
    name: "Push-Up",
    group: "Chest",
    equipment: "Bodyweight",
    primary: ["chest"],
    secondary: ["triceps", "shoulders", "abs"],
    steps: ["Hands under shoulders, body in one straight line.", "Lower until your chest nearly touches the floor.", "Push the floor away to return to the top."],
    motion: {
      a: pose({ ...arms([-(Math.PI / 2 - 0.4), 0, 0.12]), neck: [-0.3, 0, 0], ...legs([0, 0, 0.05], 0, 0.9) }, { pos: [0, 0.6, 0], rot: [Math.PI / 2 - 0.4, 0, 0] }),
      b: pose({ ...arms([0.9 - (Math.PI / 2 - 0.12), 0, 0.35], [-0.9, 0, 0]), neck: [-0.3, 0, 0], ...legs([0, 0, 0.05], 0, 1.2) }, { pos: [0, 0.6, 0], rot: [Math.PI / 2 - 0.12, 0, 0] }),
      anchor: "hands",
      tempo: 2.2,
      yaw: 1.45,
    },
  },
  {
    id: "chest-dip-assisted",
    name: "Chest Dip (Assisted)",
    group: "Chest",
    equipment: "Machine",
    primary: ["chest"],
    secondary: ["triceps", "shoulders"],
    steps: ["Grip the bars and kneel on the assist pad.", "Lean forward and lower until your shoulders reach elbow height.", "Press back up without locking hard at the top."],
    motion: {
      a: pose({ ...arms([0.05, 0, 0.14]), ...legs([-0.2, 0, 0.05], 1.3, 0.3) }, { pos: [0, 1.15, 0] }),
      b: pose({ ...arms([1.35, 0, 0.22], [-1.35, 0, 0]), spine: [0.35, 0, 0], ...legs([-0.2, 0, 0.05], 1.3, 0.3) }, { pos: [0, 1.15, 0] }),
      anchor: "hands",
      fixtures: ["dip"],
      tempo: 2.6,
      yaw: 0.9,
    },
  },
  {
    id: "bent-over-row-barbell",
    name: "Bent-Over Row (Barbell)",
    group: "Back",
    equipment: "Barbell",
    primary: ["back"],
    secondary: ["biceps", "forearms"],
    steps: ["Hinge until your torso is about 45° to the floor.", "Pull the bar to your lower ribs, elbows back.", "Lower under control without rounding your back."],
    motion: row("barbell"),
  },
  {
    id: "bent-over-row-dumbbell",
    name: "Bent-Over Row (Dumbbell)",
    group: "Back",
    equipment: "Dumbbell",
    primary: ["back"],
    secondary: ["biceps", "forearms"],
    steps: ["Hold a dumbbell in each hand and hinge forward.", "Drive your elbows back past your torso.", "Pause, then lower slowly."],
    motion: row("dumbbells"),
  },
  {
    id: "bent-over-row-smith",
    name: "Bent-Over Row (Smith Machine)",
    group: "Back",
    equipment: "Smith Machine",
    primary: ["back"],
    secondary: ["biceps", "forearms"],
    steps: ["Set the bar just below knee height and unrack it.", "Hinge forward and row the bar to your lower ribs.", "Lower along the rails and repeat."],
    motion: row("barbell", true),
  },
  {
    id: "pull-up",
    name: "Pull-Up",
    group: "Back",
    equipment: "Bodyweight",
    primary: ["back"],
    secondary: ["biceps", "forearms"],
    steps: ["Hang with a grip just wider than your shoulders.", "Pull your chest towards the bar, elbows down.", "Lower all the way to a dead hang."],
    motion: {
      a: pose({ ...pullArms.hang, ...legs([-0.2, 0, 0.05], 0.7, 0.3) }, { pos: [0, 1.08, 0] }),
      b: pose({ ...pullArms.top, neck: [-0.2, 0, 0], ...legs([-0.3, 0, 0.05], 0.8, 0.3) }, { pos: [0, 1.08, 0] }),
      anchor: "hands",
      fixtures: ["pullup"],
      tempo: 2.6,
      yaw: 0.6,
    },
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    group: "Back",
    equipment: "Cable",
    primary: ["back"],
    secondary: ["biceps"],
    steps: ["Sit tall with thighs under the pads and grip wide.", "Pull the bar to your upper chest.", "Let it rise slowly until your arms are straight."],
    motion: {
      a: pose({ ...pullArms.hang, ...legs([-1.55, 0, 0.12], 1.55, 0), spine: [-0.1, 0, 0] }, { pos: [0, 0.55, 0] }),
      b: pose({ ...pullArms.top, ...legs([-1.55, 0, 0.12], 1.55, 0), spine: [-0.2, 0, 0] }, { pos: [0, 0.55, 0] }),
      anchor: "none",
      hold: "hands",
      implement: "barbell",
      fixtures: ["seat", "towerHigh"],
      tempo: 2.6,
      yaw: 0.7,
    },
  },
  {
    id: "seated-cable-row",
    name: "Seated Cable Row",
    group: "Back",
    equipment: "Cable",
    primary: ["back"],
    secondary: ["biceps", "forearms"],
    steps: ["Sit with knees soft and arms reaching to the handle.", "Row the handle to your stomach, squeezing your shoulder blades.", "Reach forward again without slumping."],
    motion: {
      a: pose({ ...arms([-1.5, 0, 0.06]), ...legs([-1.3, 0, 0.12], 0.6, -0.6), spine: [0.25, 0, 0] }, { pos: [0, 0.42, 0] }),
      b: pose({ ...arms([0.35, 0, 0.1], [-1.9, 0, 0]), ...legs([-1.3, 0, 0.12], 0.6, -0.6), spine: [-0.05, 0, 0] }, { pos: [0, 0.42, 0] }),
      anchor: "none",
      hold: "hands",
      implement: "handle",
      fixtures: ["seatLow", "towerLow"],
      tempo: 2.6,
      yaw: 1.3,
    },
  },
  {
    id: "overhead-press-dumbbell",
    name: "Overhead Press (Dumbbell)",
    group: "Shoulders",
    equipment: "Dumbbell",
    primary: ["shoulders"],
    secondary: ["triceps"],
    steps: ["Hold the dumbbells at shoulder height, palms forward.", "Press straight up until your arms are long.", "Lower back to your shoulders with control."],
    motion: press("dumbbells"),
  },
  {
    id: "overhead-press-barbell",
    name: "Overhead Press (Barbell)",
    group: "Shoulders",
    equipment: "Barbell",
    primary: ["shoulders"],
    secondary: ["triceps", "abs"],
    steps: ["Start with the bar on your front shoulders.", "Press it overhead, moving your head back out of the way.", "Lock out with the bar over your mid-foot."],
    motion: press("barbell", 0.35),
  },
  {
    id: "lateral-raise",
    name: "Lateral Raise (Dumbbell)",
    group: "Shoulders",
    equipment: "Dumbbell",
    primary: ["shoulders"],
    secondary: [],
    steps: ["Stand with dumbbells at your sides, elbows soft.", "Raise your arms out to shoulder height.", "Lower slowly. Don't swing."],
    motion: {
      a: pose({ ...stance, ...arms([0, 0, 0.12], [-0.2, 0, 0]) }),
      b: pose({ ...stance, ...arms([0, 0, 1.5], [-0.2, 0, 0]) }),
      anchor: "feet",
      hold: "hands",
      implement: "dumbbells",
      tempo: 2.4,
      yaw: 0.3,
    },
  },
  {
    id: "biceps-curl-barbell",
    name: "Biceps Curl (Barbell)",
    group: "Arms",
    equipment: "Barbell",
    primary: ["biceps"],
    secondary: ["forearms"],
    steps: ["Hold the bar at shoulder width, palms up.", "Curl it up, keeping your elbows by your sides.", "Lower all the way down."],
    motion: curl("barbell"),
  },
  {
    id: "biceps-curl-dumbbell",
    name: "Biceps Curl (Dumbbell)",
    group: "Arms",
    equipment: "Dumbbell",
    primary: ["biceps"],
    secondary: ["forearms"],
    steps: ["Stand tall with a dumbbell in each hand.", "Curl both up without moving your elbows forward.", "Lower slowly to a full stretch."],
    motion: curl("dumbbells"),
  },
  {
    id: "biceps-curl-cable",
    name: "Biceps Curl (Cable)",
    group: "Arms",
    equipment: "Cable",
    primary: ["biceps"],
    secondary: ["forearms"],
    steps: ["Stand facing a low pulley, holding a straight bar.", "Curl it to your shoulders, elbows at your sides.", "Lower slowly."],
    motion: curl("handle"),
  },
  {
    id: "hammer-curl",
    name: "Hammer Curl (Dumbbell)",
    group: "Arms",
    equipment: "Dumbbell",
    primary: ["biceps", "forearms"],
    secondary: [],
    steps: ["Hold the dumbbells with palms facing each other.", "Curl up, keeping your thumbs on top.", "Lower under control."],
    motion: curl("dumbbells", true),
  },
  {
    id: "triceps-pushdown",
    name: "Triceps Pushdown (Cable)",
    group: "Arms",
    equipment: "Cable",
    primary: ["triceps"],
    secondary: [],
    steps: ["Face a high pulley and pin your elbows to your sides.", "Push the bar down until your arms are straight.", "Let it rise back to chest height."],
    motion: {
      a: pose({ ...stance, spine: [0.15, 0, 0], ...arms([-0.3, 0, 0.1], [-1.75, 0, 0]) }),
      b: pose({ ...stance, spine: [0.15, 0, 0], ...arms([-0.15, 0, 0.1], [-0.1, 0, 0]) }),
      anchor: "feet",
      hold: "hands",
      implement: "handle",
      fixtures: ["towerHigh"],
      tempo: 2.2,
      yaw: 0.9,
    },
  },
  {
    id: "back-squat-barbell",
    name: "Back Squat (Barbell)",
    group: "Legs",
    equipment: "Barbell",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings", "abs"],
    steps: ["Bar on your upper back, feet shoulder width.", "Sit down and back until your thighs pass parallel.", "Drive up through your whole foot."],
    motion: { ...squat(barOnBack), hold: "back", implement: "barbell", tempo: 3, yaw: 1.0 },
  },
  {
    id: "back-squat-smith",
    name: "Back Squat (Smith Machine)",
    group: "Legs",
    equipment: "Smith Machine",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings"],
    steps: ["Unrack the bar on your upper back.", "Squat down along the rails to parallel.", "Stand back up and re-rack with a twist."],
    motion: { ...squat(barOnBack), hold: "back", implement: "barbell", rails: true, fixtures: ["rack"], tempo: 3, yaw: 0.9 },
  },
  {
    id: "goblet-squat",
    name: "Goblet Squat (Dumbbell)",
    group: "Legs",
    equipment: "Dumbbell",
    primary: ["quads", "glutes"],
    secondary: ["abs"],
    steps: ["Hold one dumbbell vertically against your chest.", "Squat between your knees, chest up.", "Stand up tall and squeeze your glutes."],
    motion: { ...squat(gobletArms), hold: "chest", implement: "dumbbell", tempo: 2.8, yaw: 1.0 },
  },
  {
    id: "bulgarian-split-squat-dumbbell",
    name: "Bulgarian Split Squat (Dumbbell)",
    group: "Legs",
    equipment: "Dumbbell",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings"],
    steps: ["Rest your rear foot on a bench behind you.", "Lower straight down until your front thigh is parallel.", "Push through the front heel to stand."],
    motion: split("hands", "dumbbells"),
  },
  {
    id: "bulgarian-split-squat-smith",
    name: "Bulgarian Split Squat (Smith Machine)",
    group: "Legs",
    equipment: "Smith Machine",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings"],
    steps: ["Unrack the bar on your back, rear foot on the bench.", "Drop your back knee towards the floor.", "Drive up through the front foot."],
    motion: split("back", "barbell", true),
  },
  {
    id: "deadlift-barbell",
    name: "Deadlift (Barbell)",
    group: "Legs",
    equipment: "Barbell",
    primary: ["hamstrings", "glutes", "back"],
    secondary: ["quads", "forearms"],
    steps: ["Bar over mid-foot, grip just outside your shins.", "Brace and push the floor away, bar close to your legs.", "Lock out by squeezing your glutes, then lower."],
    motion: deadlift(false),
  },
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift (Barbell)",
    group: "Legs",
    equipment: "Barbell",
    primary: ["hamstrings", "glutes"],
    secondary: ["back"],
    steps: ["Stand tall with the bar at your hips.", "Push your hips back, sliding the bar down your thighs.", "Stop when you feel your hamstrings, then stand up."],
    motion: deadlift(true),
  },
  {
    id: "calf-raise",
    name: "Standing Calf Raise",
    group: "Legs",
    equipment: "Bodyweight",
    primary: ["calves"],
    secondary: [],
    steps: ["Stand tall with your weight on the balls of your feet.", "Rise as high as you can.", "Lower your heels slowly."],
    motion: {
      a: pose({ ...stance, ...arms([0, 0, 0.1]) }, { pos: [0, 0.93, 0] }),
      b: pose({ ...legs([0, 0, 0.06], 0, 0.5), ...arms([0, 0, 0.1]) }, { pos: [0, 1.0, 0] }),
      anchor: "none",
      tempo: 1.8,
      yaw: 1.3,
    },
  },
  {
    id: "plank",
    name: "Plank",
    group: "Core",
    equipment: "Bodyweight",
    primary: ["abs"],
    secondary: ["shoulders", "glutes"],
    steps: ["Forearms under shoulders, legs straight behind you.", "Brace your stomach so your body forms one line.", "Breathe steadily and hold."],
    motion: {
      a: pose({ ...arms([-(Math.PI / 2 - 0.22), 0, 0.1], [-Math.PI / 2, 0, 0]), neck: [-0.25, 0, 0], ...legs([0, 0, 0.05], 0, 1.1) }, { pos: [0, 0.35, 0], rot: [Math.PI / 2 - 0.22, 0, 0] }),
      b: pose({ ...arms([-(Math.PI / 2 - 0.25), 0, 0.1], [-Math.PI / 2, 0, 0]), neck: [-0.25, 0, 0], ...legs([0, 0, 0.05], 0, 1.1) }, { pos: [0, 0.37, 0], rot: [Math.PI / 2 - 0.25, 0, 0] }),
      anchor: "hands",
      tempo: 3.2,
      yaw: 1.45,
    },
  },
];

export const groups: Group[] = ["Chest", "Back", "Shoulders", "Arms", "Legs", "Core"];

export const exerciseById = (id: string) => exercises.find((e) => e.id === id);

export const muscleLabel: Record<Muscle, string> = {
  chest: "Chest",
  back: "Back",
  shoulders: "Shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
  abs: "Abs",
  glutes: "Glutes",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
};
