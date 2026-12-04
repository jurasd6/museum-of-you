# E3-15 — usunięcie pasków i stojących tablic z atrium

## Przyczyna (potwierdzona na kadrach „przed”)
- **Pasek nad przejściem** = `SignpostMesh` (drogowskaz 3,2 × 0,32 m, dolna krawędź 3,39 m, nad nadprożem portalu 3,2 m). Ramka i tekstura były ciemne, a obrót był odwrócony (`rotationForInwardFacing` ustawiał przód panelu do ściany), więc od wnętrza widać było czarny tył.
- **Czarny pas w otworze zachodnim** = tablica tytułowa (`buildAtriumTitlePose`): stała w miejscu przejścia (x 0,08; z 10,4–13,6) i odwrócona tyłem do odwiedzającego. Ta sama inwersja obrotu.
- **Czarny prostokąt za rzeźbą na starcie** = ta sama tablica tytułowa, widoczna tylko częściowo za totemem.
- **Stojące tablice top statystyk** (`TopStatMesh`, słupek + panel) usunięte.

## Co zrobiono
- Usunięto `SignpostMesh`, `TopStatMesh`, `drawSignpost`, `drawTopStat`, `buildAtriumTopStatPoses`, `TOP_STAT_LATERAL` i powiązane propsy/klucze i18n (`atrium.topStatsTitle`, `atrium.arrow.*`).
- Naprawiono obrót paneli ściennych (przód do wnętrza atrium).
- Tablica tytułowa i mapa przesuwane wzdłuż ściany tak, by nie zasłaniały przejść.
- Top statystyki i kierunki do sal pozostają tekstem w katalogu (`TextCatalog`, EN/PL).
- Nie zmieniono architektury otworów, ościeżnic (`architecture-boxes.ts`), kolizji ani mapy.

## Ujęcia
- `start-before/after.png` — start publiczny dema.
- `atrium-side-before/after.png` — ujęcie boczne od startu.
- `door-atrium-a/b-before/after.png` — przejście atrium ↔ galeria, z obu stron.
- `door-gallery-a/b-before/after.png` — galeria ↔ atrium od strony sali.

Odtworzenie: `CAPTURE_E3_15=before|after npx playwright test e2e/e3-15-atrium.spec.ts -g captures`.
