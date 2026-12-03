/**
 * Values the camera rig animates and scene objects read every frame, without React
 * re-renders: the intro door (0 closed → 1 open) and the full-screen fade (0 → 1).
 */
export const rigState = {
  doorOpen: 0,
  fade: 0,
}
