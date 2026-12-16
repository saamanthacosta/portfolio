export const icons = {
  sun: [
    'M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
  ],
  moon: ['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'],
  monitor: [
    'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 21h8M12 17v4',
  ],
  check: ['M20 6 9 17 4 12'],
  arrowRight: ['M5 12h14M12 5l7 7-7 7'],
} as const satisfies Record<string, readonly string[]>

export type IconName = keyof typeof icons
