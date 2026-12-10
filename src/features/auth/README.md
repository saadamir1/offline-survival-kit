# Auth (optional stub)

## What ships

- `auth-store.ts` — session in **SecureStore** (not AsyncStorage)
- `AuthGate` — blocks tabs only when `requireAuth === true`
- Demo sign-in on Settings (and AuthGate) for smoke tests

## Default

`requireAuth` is **false**. Offline / docs / survival apps ignore auth.

## Product fork that needs login

1. `useAuthStore.getState().setRequireAuth(true)` early (or persist a product flag).
2. Replace demo `setSession` with your vendor (Supabase, Firebase, Nest JWT, etc.).
3. Keep access token for HTTP; refresh strategy is product-owned.
4. Do **not** put refresh tokens in AsyncStorage.

## Not included (on purpose)

- Full OAuth / social login UI
- Password reset flows
- Multi-tenant org switchers

Those are product-specific — wire when a fork needs them.
