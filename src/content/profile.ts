/**
 * Core profile content. PLACEHOLDER copy until Yash supplies the real text (plan §6.6).
 * Kept small and dependency-free: the 2D loader imports it for the mini terminal.
 */
export const profile = {
  name: 'Yash',
  title: 'XR, Game & Web Developer',
  shortTitle: 'XR · Game · Web Developer',
  tagline: 'I build immersive XR experiences, games and interactive web apps.',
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
