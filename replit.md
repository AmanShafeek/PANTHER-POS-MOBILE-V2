# PantherPOS Mobile

A premium dark-themed mobile POS companion app built with Expo React Native.

## Architecture

- **Frontend**: Expo Router with file-based routing, React Native
- **Backend**: Express.js on port 5000 (API + landing page)
- **State**: Local mock data (AsyncStorage ready), React Query for API
- **Font**: DM Sans (Google Fonts via @expo-google-fonts/dm-sans)
- **Theme**: Premium dark amber/gold — Colors defined in constants/colors.ts

## Screens

### Tabs
- `app/(tabs)/index.tsx` — Home Dashboard (KPIs, quick actions, recent bills, cash position)
- `app/(tabs)/billing.tsx` — POS Billing (product grid, cart, checkout modal)
- `app/(tabs)/products.tsx` — Inventory (grid/list toggle, group filters, stock alerts)
- `app/(tabs)/customers.tsx` — CRM (customer directory, KPI bar, ledger modal)
- `app/(tabs)/more.tsx` — More (accounting, cash, reports, notifications, settings)

### Stack Screens
- `app/accounting.tsx` — Accounting (period selector, indicators, balances, vouchers)
- `app/cash.tsx` — Cash Management (session, denomination calculator, history)
- `app/reports.tsx` — Reports (period picker, bar chart, report hub)
- `app/notifications.tsx` — Notifications (category filter, alert cards, mark read)
- `app/checkout.tsx` — Checkout (payment method, collect, success screen)

## Key Decisions
- Dark UI throughout (#0A0A0F background, #F59E0B amber accent)
- NativeTabs with liquid glass on iOS 26+, classic Tabs with BlurView fallback
- DM Sans font for clean, modern typography
- All data is mock/static — backend integration ready via `lib/query-client.ts`
- No database configured (uses mock data for fast UI development)

## Workflows
- `Start Frontend`: npx expo start (port 8081)
- `Start Backend`: npm run server:dev (port 5000)
