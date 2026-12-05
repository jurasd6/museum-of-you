import type { ComponentType } from 'react'
import type { Exhibit, Room } from '../../../core/schema'
import type { Quality } from '../../../rendering/quality'

/**
 * Teksty tabliczki 3D — gotowe stringi od aplikacji (język, formatowanie liczb, etykiety FACT/CALCULATED/ESTIMATE).
 * Kod sceny nie zawiera żadnych tekstów dla użytkownika.
 */
export interface ExhibitLabel {
  readonly title: string
  /** Główna wartość z jednostką, np. „10 037 cups”. */
  readonly value: string
  /** Krótka etykieta rodzaju, np. „ESTIMATE”. */
  readonly kindLabel: string
  /** Jedno zdanie „o co chodzi” (opis eksponatu); tabliczka rysuje je blisko, gdy się mieści. */
  readonly what?: string
  /** Zwięzła linijka metody („jak policzono”). */
  readonly method: string
  /** Legenda skali, np. „1 model = 10 cups”; tylko dla ścian przedmiotów w trybie groups. */
  readonly scaleLegend?: string
  /** Wskazówka u dołu, np. „[E] Details”. */
  readonly hint: string
}
export type ExhibitLabels = (exhibit: Exhibit) => ExhibitLabel

/** Tabliczka sali bez eksponatów (brak danych) — gotowe teksty od aplikacji (klucz i18n `room.empty`). */
export interface EmptyRoomLabel {
  readonly title: string
  /** Wyjaśnienie, np. jak uzupełnić dane. */
  readonly description?: string
}
export type EmptyRoomLabels = (room: Room) => EmptyRoomLabel

/**
 * Układ lokalny widoku: początek = środek dolnej ściany bryły `exhibit.size` (XZ środka obrysu, Y dołu),
 * przód eksponatu = lokalne +Z. Scena ustawia grupę w `exhibit.position` i obraca ją o `exhibit.yaw` wokół Y
 * (yaw 0 → front na południe, +Z). Montaż ścienny: tył bryły (−Z) przylega do ściany.
 */
export interface ExhibitViewProps {
  readonly exhibit: Exhibit
  /** Teksty tabliczki; bez nich widok pomija tabliczkę. */
  readonly label?: ExhibitLabel | undefined
  /** Fabryka tabliczek dla pochodnego eksponatu (np. aktywny kandydat Scale Room); brak = tylko `label`. */
  readonly labelFor?: ExhibitLabels | undefined
  /** Ustawienie aplikacji / `prefers-reduced-motion` — wyłącza dekoracyjne animacje (Scale, Future). */
  readonly reducedMotion?: boolean | undefined
  /** Preset jakości sceny (LOD matrycy / rig świateł §6). */
  readonly quality?: Quality | undefined
  /** Aktywny model Scale Room, zsynchronizowany z podpisem Reveal. */
  readonly onScaleActivityChange?: ((activity: string) => void) | undefined
}
export type ExhibitView = ComponentType<ExhibitViewProps>
