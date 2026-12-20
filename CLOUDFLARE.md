# Wdrożenie na darmowym Cloudflare Pages

Aplikacja jest przygotowana tak, aby działała **bez utraty żadnej funkcji** zarówno lokalnie / w AI Studio (`server.ts`), jak i na darmowym **Cloudflare Pages** (frontend w `dist/` + backend w `functions/api/chat/`).

Cały zbudowany projekt zajmuje ok. **3,1 MB** (z czego 2,2 MB to oryginalne nagranie MP3), więc bez problemu mieści się w darmowych limitach Cloudflare Pages (25 MB na plik).

## 1. Jak działa API (dowolny klucz bez zmian w kodzie)

Wszystkie zapytania do modelu AI idą wyłącznie przez stronę serwerową (`/api/chat/lucia`, `/api/chat/kuba`, `/api/chat/mama`). Klucz API nigdy nie trafia do przeglądarki.

Wspólne prompty, kryteria sprawdzania Kuby i walidacja wiadomości znajdują się w jednym pliku:
- `shared/chatPrompts.ts`

Korzystają z niego jednocześnie:
- `server.ts` (AI Studio / lokalny Node.js)
- `functions/api/chat/*.ts` (Cloudflare Pages Functions)

Dzięki temu klucz i model ustawiasz wyłącznie przez zmienne środowiskowe:
- `GEMINI_API_KEY` *(wymagane, jako Secret)* — Twój klucz Gemini API (lub inny klucz Google AI Studio).
- `GEMINI_MODEL` *(opcjonalne)* — domyślnie `gemini-helium`. Możesz zmienić np. na inny obsługiwany model bez edycji kodu.
- `GEMINI_API_BASE_URL` *(opcjonalne)* — domyślnie `https://generativelanguage.googleapis.com` (musi zaczynać się od `https://`).

## 2. Wdrożenie krok po kroku na Cloudflare Pages

1. Wrzuć repozytorium projektu na swoje konto **GitHub** (lub GitLab).
2. Wejdź do panelu [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Wybierz repozytorium i ustaw konfigurację budowania:
   - **Framework preset**: `Vite` (lub `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Kliknij **Save and Deploy**.
   Cloudflare automatycznie wykryje folder `functions/` i uruchomi endpointy `/api/chat/lucia`, `/api/chat/kuba`, `/api/chat/mama`.
5. Dodaj klucz API w **Settings** → **Variables and Secrets** → **Production**:
   - `GEMINI_API_KEY` (typ: **Secret**)
   - opcjonalnie `GEMINI_MODEL` (typ: Text, np. `gemini-helium`)
   - opcjonalnie `GEMINI_API_BASE_URL` (typ: Text)
6. Po zapisaniu zmiennych uruchom **Retry deployment** w zakładce **Deployments**, aby funkcje wczytały nowe sekrety.

## 3. Własna domena

W projekcie Cloudflare Pages otwórz **Custom domains** → **Set up a custom domain** i wpisz swoją domenę (lub użyj darmowego adresu `*.pages.dev`, który Cloudflare daje od razu).

## 4. Test lokalny w trybie Cloudflare (opcjonalnie)

```bash
npm run build
npx wrangler pages dev dist --binding GEMINI_API_KEY=TWÓJ_KLUCZ
```
