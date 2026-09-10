# Study Planner Pro 📚

A production-quality React Native (Expo) mobile app to help students plan
study sessions, track assignments, manage exams, and stay productive.

---

## Project Structure

```
StudyPlannerPro/
├── App.js                         ← Entry point, wraps everything
├── app.json                       ← Expo configuration
├── babel.config.js                ← Babel / Reanimated config
├── assets/                        ← Images, icons, fonts
└── src/
    ├── components/                ← Reusable UI pieces
    │   ├── AppHeader.js           ← Top nav bar (title + back button)
    │   ├── EmptyState.js          ← Shown when a list is empty
    │   ├── FormModal.js           ← Slide-up bottom sheet for forms
    │   ├── LoadingScreen.js       ← Full-screen spinner
    │   ├── ProgressBar.js         ← Animated horizontal progress bar
    │   ├── PriorityBadge.js       ← Coloured Low/Medium/High pill
    │   ├── SectionHeader.js       ← "Title  See All →" row
    │   └── SubjectColorPicker.js  ← Row of colour circles
    ├── context/
    │   ├── AppContext.js          ← Global state (subjects, tasks, etc.)
    │   └── AuthContext.js         ← Login / logout state
    ├── navigation/
    │   ├── AppNavigator.js        ← Root: Login vs MainTabs decision
    │   ├── MainTabs.js            ← Bottom tab navigator
    │   └── stacks/
    │       ├── HomeStack.js
    │       ├── TasksStack.js
    │       ├── PomodoroStack.js
    │       ├── StatisticsStack.js
    │       └── MoreStack.js       ← Subjects, Assignments, Exams, Notes
    ├── screens/
    │   ├── SplashScreen.js        ← Animated launch screen
    │   ├── LoginScreen.js         ← Local username/password login
    │   ├── HomeScreen.js          ← Dashboard with stats & quick-view
    │   ├── SubjectsScreen.js      ← Add/Edit/Delete subjects
    │   ├── AssignmentsScreen.js   ← Assignment CRUD + filter/search
    │   ├── TasksScreen.js         ← Daily tasks checklist
    │   ├── PomodoroScreen.js      ← 25/5 Pomodoro timer
    │   ├── ExamsScreen.js         ← Exam countdown calendar
    │   ├── NotesScreen.js         ← Create & search notes
    │   ├── StatisticsScreen.js    ← Charts & progress overview
    │   └── ProfileScreen.js       ← Profile editor + dark mode toggle
    ├── storage/
    │   └── storage.js             ← AsyncStorage wrapper (read/write/delete)
    └── utils/
        ├── constants.js           ← Storage keys, priority values, colours
        ├── helpers.js             ← Date formatting, validation, ID generation
        └── theme.js               ← Light and dark theme definitions
```

---

## Libraries Used

| Library | Purpose |
|---|---|
| `expo` | Managed React Native toolchain |
| `react-native-paper` | Material Design 3 UI components |
| `@react-navigation/native` | Navigation container |
| `@react-navigation/bottom-tabs` | Bottom tab navigator |
| `@react-navigation/stack` | Stack (push/pop) navigator |
| `@react-native-async-storage/async-storage` | Local data persistence |
| `@expo/vector-icons` | MaterialCommunityIcons + others |
| `date-fns` | Date formatting and arithmetic |
| `react-native-safe-area-context` | Safe area insets (notch/nav bar) |
| `react-native-gesture-handler` | Touch gesture system |
| `react-native-reanimated` | Smooth JS animations |
| `expo-splash-screen` | Native splash screen control |

---

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npx expo start

# 3. Scan the QR code with the Expo Go app (Android/iOS)
#    OR press 'a' to open in Android emulator
```

### Prerequisites
- Node.js ≥ 18
- Expo Go app on your phone, OR Android Studio with an emulator

---

## How Data Flows

```
User Action (e.g. Add Task)
        ↓
    Screen (TasksScreen.js)
        ↓ calls
    AppContext.addTask()
        ↓ calls
    storage.addItem() → AsyncStorage.setItem()
        ↓ returns updated array
    Context state updated (setTasks)
        ↓ React re-renders
    All screens that use tasks auto-update
```

The Context API acts as an in-memory cache. AsyncStorage is the persistent
backing store. Every mutation: load → modify → save → update state.

---

## How AsyncStorage Is Used

`src/storage/storage.js` is a thin wrapper:

```js
// Write
await AsyncStorage.setItem(key, JSON.stringify(value));

// Read
const json = await AsyncStorage.getItem(key);
return JSON.parse(json);
```

**Storage keys** (defined in `constants.js`):

| Key | Stores |
|---|---|
| `@studyplanner_user` | User profile object |
| `@studyplanner_subjects` | Array of subjects |
| `@studyplanner_assignments` | Array of assignments |
| `@studyplanner_tasks` | Array of daily tasks |
| `@studyplanner_exams` | Array of exam entries |
| `@studyplanner_notes` | Array of notes |
| `@studyplanner_study_hours` | Total study hours (number) |
| `@studyplanner_settings` | App settings (dark mode, etc.) |
| `@studyplanner_logged_in` | Boolean login flag |

---

## Features Overview

1. **Splash Screen** — animated logo with spring/fade effects
2. **Login** — local auth, any non-empty credentials ≥ 4 char password
3. **Home Dashboard** — greeting, study goal progress, quick stats, upcoming exams, pending assignments
4. **Subjects** — add/edit/delete with custom colour
5. **Assignments** — CRUD, priority badges, overdue detection, search & filter
6. **Tasks** — daily checklist with toggle, search & filter
7. **Pomodoro Timer** — 25/5 with pause/reset, session counter, vibration alert
8. **Exams** — countdown in days, sorted nearest-first
9. **Notes** — searchable, subject-tagged notes
10. **Statistics** — completion rates, study hours, per-subject breakdown
11. **Profile** — name, email, daily goal, avatar colour, dark mode toggle, logout
12. **Dark Mode** — full theme via Context API + React Native Paper
