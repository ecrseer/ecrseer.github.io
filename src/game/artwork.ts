import ship from '../assets/sprites/nave.svg'
import thruster from '../assets/sprites/propulsor.svg'
import drone from '../assets/sprites/drone.svg'
import playerShot from '../assets/sprites/tiro.svg'
import pinkBullet from '../assets/sprites/bala-rosa.svg'
import purpleBullet from '../assets/sprites/bala-roxa.svg'
import explosion from '../assets/sprites/explosao.svg'
import stars from '../assets/bg/estrelas.svg'
import platforms from '../assets/bg/plataformas.svg'
import pipes from '../assets/bg/dutos.svg'

export const TOAST_COLORS = { background: '#05040d', good: '#62f59a', bad: '#ff6b7d' } as const

const sources = {
  ship: { url: ship, width: 72, height: 48 },
  thruster: { url: thruster, width: 24, height: 24 },
  drone: { url: drone, width: 48, height: 24 },
  playerShot: { url: playerShot, width: 10, height: 27 },
  pinkBullet: { url: pinkBullet, width: 26, height: 26 },
  purpleBullet: { url: purpleBullet, width: 24, height: 24 },
  explosion: { url: explosion, width: 576, height: 96 },
  stars: { url: stars, width: 370, height: 592 },
  platforms: { url: platforms, width: 370, height: 592 },
  pipes: { url: pipes, width: 370, height: 66 },
}
export type ArtworkName = keyof typeof sources
export interface Artwork { bitmap: HTMLCanvasElement; width: number; height: number }

const loaded: Partial<Record<ArtworkName, Artwork>> = {}

export const artworkOf = (name: ArtworkName): Artwork | undefined => loaded[name]

export async function loadArtwork(): Promise<void> {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  await Promise.all(Object.entries(sources).map(async ([name, { url, width, height }]) => {
    const image = new Image()
    image.src = url
    await image.decode()
    const bitmap = document.createElement('canvas')
    bitmap.width = Math.round(width * pixelRatio)
    bitmap.height = Math.round(height * pixelRatio)
    bitmap.getContext('2d')?.drawImage(image, 0, 0, bitmap.width, bitmap.height)
    loaded[name as ArtworkName] = { bitmap, width, height }
  }))
}
