# TaskFlow Mobile - Technical Context

## Technology Stack

### Frontend (Mobile)
- **React Native**: Cross-platform mobile framework
- **Expo**: Managed workflow for easier development
- **TypeScript**: Type safety and better DX
- **Expo Router**: File-based routing (v6+)
- **Zustand**: Lightweight state management
- **NativeWind**: Tailwind CSS for React Native
- **React Native Reanimated**: Smooth animations

### Development Tools
- **Node.js**: Runtime environment
- **npm**: Package manager
- **ESLint/Prettier**: Code quality

## Project Structure
```
taskflow_mobile/
├── app/                      # Expo Router screens
│   ├── (auth)/              # Auth screens
│   │   ├── _layout.tsx
│   │   └── login.tsx
│   ├── (admin)/             # Admin screens
│   │   ├── _layout.tsx
│   │   ├── board.tsx
│   │   ├── dashboard.tsx
│   │   ├── projects.tsx
│   │   ├── archive.tsx
│   │   └── team.tsx
│   ├── (worker)/            # Worker screens
│   │   ├── _layout.tsx
│   │   ├── board.tsx
│   │   ├── analytics.tsx
│   │   └── projects.tsx
│   ├── _layout.tsx
│   └── index.tsx
├── components/
│   ├── ui/                  # Base UI components
│   ├── tasks/               # Task-related components
│   ├── dashboard/           # Dashboard components
│   ├── projects/            # Project components
│   └── team/                # Team components
├── store/                   # Zustand stores
├── types/                   # TypeScript types
├── utils/                   # Utilities and constants
├── data/                    # Mock data
└── memory-bank/             # Project documentation
```

## Key Dependencies
```json
{
  "expo": "~54.0.32",
  "expo-router": "^6.0.22",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "zustand": "^5.0.10",
  "nativewind": "^4.2.1",
  "tailwindcss": "^3.4.17",
  "expo-linear-gradient": "^15.0.8",
  "react-native-reanimated": "^4.2.1",
  "react-native-safe-area-context": "^5.6.2",
  "react-native-screens": "^4.20.0",
  "react-native-gesture-handler": "^2.30.0"
}
```

## Configuration Files
- `tailwind.config.js` - Custom theme with TaskFlow colors
- `babel.config.js` - NativeWind and Reanimated plugins
- `metro.config.js` - NativeWind CSS processing
- `app.json` - Expo configuration
- `tsconfig.json` - TypeScript with path aliases

## Development Commands
```bash
npm start       # Start Expo dev server
npm run android # Run on Android
npm run ios     # Run on iOS
npm run web     # Run in browser
```

## State Management Pattern
Using Zustand with the following stores:
- `authStore` - Authentication state with persistence
- `tasksStore` - Tasks and comments management
- `projectsStore` - Projects management
- `usersStore` - Team members management

## Mock Data
Currently using mock data in `data/mockData.ts` for development without backend.

## Future Backend Integration
Planned API endpoints for:
- Auth: `/api/auth/*`
- Tasks: `/api/tasks/*`
- Projects: `/api/projects/*`
- Users: `/api/users/*`
- Analytics: `/api/analytics/*`


