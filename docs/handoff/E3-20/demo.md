# E3-20 w działającym demo

Zrzuty pochodzą z muzeum otwieranego przez landing. Test Playwright sprawdza EN i PL w Chromium na desktopie (1600 × 900, Auto → Medium) oraz w emulacji dotyku (390 × 844, Auto → Low). Widok tabliczki stosu przeczytanych stron ustawiono 2,8 m od jej środka, licząc od wysokości oczu.

| Kontrola | Dowód |
|---|---|
| W-1. Tabliczka stosu | `demo-*-plaque-2.8m-before.png` z commitu `5419303` i odpowiadający mu `demo-*-plaque-2.8m.png` po poprawkach |
| W-2. Sala Skali | `demo-*-map.png` i `demo-*-scale.png`. Test porównuje nazwę na planie, na liście, w HUD i w panelu eksponatu |
| D-1. Odmiana jednostki | `demo-*-future-panel.png` pokazuje stawkę „8000 kroków” lub „8,000 steps” |
| D-2. Porównania | Test sprawdza długość kroku w Sali Skali i scenariuszu, format książek w stosie stron oraz brak obu dopisków przy kawie |
| D-3. Atrium i mapa dotykowa | `demo-*-mobile-atrium.png` pokazuje start z całym szczytem rzeźby. `demo-*-mobile-map.png` dokumentuje wersję „Tap” lub „Dotknij”. Test przechodzi do Sali Skali dotknięciem planu |

Na Low sposób liczenia jest dostępny w panelu eksponatu zgodnie z §8.1 specyfikacji. Emulacja przeglądarki pozwala sprawdzić układ i dotyk. Odczytu na fizycznym telefonie tu nie mierzono.

Odtworzenie zrzutów w PowerShell

```powershell
$env:CAPTURE_E3_20='1'
npm run test:e2e -- e2e/e3-20-demo.spec.ts
```
