/**
 * Actividades para el registro de ejercicio, con su MET medio (Compendium of Physical Activities,
 * Ainsworth et al., 2011). kcal = MET × kg × horas.
 */
export const EXERCISE_ACTIVITIES: Array<{ key: string; met: number }> = [
  { key: 'walking', met: 3.5 },
  { key: 'brisk_walking', met: 4.3 },
  { key: 'running', met: 9.8 },
  { key: 'cycling', met: 7.5 },
  { key: 'spinning', met: 8.5 },
  { key: 'swimming', met: 7 },
  { key: 'strength', met: 5 },
  { key: 'hiit', met: 8 },
  { key: 'crossfit', met: 8 },
  { key: 'padel', met: 6 },
  { key: 'tennis', met: 7.3 },
  { key: 'football', met: 7 },
  { key: 'basketball', met: 6.5 },
  { key: 'hiking', met: 6 },
  { key: 'dancing', met: 5 },
  { key: 'yoga', met: 2.5 },
  { key: 'pilates', met: 3 },
  { key: 'elliptical', met: 5 },
  { key: 'rowing', met: 7 },
  { key: 'other', met: 4 },
]

export const EXERCISE_MET = new Map(EXERCISE_ACTIVITIES.map((a) => [a.key, a.met]))
