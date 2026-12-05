# E3-21

| Obszar | Zmiana | Kadry |
|---|---|---|
| W-3 | Reflektory mają krótki wysięgnik, korpus i jasny klosz przy suficie. Tyły tabliczek są dębowe. Cokół Hero i kiosk dostały dębowy korpus, a ekran kiosku licuje z betonowym blatem. Na cokole stoi model w rozmiarze 1:1, zgodnym z pierwszym ujęciem Reveal. | `time-hourglass-*`, `digital-*`, `scale-hero-from-3.2m-*`, `scale-kiosk-*` |
| D-3 | Kamera dotykowa obejmuje cokół i szczyt rzeźby ze spawnu. | `mobile-atrium-*` |
| D-4 | Lico Ściany dni znajduje się przed tynkiem. Matowa tablica pokazuje wszystkie dni, w tym ułamek ostatniego dnia na osobnym polu. | `wall-of-days-2.8m-*` |
| Scale Reveal | Przycisk lub V w Sali Skali. Cztery podpisy PL/EN na wspólnym zegarze z kamerą. Krótszy odjazd kamery odsłania finał przed portalem. Ograniczony ruch przełącza między kadrami 1 i 4. Escape przywraca widok gracza. | `mobile-scale-reveal-pl-after.png` |

Kadry z eksponatami używają `harness.html`, profilu `example-full`, jakości High i okna 1600 × 900. Skrypt sprawdza, czy teleport utrzymał pozycję. Kadr atrium pochodzi z publicznego dema 390 × 844 z ograniczonym ruchem. `mobile-atrium-before.png` to kadr z E3-14.

Zachowane wczesne ujęcia `digital-spatial-chart-before-initial.png` i `scale-hero-3m-before.png` mają inne pozycje kamery niż zweryfikowane pary wskazane wyżej.

Ponowienie kadrów „po” i testów Reveal:

```powershell
$env:CAPTURE_E3_21 = 'after'
npm run test:e2e -- e2e/e3-21-handoff.spec.ts --output=test-results/e3-21
```

D-5 w E3-14 mierzono przez `__museumAppDebug.teleport`. Pozycję można odczytać z referencji od razu, a etykieta HUD aktualizuje się po raporcie kontrolera w klatce renderowania. Mapa ustawia salę w obsłudze kliknięcia. Teleport z mapy i powrót do atrium anulują rozpoczęty przelot dostępności, który mógł potem nadpisać cel. Test sprawdza też nazwę Sali Czasu po teleporcie z mapy.
