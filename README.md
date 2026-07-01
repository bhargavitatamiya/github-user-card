# GitHub User Card Explorer

A React-based web application that allows users to search GitHub profiles, view user details including top starred repositories, and save profiles to a watchlist for later reference.

## Features

- **Search GitHub Users**: Search any GitHub user by username to view their profile
- **Profile Display**: Shows avatar, name, bio, followers, following, and public repositories count
- **Top Repositories**: Displays the top 5 most starred repositories for each user
- **Watchlist Feature**: Save users to a watchlist for quick access
- **Local Search**: Filter saved users within the watchlist
- **Statistics Panel**: Shows total users, average followers, and most used programming language
- **Dark Mode**: Toggle between light and dark themes with localStorage persistence
- **Error Handling**: Handles 404 (user not found) and 403 (rate limit) errors gracefully
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## How to Run

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**:
   The app will be available at `http://localhost:5173`

## Tech Stack

- **React** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling framework
- **GitHub API** - Public API for fetching user data

## What I'd Improve With More Time

- **Component Organization**: Split the monolithic `App.jsx` into smaller, reusable components (UserProfile, RepoCard, WatchlistItem, StatsPanel, etc.) for better maintainability and testing.
- **Error Boundary**: Implement React Error Boundary to handle unexpected errors gracefully and provide fallback UI.
- **Loading Skeletons**: Add skeleton loading states for better UX while data is being fetched instead of a simple spinner.
- **Pagination**: Add pagination for repositories to show more than 5 repos, with lazy loading for better performance.
- **Advanced Search**: Add filters for search (by location, language, etc.) and sort options for watchlist.
- **Export/Import**: Add functionality to export watchlist to JSON and import from JSON for backup/restore.
- **Unit Tests**: Add Jest/Vitest tests for critical functions and components to ensure reliability.
- **TypeScript**: Migrate to TypeScript for better type safety and developer experience.
- **API Rate Limiting**: Implement caching strategy to reduce API calls and handle rate limits more gracefully.
- **Accessibility**: Improve ARIA labels, keyboard navigation, and screen reader support for better accessibility.

## What I Got Stuck On

- **Dark Mode Initialization**: Initially, the dark mode wasn't applying correctly on page load from localStorage. Fixed by properly checking for `null` instead of falsy values and explicitly adding the `dark` class to the document element.
- **Tailwind v4 Plugin**: Encountered PostCSS plugin separation error with Tailwind v4. Resolved by using the correct Tailwind v3 configuration with `darkMode: 'class'` for manual dark mode toggling.
