# E2-03 — umowa z UI

`new MuseumStore(name?)` otwiera bazę leniwie. Metody asynchroniczne:

- `save(id, snapshot, updatedAt, settings?, assets?)` — `updatedAt` w milisekundach od epoki podaje wywołujący. Wynik `{ok:true}` lub `{ok:false,code}`. Po błędzie pozostaw sesję w pamięci. Przy edycji pominięte ustawienia zostają bez zmian. Profil, migawka i dostarczone zasoby zapisują się atomowo; klucz migawki/zasobu to para `(profileId,id)`.
- `load(profileId,id)` → `{profileId,id,updatedAt,snapshot,settings}` lub `undefined`; `loadProfile(id)`, `loadAsset(profileId,id)` również zwracają `undefined` dla braku. `listMuseums()` → metadane od ostatnio zapisanego. `deleteProfile(id)` usuwa w transakcji wszystkie dane tego profilu. `close()` zamyka połączenie.
- Zmiana zawartości migawki nie zmienia archiwalnych migawek. Odczyt migruje w pamięci; trwały zapis dopiero po `save`.
- `layout` jest opcjonalną pamięcią podręczną. Zapis, eksport i odczyt pomijają ją również w starszych migawkach. Do 3D użyj `generateLayout(snapshot.config)`; seed nie potwierdza zgodności geometrii po edycji.
- `exportMuseum(snapshot,settings?)` → prywatny tekst JSON, `formatVersion:1`; `importMuseum(string | Uint8Array | Blob)` → `Promise<{snapshot,settings}>`. Ustawienia (`language`, `quality`, `reducedMotion`) są w prywatnej kopercie, nie w schemacie rdzenia ani w linku. Plik nie pakuje bajtów przyszłych zdjęć, tylko ich lokalne identyfikatory. Teksty nazw należy pokazywać jako tekst, nie HTML.

Z `src/sharing`:

Share v0 dopuszcza wyłącznie pary identyfikator–jednostka z katalogu Quick (np. `water.total` to szklanki, `count`). Wynik Detailed w litrach pozostaje w prywatnym muzeum; nie przeliczamy litrów na przedmioty.

1. `shareChoices(snapshot)` → publiczne warianty statystyk z pełnymi wartościami i wejściami. Nic nie jest zaznaczone domyślnie. UI pokazuje `source`, `method`, wszystkie wejścia z jednostką i datę `asOf`. Zatwierdzenie dotyczy całej widocznej statystyki. Odznaczenie wejścia wyklucza statystykę.
2. `buildSharePackage(snapshot,{rooms,publicSeed,statistics})` → pakiet do podglądu; `rooms` zawiera atrium (wymóg generatora). Publiczny seed wygeneruj niezależnie od prywatnego, np. `crypto.getRandomValues`; równa wartość jest odrzucona. `statistics` zawiera zatwierdzone kopie z kroku 1. Nieznane nazwy lub niekompletne/nieaktualne wejścia nie przechodzą. Prywatne identyfikatory wielu rekordów jednej aktywności zastępuje `record.N`.
3. `previewShare(pkg)` → niezależna kopia dokładnej treści linku, w tym data, sale, seed i wersje. `encodeShareFragment(pkg,baseUrl?)` → `Promise<string>` z samym `#m=…`; `decodeShareFragment(hash,baseUrl?)` → `Promise<SharePackage>`. W przeglądarce bazą jest bieżący URL; dla innej docelowej trasy i poza przeglądarką podaj absolutny docelowy URL. Limit liczy również ścieżkę i query. Każdy posiadacz linku może przeczytać dane.
4. Publiczna alternatywa: `exportShareFile(pkg)` / `importShareFile(file)` — ta sama projekcja `formatVersion:0`, do 5 MiB. Wspólny czytnik `importMuseumFile(file)` rozróżnia `kind: 'public' | 'private'`; niczego automatycznie nie zapisuje. Nie zastępuj publicznej alternatywy prywatną migawką.

Poza `save`, błędy danych mają postać `MuseumDataError` z `code`:
`quota` (zachowaj sesję i zaproponuj prywatny eksport), `storage`, `unavailable`,
`invalid-selection`, `invalid-schema`, `unsupported-version`, `invalid-json`, `invalid-fragment`,
`url-too-long` lub `too-large` (dla linku zaproponuj **publiczny** plik).
Nie ma serwera, konta ani publikacji. Implementacja nie renderuje wczytanego tekstu.
