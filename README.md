# Payment Gateway Demo

A fully simulated payment gateway built with **Next.js (App Router)**, **TypeScript (strict)**, **Tailwind CSS + shadcn/ui**, and **Zustand**.

---

## 1. How to run

```bash
npm install
npm run dev   # http://localhost:3000
```

No environment variables, no database, no third-party SDKs required.

---

## 2. Project structure

```
/src
├── app/
│   ├── api/
│   │   └── pay/route.ts            # POST /api/pay — randomized payment outcomes
│   ├── layout.tsx                  # Root layout + Sonner Toaster
│   ├── page.tsx                    # Top-level composition
│   └── globals.css
├── components/
│   ├── ui/                         # shadcn primitives (button, input, table, select…)
│   ├── CardPreview.tsx             # Live, animated credit card preview
│   ├── Header.tsx                  # App header
│   ├── PaymentForm.tsx             # Form wiring, validation, payment submission
│   └── TransactionHistory.tsx      # Filterable + searchable history table
├── store/
│   └── paymentStore.ts             # Zustand global store (status, attempts, transactions)
├── types/
│   └── payment.ts                  # All shared TypeScript types
├── utils/
│   ├── api.ts                      # fetch wrapper for /api/pay + localStorage persistence
│   ├── cardFormatter.ts            # Detect card type, format/mask number, expiry, CVV
│   └── cardValidator.ts            # Per-field validators + Luhn check
└── lib/
    └── utils.ts                    # cn() helper from shadcn
```

---

## 3. Key design decisions

### 3.1 No third-party payment SDK

Payments are simulated server-side in `/app/api/pay/route.ts` using `Math.random()`:

| Roll     | Outcome                      | Server delay                     |
| -------- | ---------------------------- | -------------------------------- |
| `< 0.60` | `{ success: true }`          | ~0.8s                            |
| `< 0.85` | `{ success: false, reason }` | ~0.8s                            |
| `else`   | _(no response)_              | **8s** (triggers client timeout) |

Four realistic decline reasons are randomly chosen for the failure branch (insufficient funds, card declined by issuer, invalid card details, transaction limit exceeded).

### 3.2 localStorage for transaction persistence

Transactions are persisted to `localStorage` via `utils/api.ts` — no backend store needed:

- `saveTransaction()` reads the current list from `localStorage`, upserts by `transactionId`, and writes it back.
- `getTransactions()` reads and returns the list from `localStorage`, returning `[]` on first use.
- The Zustand store (`paymentStore.ts`) calls these utilities and holds the in-memory list for the current session — components never touch `localStorage` directly.

POST is **idempotent**: a retry with the same `transactionId` overwrites the previous entry, so retrying a failed payment doesn't pollute the history with duplicates.

### 3.3 Manual validation (no Zod, no react-hook-form)

`utils/cardValidator.ts` provides one validator per field. `PaymentForm.tsx` manages form state, touched fields, and error messages locally via `useState` and `useCallback`.

Card number validation runs the **Luhn algorithm** plus a length check that depends on detected card type (15 digits for Amex, 16 otherwise). Expiry rejects past dates and auto-pads single-digit months (typing `4` becomes `04/`). Card type detection covers Visa, Mastercard (including the 2221–2720 range), and Amex.

### 3.4 Payment lifecycle as an explicit state machine

`PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout'`
lives in `paymentStore.ts` and drives the entire UI:

- `PaymentForm` is active while `idle`.
- Inline status banners render inside the form for `failed` and `timeout` states.
- The `Pay Now` button is disabled while `processing` (prevents double submit).

### 3.5 Timeout = `AbortController`

`utils/api.ts` creates an `AbortController` per request and arms a 6-second `setTimeout` to call `controller.abort()`. The catch block maps the resulting `AbortError` to `throw new Error("timeout")`, which `PaymentForm` handles separately from other failures.

This cleanly distinguishes the four user-visible failure modes:

1. Business decline (`failed` with reason)
2. Network / non-2xx (`failed` with generic message)
3. Client-side timeout (`timeout`)
4. Successful (`success`)

### 3.6 Retry with idempotent transaction ID

- A `transactionId` is created with `crypto.randomUUID()` on the **first** attempt only.
- The same ID is reused for all subsequent retries.
- `attempts` is tracked in the store; max is **3**. After the third failure the submit button is disabled and a final message is shown.
- Because localStorage is keyed by `transactionId`, retries overwrite the same entry — no duplicate noise in history.

### 3.7 Card preview

`CardPreview.tsx` is a pure render component. It receives `cardNumber`, `cardholderName`, `expiry`, and `cardType` and renders a styled card that:

- masks unentered digits with bullet glyphs,
- uses a different gradient + brand mark per card type (Visa, Mastercard, Amex),
- shows a chip and NFC icon.

Form state is lifted to `page.tsx` via an `onFormDataChange` callback — both `PaymentForm` and `CardPreview` consume the same data without duplicating state.

### 3.8 Strong typing everywhere

`types/payment.ts` is the single source of truth for:
`CardType`, `PaymentStatus`, `PaymentPayload`, `PaymentResponse`, `Transaction`, `FormData`, `FormErrors`.

There is no `any` in the codebase.

---

## 4. Accessibility & UX

- Every input has a real `<label htmlFor=…>`.
- Errors are announced via `aria-describedby` pointing at the per-field error element.
- `sonner` toasts give non-blocking feedback for success / failure / timeout.
- Layout is responsive (stacks on mobile).
- Submit button is disabled until the form is fully valid and disabled again while processing — preventing double submissions.

---

## 5. What the reviewer can try

1. Open `/` and start typing a card number — the preview, brand badge, and CVV length all update live (try `4242…` for Visa, `5555…` for Mastercard, `3782…` for Amex).
2. Submit a valid payment a few times — you'll see a mix of success, decline (with reason), and timeout outcomes.
3. On a failure or timeout, click **Retry** — the transaction ID stays the same and the **Attempt X of 3** counter advances.
4. After 3 failures, the retry button is disabled and a final message is shown.
5. Switch to the **Transactions** tab — filter by status or search by ID, name, or card. Transactions persist across page refreshes via `localStorage`.

---

## 6. Notes & possible extensions

- Swapping `localStorage` for a real database would only require editing `utils/api.ts` — no component or store changes needed.
- The 6s client timeout vs. 8s server stall is intentional: it forces the client to abort and exercise the timeout path.
- Adding a real card network would just mean replacing the `processPayment()` call in `utils/api.ts`; the store and UI would not change.
