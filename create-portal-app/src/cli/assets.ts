import { copyFileSync, existsSync, mkdirSync } from 'fs'
import { dirname, extname, join, resolve } from 'path'
import type { ScaffoldOptions } from '../templates/types'

/** Bundled defaults live at <package-root>/assets; dist/cli/index.js → ../../assets. */
const BUNDLED_DIR = join(__dirname, '..', '..', 'assets')

export interface ResolvedAssets {
  /** public/-relative target paths actually written, for use in generated code. */
  heroVideo: string
  heroPoster: string
  banner: string
  logo: string
  titleBadge: string
  poweredBy: string
}

function copyOne(userPath: string | undefined, bundledName: string, targetRel: string, outDir: string): string {
  const useUserFile = !!userPath && existsSync(resolve(userPath))
  const source = useUserFile ? resolve(userPath!) : join(BUNDLED_DIR, bundledName)
  // keep the user's file extension if it differs from the default target
  const finalRel = useUserFile
    ? targetRel.replace(/\.[a-z0-9]+$/i, extname(source))
    : targetRel
  const target = join(outDir, 'public', finalRel)
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(source, target)
  return '/' + finalRel.replace(/\\/g, '/')
}

/** Copies user-provided or bundled NRAI assets into <outDir>/public. Returns URL paths. */
export function copyAuthAssets(o: ScaffoldOptions, outDir: string): ResolvedAssets {
  return {
    heroVideo:  copyOne(o.heroVideoPath,  'hero-loop.mp4',   'login/hero-loop.mp4', outDir),
    heroPoster: copyOne(o.heroPosterPath, 'hero-flag.png',   'login/hero-flag.png', outDir),
    banner:     copyOne(o.bannerPath,     'banner.jpg',      'login/banner.jpg',    outDir),
    logo:       copyOne(o.logoPath,       'logo.svg',        'brand/logo.svg',      outDir),
    titleBadge: copyOne(o.titleBadgePath, 'title-badge.png', 'brand/title-badge.png', outDir),
    poweredBy:  copyOne(undefined,        'powered-by.svg',  'brand/powered-by.svg',  outDir),
  }
}
