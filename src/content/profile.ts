/**
 * Core profile content. PLACEHOLDER copy until Yash supplies the real text (plan §6.6).
 * Kept small and dependency-free: the 2D loader imports it for the mini terminal.
 */
export const profile = {
  name: 'Yash',
  title: 'XR, Game & Web Developer',
  shortTitle: 'XR · Game · Web Developer',
  tagline: 'I build immersive XR experiences, games and interactive web apps.',
  /** Shown in the A11y mirror and the About answers. */
  bio: 'Placeholder bio: a developer who builds XR apps, games and interactive 3D websites, and cares about making them feel good to use.',
  location: 'Placeholder City',
  languages: ['English', 'Placeholder language'],
  /** The availability line on the contact tablet. */
  availability: 'Open to XR, game & web roles',
  skills: {
    XR: [
      'Unity',
      'C#',
      'XR Interaction Toolkit',
      'OpenXR',
      'Meta Quest',
      'HoloLens / MRTK',
      'AR Foundation',
    ],
    Games: ['Unity gameplay', 'Physics', 'Shaders', 'Optimisation'],
    Web: ['React', 'TypeScript', 'three.js / R3F', 'Node'],
    Tools: ['Git', 'Blender', 'Figma', 'CI'],
  },
  projectCategories: ['AR/VR', 'Games', 'Web'],
} as const
