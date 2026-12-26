import type { Project } from "@/lib/github";

// The project at the top of the home page
export const FEATURED = {
  slug: "visual-relative-navigation",
  title: "Finding a spacecraft from camera images",
  text: "My MSc project at City, University of London. It works out where a spacecraft is and which way it is turned, using nothing but a camera. I solved it twice: with classic computer vision, and with neural networks trained on images rendered in Blender.",
  demo: "Drag the model to turn it. The marks are the points a tracker would look for.",
  facts: [
    { value: "0.92–5%", text: "position and attitude accuracy, checked in the lab against optical tracking" },
    { value: "2 methods", text: "PnP in OpenCV, and CNNs in TensorFlow and Keras" },
  ],
};

// Repos that exist on GitHub but have nothing to show yet
export const HIDDEN_REPOS = ["test", "dn0te"];

// Shown while a repo's README is still the create-next-app template.
// Once the repo has a real README, that one is used and the entry can go.
export const REPO_INTROS: Record<string, string> = {
  "dluksa.dev": `# dluksa.dev

My portfolio: a Next.js site with a manga page for a hero, six themes, seven accents and project pages that read straight from GitHub.

## Features

- **Live GitHub data.** Projects, READMEs, stars and the latest commit come from the GitHub API and refresh every hour.
- **Themes.** Six themes and seven accents, stored in the browser and applied before the first paint.
- **A manga page for a hero.** Four panels: Tokyo from a rooftop, the spacecraft from my MSc, my name, and the sound of typing. All of it is painted pixel by pixel in plain TypeScript. Each theme is another time of day.
- **A spacecraft you can turn.** It stands still until somebody drags it.
- **A year on GitHub.** One square for every day, with streaks and languages.
- **Launcher.** Ctrl K reaches every page, project, note and theme.
- **Contact form.** Validated with one Zod schema on both the client and the server, sent with Resend.

## Stack

Next.js 16 with Cache Components, React 19, TypeScript, Tailwind CSS v4, React Hook Form, Zod and Resend.

## Run it

\`\`\`bash
git clone https://github.com/dlx20/dluksa.dev.git
cd dluksa.dev
npm install
npm run dev
\`\`\`
`,
};

// Work without a public repo. Facts come from the resume.
export const LOCAL_PROJECTS: Project[] = [
  {
    name: "visual-relative-navigation",
    slug: "visual-relative-navigation",
    url: null,
    description: "Computer vision for spacecraft navigation",
    summary:
      "Estimates a spacecraft's position and attitude from camera images, with both classic computer vision and convolutional neural networks.",
    language: "Python",
    topics: ["python", "tensorflow", "opencv", "blender"],
    homepage: null,
    stars: 0,
    pushedAt: "2023-10-31T00:00:00Z",
    license: null,
    commit: null,
    readme: `Project from my MSc in Robotics, AI and Autonomous Systems at City, University of London, June to October 2023.

## The problem

A spacecraft approaching another object needs to know where that object is and how it is turned. This project estimates that relative pose from camera images alone.

## Two approaches

**Feature based.** Finds known points in the image and solves for the pose with OpenCV's Perspective-n-Point (PnP) algorithm.

**Learned.** Convolutional neural networks, including EfficientNetB0 and DarkNet19 architectures, built with TensorFlow and Keras.

## Data

Training images are synthetic, rendered from 3D models in Blender.

## Result

Validated in the lab against an optical tracking system, with **0.92% to 5%** position and attitude accuracy.
`,
  },
];
