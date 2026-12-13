# FindIt — Project Structure

```text
Campus lost and found/
├── .env.example                 # Firebase public env template (VITE_FIREBASE_*)
├── firestore.rules              # Cloud Firestore Security Rules
├── firestore.indexes.json       # Composite Firestore query indexes
├── storage.rules                # Firebase Storage Security Rules
├── index.html                   # App shell & Google Fonts (Inter, Plus Jakarta Sans)
├── package.json                 # Dependencies & scripts
├── vite.config.ts               # Vite + React + Tailwind v4 config
├── public/
│   └── firebase-messaging-sw.js # FCM background push service worker
└── src/
    ├── App.tsx                  # Route definitions with React.lazy code splitting
    ├── index.css                # Tailwind v4 & FindIt design tokens
    ├── main.tsx                 # React root mount
    ├── components/
    │   ├── ConfirmDialog.tsx    # Reusable confirmation modal
    │   ├── DashboardLayout.tsx  # Collapsible student/admin sidebar & top bar
    │   ├── Footer.tsx           # Landing & public footer
    │   ├── ItemCard.tsx         # Grid/List item card with lazy image loading
    │   ├── Logo.tsx             # FindIt brand mark
    │   ├── Navbar.tsx           # Sticky blurred navigation bar
    │   └── QuickViewModal.tsx   # Quick-view item modal
    ├── context/
    │   ├── AppDataContext.tsx   # Firestore real-time state + local demo fallback
    │   └── AuthContext.tsx      # Firebase Auth state + profile sync
    ├── data/
    │   └── seedData.ts          # Default categories, campus locations & demo seed
    ├── lib/
    │   ├── firebase.ts          # Centralized Firebase App, Auth, Firestore, Storage, FCM
    │   └── utils.ts             # Formatting, ID & image compression helpers
    ├── pages/
    │   ├── AdminDashboardPage.tsx
    │   ├── BrowseItemsPage.tsx
    │   ├── CampusMapPage.tsx
    │   ├── DashboardOverviewPage.tsx
    │   ├── ItemDetailsPage.tsx
    │   ├── LandingPage.tsx
    │   ├── LoginPage.tsx
    │   ├── MessagesPage.tsx
    │   ├── MyReportsPage.tsx
    │   ├── NotificationsPage.tsx
    │   ├── ProfileSettingsPage.tsx
    │   ├── RecoveryRequestsPage.tsx
    │   ├── RegisterPage.tsx
    │   ├── ReportItemPage.tsx
    │   ├── ResetPasswordPage.tsx
    │   ├── SavedItemsPage.tsx
    │   ├── SmartMatchesPage.tsx
    │   └── VerifyEmailPage.tsx
    ├── services/
    │   ├── firestoreService.ts  # Modular Firestore CRUD & onSnapshot listeners
    │   ├── matchingEngine.ts    # Weighted Smart Matching scoring algorithm
    │   └── storageService.ts    # Firebase Storage upload, validation & cleanup
    └── types/
        └── index.ts             # Shared TypeScript interfaces
```
