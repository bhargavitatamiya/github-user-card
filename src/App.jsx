import { useState, useEffect } from 'react'

function App() {
  const [username, setUsername] = useState('')
  const [userData, setUserData] = useState(null)
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [rateLimit, setRateLimit] = useState(false)
  const [watchlist, setWatchlist] = useState([])
  const [activeTab, setActiveTab] = useState('search')
  const [watchlistSearch, setWatchlistSearch] = useState('')
  const [darkMode, setDarkMode] = useState(false)

  // Load watchlist and dark mode preference from localStorage on mount
  useEffect(() => {
    const savedWatchlist = localStorage.getItem('githubWatchlist')
    if (savedWatchlist) {
      setWatchlist(JSON.parse(savedWatchlist))
    }
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedDarkMode !== null) {
      const isDarkMode = JSON.parse(savedDarkMode)
      setDarkMode(isDarkMode)
      if (isDarkMode) {
        document.documentElement.classList.add('dark')
      }
    }
  }, [])

  // Save watchlist to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('githubWatchlist', JSON.stringify(watchlist))
  }, [watchlist])

  // Save dark mode preference to localStorage and toggle class
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const addToWatchlist = () => {
    if (!userData) return
    
    const exists = watchlist.some(user => user.login === userData.login)
    if (!exists) {
      setWatchlist([...watchlist, { ...userData, repos }])
    }
  }

  const removeFromWatchlist = (login) => {
    setWatchlist(watchlist.filter(user => user.login !== login))
  }

  const isSaved = userData && watchlist.some(user => user.login === userData.login)

  // Calculate stats for watchlist
  const calculateStats = () => {
    if (watchlist.length === 0) {
      return { totalUsers: 0, avgFollowers: 0, mostUsedLanguage: 'N/A' }
    }

    const totalFollowers = watchlist.reduce((sum, user) => sum + user.followers, 0)
    const avgFollowers = Math.round(totalFollowers / watchlist.length)

    // Aggregate languages from all repos
    const languageCount = {}
    watchlist.forEach(user => {
      if (user.repos) {
        user.repos.forEach(repo => {
          if (repo.language) {
            languageCount[repo.language] = (languageCount[repo.language] || 0) + 1
          }
        })
      }
    })

    let mostUsedLanguage = 'N/A'
    let maxCount = 0
    Object.entries(languageCount).forEach(([lang, count]) => {
      if (count > maxCount) {
        maxCount = count
        mostUsedLanguage = lang
      }
    })

    return { totalUsers: watchlist.length, avgFollowers, mostUsedLanguage }
  }

  const stats = calculateStats()

  // Filter watchlist based on search
  const filteredWatchlist = watchlist.filter(user => {
    const searchTerm = watchlistSearch.toLowerCase()
    return (
      user.login.toLowerCase().includes(searchTerm) ||
      (user.name && user.name.toLowerCase().includes(searchTerm))
    )
  })

  const searchUser = async () => {
    if (!username.trim()) {
      setError('Please enter a username')
      return
    }

    setLoading(true)
    setError('')
    setUserData(null)
    setRepos([])
    setRateLimit(false)

    try {
      const userResponse = await fetch(`https://api.github.com/users/${username}`)
      
      if (userResponse.status === 404) {
        setError('User not found')
        setLoading(false)
        return
      }
      
      if (userResponse.status === 403) {
        setRateLimit(true)
        setError('GitHub API rate limit exceeded. Please try again later.')
        setLoading(false)
        return
      }

      if (!userResponse.ok) {
        throw new Error('Failed to fetch user data')
      }

      const userData = await userResponse.json()
      setUserData(userData)

      const reposResponse = await fetch(
        `https://api.github.com/users/${username}/repos?sort=stars&per_page=5`
      )

      if (reposResponse.status === 403) {
        setRateLimit(true)
        setUserData(userData)
        setLoading(false)
        return
      }

      if (reposResponse.ok) {
        const reposData = await reposResponse.json()
        setRepos(reposData)
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchUser()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-bg dark:to-slate-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-dark-text">
            GitHub User Card Explorer
          </h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-3 rounded-lg bg-gray-200 dark:bg-dark-card text-gray-800 dark:text-dark-text hover:bg-gray-300 dark:hover:bg-slate-700 transition-colors"
            title="Toggle dark mode"
          >
            {darkMode ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-1 inline-flex border border-gray-200 dark:border-dark-border">
            <button
              onClick={() => setActiveTab('search')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'search'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-dark-textMuted hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              Search
            </button>
            <button
              onClick={() => setActiveTab('watchlist')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'watchlist'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-dark-textMuted hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              My Watchlist ({watchlist.length})
            </button>
          </div>
        </div>

        {activeTab === 'search' && (
          <>
            <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-6 mb-6 border border-gray-200 dark:border-dark-border">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter GitHub username..."
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-dark-text"
                />
                <button
                  onClick={searchUser}
                  disabled={loading}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-blue-300 transition-colors font-medium"
                >
                  {loading ? 'Searching...' : 'Search'}
                </button>
              </div>

              {error && (
                <div className={`mt-4 p-4 rounded-lg ${
                  rateLimit 
                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200' 
                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'
                }`}>
                  {error}
                </div>
              )}
            </div>

        {loading && (
          <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-8 text-center border border-gray-200 dark:border-dark-border">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600 dark:text-dark-textMuted">Loading user data...</p>
          </div>
        )}

        {userData && !loading && (
          <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-6 mb-6 border border-gray-200 dark:border-dark-border">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <img
                src={userData.avatar_url}
                alt={`${userData.login}'s avatar`}
                className="w-32 h-32 rounded-full border-4 border-gray-200 dark:border-dark-border"
              />
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">
                    {userData.name || userData.login}
                  </h2>
                  <button
                    onClick={addToWatchlist}
                    disabled={isSaved}
                    className={`p-2 rounded-full transition-colors ${
                      isSaved
                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 cursor-not-allowed'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-dark-textMuted hover:bg-yellow-100 dark:hover:bg-yellow-900/30 hover:text-yellow-600 dark:hover:text-yellow-400'
                    }`}
                    title={isSaved ? 'Already saved' : 'Save to watchlist'}
                  >
                    <svg className="w-6 h-6" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </button>
                </div>
                <p className="text-gray-500 dark:text-dark-textMuted mb-3">@{userData.login}</p>
                {userData.bio && (
                  <p className="text-gray-600 dark:text-dark-textMuted mb-4">{userData.bio}</p>
                )}
                <div className="flex flex-wrap justify-center sm:justify-start gap-4">
                  <div className="bg-gray-100 dark:bg-slate-700 px-4 py-2 rounded-lg">
                    <span className="font-bold text-gray-800 dark:text-dark-text">{userData.followers}</span>
                    <span className="text-gray-600 dark:text-dark-textMuted ml-1">Followers</span>
                  </div>
                  <div className="bg-gray-100 dark:bg-slate-700 px-4 py-2 rounded-lg">
                    <span className="font-bold text-gray-800 dark:text-dark-text">{userData.following}</span>
                    <span className="text-gray-600 dark:text-dark-textMuted ml-1">Following</span>
                  </div>
                  <div className="bg-gray-100 dark:bg-slate-700 px-4 py-2 rounded-lg">
                    <span className="font-bold text-gray-800 dark:text-dark-text">{userData.public_repos}</span>
                    <span className="text-gray-600 dark:text-dark-textMuted ml-1">Repos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {repos.length > 0 && !loading && (
          <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-6 border border-gray-200 dark:border-dark-border">
            <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text mb-4">
              Top 5 Most Starred Repositories
            </h3>
            <div className="space-y-4">
              {repos.map((repo) => (
                <div
                  key={repo.id}
                  className="border border-gray-200 dark:border-dark-border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                        <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                          {repo.name}
                        </a>
                      </h4>
                      {repo.description && (
                        <p className="text-gray-600 dark:text-dark-textMuted mt-1">{repo.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center text-gray-600 dark:text-dark-textMuted">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {repo.stargazers_count}
                    </div>
                    {repo.language && (
                      <div className="flex items-center text-gray-600 dark:text-dark-textMuted">
                        <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
                        {repo.language}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
          </>
        )}

        {activeTab === 'watchlist' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stats Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-6 sticky top-8 border border-gray-200 dark:border-dark-border">
                <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text mb-4">
                  Watchlist Stats
                </h3>
                <div className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-dark-textMuted mb-1">Total Users</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{stats.totalUsers}</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-dark-textMuted mb-1">Avg Followers</p>
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.avgFollowers.toLocaleString()}</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-dark-textMuted mb-1">Most Used Language</p>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.mostUsedLanguage}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Watchlist Cards */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-6 mb-6 border border-gray-200 dark:border-dark-border">
                <input
                  type="text"
                  value={watchlistSearch}
                  onChange={(e) => setWatchlistSearch(e.target.value)}
                  placeholder="Search saved users..."
                  className="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-dark-text mb-4"
                />
              </div>

              {filteredWatchlist.length === 0 ? (
                <div className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-8 text-center border border-gray-200 dark:border-dark-border">
                  <p className="text-gray-600 dark:text-dark-textMuted">
                    {watchlist.length === 0 ? 'Your watchlist is empty. Search and save users to get started!' : 'No users match your search.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredWatchlist.map((user) => (
                    <div key={user.login} className="bg-white dark:bg-dark-card rounded-lg shadow-lg p-6 border border-gray-200 dark:border-dark-border">
                      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                        <img
                          src={user.avatar_url}
                          alt={`${user.login}'s avatar`}
                          className="w-20 h-20 rounded-full border-4 border-gray-200 dark:border-dark-border"
                        />
                        <div className="flex-1 text-center sm:text-left">
                          <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                              {user.name || user.login}
                            </h3>
                            <button
                              onClick={() => removeFromWatchlist(user.login)}
                              className="p-2 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                              title="Remove from watchlist"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                          <p className="text-gray-500 dark:text-dark-textMuted mb-2">@{user.login}</p>
                          <div className="flex flex-wrap justify-center sm:justify-start gap-3">
                            <div className="bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-lg text-sm">
                              <span className="font-bold text-gray-800 dark:text-dark-text">{user.followers}</span>
                              <span className="text-gray-600 dark:text-dark-textMuted ml-1">Followers</span>
                            </div>
                            <div className="bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-lg text-sm">
                              <span className="font-bold text-gray-800 dark:text-dark-text">{user.public_repos}</span>
                              <span className="text-gray-600 dark:text-dark-textMuted ml-1">Repos</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
