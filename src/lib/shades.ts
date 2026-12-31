/** From the "Shades" variables in the design file. */
export const NAMES = ['page', 'soft', 'raised', 'picked', 'off', 'line', 'edge', 'ink', 'mute', 'field', 'scrim'] as const

export const SHADES = {
  light: {
    mint: ['Mint', '#b5e3a8 #ceedc6 #daf1d4 #ffffff #a6d69d #8dc08b #587f59 #14271f #37492f #ffffff #658564'],
    fresh: ['Fresh', '#bce08c #d3ebb3 #def0c6 #ffffff #acd384 #93be76 #5b7e4d #14271f #37492f #ffffff #688456'],
    pale: ['Pale', '#d3ebb1 #e2f2cc #e9f5d8 #ffffff #c1dda5 #a4c692 #64835c #14271f #37492f #ffffff #748968'],
    sage: ['Sage', '#bfd6a0 #d5e4c0 #dfebd0 #ffffff #afca96 #95b685 #5c7a55 #14271f #37492f #ffffff #6a7f60'],
  },
  dark: {
    forest: ['Forest', '#0f3521 #193f27 #274d30 #355b39 #163c25 #2b5032 #829e84 #edf5ea #bfd1be #193f27 #07180f'],
    night: ['Night', '#16281d #203324 #2d422d #3b5035 #1d2f21 #31452f #7d907a #edf5ea #b4c8b3 #203324 #0a120d'],
    midnight: ['Midnight', '#0f1d15 #19291c #273826 #35482f #16251a #2b3c28 #7a8b76 #edf5ea #b4c8b3 #19291c #070d09'],
    pine: ['Pine', '#112c28 #1b372e #294536 #37543e #18332c #2c4938 #7b927f #edf5ea #b4c8b3 #1b372e #081412'],
  },
} as const

const THEME = {
  light: `color-scheme:light;--pri:#1d5c38;--pri-ink:#fff;--pri-mute:#ddf0e2;--pri-hover:#174a2d;--flower:#fff;--stem:#1d5c38;--mg:#f2933f;--ca:#fbd75b;--na:#a5d3f7;--k:#a198f2`,
  dark: `color-scheme:dark;--pri:#bce08c;--pri-ink:#14271f;--pri-mute:#37492f;--pri-hover:#d0ebab;--flower:#f6faf2;--stem:#8cc06a;--mg:#e88b38;--ca:#efcb52;--na:#93c6ee;--k:#968ceb`,
}

export type Theme = keyof typeof SHADES

export const shadeList = (theme: Theme) =>
  Object.entries(SHADES[theme]).map(([id, [name, colours]]) => ({ id, name, page: colours.slice(0, 7) }))

const declarations = (theme: Theme, colours: string) =>
  `${THEME[theme]};${colours.split(' ').map((c, i) => `--${NAMES[i]}:${c}`).join(';')}`

export const shadesCss = [
  `:root{${declarations('light', SHADES.light.mint[1])}}`,
  `@media (prefers-color-scheme:dark){:root{${declarations('dark', SHADES.dark.forest[1])}}}`,
  ...(['light', 'dark'] as const).flatMap((theme) =>
    Object.entries(SHADES[theme]).map(([id, [, colours]]) => `:root[data-shade=${id}]{${declarations(theme, colours)}}`),
  ),
].join('\n')
