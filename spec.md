# Blood Donor Finder

## Current State

- Home page with blood group + city search (donors or labs)
- Search results page showing donor/lab cards
- Register Donor page (form with name, blood group, city, phone, availability toggle)
- Register Lab page (form with name, city, phone, blood groups)
- Backend with `registerDonor`, `updateDonorAvailability`, `searchDonors`, `searchLabs`, `getAllDonors`, `getAllLabs`
- Authorization component already selected; donors linked to `owner` principal
- Registration page city placeholder says "Karachi" and phone placeholder says "+92 300 1234567" (Pakistan-centric)
- No donor login / dashboard UI exists yet

## Requested Changes (Diff)

### Add
- Donor Dashboard page (`/dashboard`) -- accessible only when logged in (Internet Identity)
  - Shows logged-in donor's own listing(s) with name, blood group, city, phone
  - Toggle to flip `isAvailable` on/off per donor entry via `updateDonorAvailability`
  - Login prompt if not authenticated
- Login / logout button in the Header (Internet Identity)
- Route `/dashboard` added to router

### Modify
- RegisterDonorPage: update city placeholder to an Indian city (e.g., "Mumbai") and phone placeholder to Indian format (e.g., "+91 98765 43210")
- RegisterLabPage: same India-appropriate placeholder updates
- Header: add Login/Logout control using `useInternetIdentity`
- useQueries.ts: add `useMyDonors` (fetch all donors, filter by caller principal) and `useUpdateDonorAvailability` mutation hooks

### Remove
- Nothing removed

## Implementation Plan

1. Update `RegisterDonorPage` city + phone placeholders to India locale
2. Update `RegisterLabPage` city + phone placeholders to India locale
3. Add `useMyDonors` hook (queries `getAllDonors`, filters by `owner` matching current identity principal)
4. Add `useUpdateDonorAvailability` mutation hook
5. Add Login/Logout button to Header component
6. Create `DonorDashboardPage` with:
   - Auth guard: if not logged in, show login prompt
   - List of the logged-in user's registered donors
   - Availability toggle per donor using `updateDonorAvailability`
7. Register `/dashboard` route in App.tsx
8. Add "My Dashboard" nav link in Header for logged-in users
