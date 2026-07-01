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

-Split monolithic App.jsx into smaller reusable components for better maintainability
-Add loading skeletons and pagination for better UX
-Implement unit tests and TypeScript for reliability
-Add export/import functionality for watchlist backup

## What I Got Stuck On

- **Dark Mode Initialization**: Initially, the dark mode wasn't applying correctly on page load from localStorage. Fixed by properly checking for `null` instead of falsy values and explicitly adding the `dark` class to the document element.
- **Tailwind v4 Plugin**: Encountered PostCSS plugin separation error with Tailwind v4. Resolved by using the correct Tailwind v3 configuration with `darkMode: 'class'` for manual dark mode toggling.
