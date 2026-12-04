import type { Locale } from '../../localization'

export interface MobileControlsLabels {
  readonly region: string
  readonly joystick: string
  readonly lookArea: string
  readonly map: string
  readonly menu: string
  readonly interact: string
}

export const MOBILE_CONTROLS_LABELS: Readonly<Record<Locale, MobileControlsLabels>> = {
  en: {
    region: 'Touch museum controls',
    joystick: 'Movement joystick',
    lookArea: 'Camera look area',
    map: 'Map',
    menu: 'Menu',
    interact: 'Inspect',
  },
  pl: {
    region: 'Sterowanie dotykowe muzeum',
    joystick: 'Joystick ruchu',
    lookArea: 'Strefa rozglądania kamerą',
    map: 'Mapa',
    menu: 'Menu',
    interact: 'Zbadaj',
  },
}
