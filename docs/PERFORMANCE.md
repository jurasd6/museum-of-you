# PERFORMANCE

Źródła: PRODUCT §46, installations-mvp §1.3 / §6.3, `src/rendering/budgets.ts`, `src/rendering/quality.ts`.  
Pomiar: `harness.html?quality=<low|medium|high>&profile=example-full` → `window.__museumDebug.stats()` po teleporcie do sali (e2e `performance-budget.spec.ts`).

## 1. Budżety kadru (Low / Medium / High)

Cele globalne kadru (§1.3) — **twarde** w CI (assert e2e):

| Parametr | Low / mobile | Medium | High |
|---|---|---|---|
| DPR (`QUALITY_PRESETS.dpr[1]`) | 1.0 | 1.5 | 2.0 |
| Draw calls / klatka | ≤ 90 | ≤ 160 | ≤ 250 |
| Trójkąty / klatka | ≤ 120 000 | ≤ 350 000 | ≤ 800 000 |
| Frametime (cel, nie CI) | ≤ 33,3 ms (~30 FPS) | ≤ 22,2 ms (~45 FPS) | ≤ 16,7 ms (~60 FPS) |
| Tabliczka CanvasTexture (dłuższy bok) | ≤ 256 px | ≤ 512 px | ≤ 512 px |
| InstancedMesh / ściana | ≤ 1 000 | ≤ 2 000 | ≤ 2 000 |
| Cienie | wyłączone | 1024² | 2048² |

Kod: `FRAME_BUDGETS` w `src/rendering/budgets.ts` (zsynchronizowane z `QUALITY_PRESETS`).

## 2. Budżety hotspotów sal (§2 + §6.3)

Cele **treści sali** (instalacja + lokalna architektura). W atrium widać do 4 sąsiadów (§1.3) — pomiar kadru może być wyższy niż ten wiersz; CI egzekwuje §1.

| Sala | High tris / DC | Medium tris / DC | Low tris / DC |
|---|---|---|---|
| Atrium (arch + rzeźba) | 18 000 / 28 | 12 000 / 28 | 6 500 / 22 |
| Time | 65 000 / 45 | = | = |
| Habits | 140 000 / 55 | = | = |
| Digital | 70 000 / 45 | = | = |
| Future | 22 000 / 26 | = | = |
| Scale (kadr hali) | 250 000 / 25 | 140 000 / 25 | 55 000 / 25 |
| Scale instalacja sama | 220 000 | 120 000 | 45 000 |
| Rzeźba atrium | 4 500 | 3 200 | 2 000 |

## 3. Audyt instancingu i LOD

| Instalacja | Instancing | LOD / cap | Stan (E3-05) |
|---|---|---|---|
| **Scale Room** matryca | 1× `InstancedMesh` | Low ≤1000 / Med+High ≤2000; model `getObjectModel(..., quality)`; Hero zawsze `high` | OK — `scale-layout` + `ScaleRoomView` |
| **object-wall** (ściana kubków) | `InstancedMesh` main + remainder | Cap `capExhibitScale` (Low 1000); LOD geometrii wg `quality` | Naprawione w E3-05 (wcześniej zawsze High + bez capu renderera) |
| **object-stack** | `InstancedMesh` ≤800 | LOD geometrii wg `quality` | OK |
| **wall-of-days** | 1× `InstancedMesh` | Low: `PlaneGeometry`; stride przy dużych profilach | OK — `days-layout` |
| Widoczność sal | — | Bieżąca + sąsiedzi (drzwi); odległe instalacje niemontowane | Dodane E3-05 — `room-visibility.ts` + `Exhibits` / rzeźba |
| Tabliczki 3D | CanvasTexture | Spec §1.3 + `FRAME_BUDGETS`: **Low 256×160**, **Med/High 512×320**; LOD tekstu far/mid/near (audyt §7, E3-10) | OK — bez 1024×648 |

Światła nadal tylko pula lokalna (`SceneLighting`) — bez zmian materiałów (F-15 World).

## 4. Harness i test

- Dev: `/harness.html?quality=low&profile=example-full`
- `window.__museumDebug.quality`, `.stats()`, `.teleport`, `.rooms`
- Vitest: `src/rendering/budgets.test.ts`, `room-visibility.test.ts`
- E2E: `e2e/performance-budget.spec.ts` — po teleporcie czeka na stabilizację tris, fail przy przekroczeniu `FRAME_BUDGETS`

## 5. Tabela pomiarów (`example-full`, Chromium harness)

### 5.1 E3-05 (culling sal + LOD object-wall)

Zmierzono 2026-12-04. Wartości = ostatnia klatka po stabilizacji.

| Sala | Low DC/tris | Medium DC/tris | High DC/tris |
|---|---:|---:|---:|
| atrium | 71 / 11 086 | 106 / 16 474 | 106 / 16 950 |
| time | 30 / 20 098 | 66 / 110 834 | 66 / 156 858 |
| habits | 18 / 22 548 | 65 / 89 232 | 65 / 130 564 |
| digital | 16 / 2 906 | 51 / 7 518 | 51 / 8 630 |
| future | 22 / 19 146 | 44 / 205 678 | 44 / 295 406 |
| scale | 6 / 1 882 | 28 / 105 914 | 28 / 151 206 |

### 5.2 E3-09 (+ contact shadows wariant A)

Zmierzono 2026-12-04 na `agent/architect/E3-09` (main 70dd329 + bloby). +1 DC (`InstancedMesh`), +2×N tris, +1 tekstura alpha.

| Sala | Low DC/tris/tex | Medium DC/tris/tex | High DC/tris/tex | Kadr |
|---|---:|---:|---:|---|
| atrium | 73 / 11 094 / 17 | 109 / 16 626 / 19 | 109 / 17 102 / 19 | ✓ |
| time | 35 / 98 978 / 16 | 72 / 105 762 / 18 | 72 / 106 922 / 18 | ✓ |
| habits | 20 / 22 564 / 7 | 68 / 89 740 / 9 | 68 / 131 072 / 9 | ✓ |
| digital | 18 / 2 958 / 6 | 53 / 7 654 / 8 | 53 / 8 766 / 8 | ✓ |
| future | 27 / 97 998 / 8 | 49 / 195 354 / 10 | 49 / 195 354 / 10 | ✓ |
| scale | 8 / 1 894 / 9 | 30 / 100 314 / 11 | 30 / 100 742 / 11 | ✓ |

**Contact shadows (audyt §6)**

| | |
|---|---|
| Wariant A | Elipsy `PlaneGeometry` + alpha, `y = 0.006`, opacity 0.22–0.28; Low N≤12 (Hero+rzeźba+≤4@8 m); Med≤28; High≤40 |
| Wariant B (SSAO) | **Nie wdrożony** — brak `@react-three/postprocessing` / EffectComposer; Low/mobile i tak bez SSAO; A daje ~80% efektu |
| Shadow maps lamp | Bez zmian (art-dir: max lokalne spoty) |

**Uwagi pomiaru**

- Atrium Medium/High tris (~16–17k) > cel sali §6.3 Medium 12k — w kadrze widać portale do sąsiadów; limity kadru §1.3 trzymane.
- Frametime nie mierzony w CI (headless niestabilny); cele w §1.
- Architektura całego muzeum zawsze montowana (~stały koszt); ciężkie instalacje tylko w salach widocznych.
- Zrzuty: `docs/handoff/E3-09/` (atrium / scale-hero przed·po).
