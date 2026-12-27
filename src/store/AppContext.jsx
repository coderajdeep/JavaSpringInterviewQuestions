import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

function usePersisted(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(val))
    } catch {
      /* ignore quota errors */
    }
  }, [key, val])
  return [val, setVal]
}

export function AppProvider({ children }) {
  const [theme, setTheme] = usePersisted('jsp.theme', 'dark')
  // bookmarks: { [globalId]: true }
  const [bookmarks, setBookmarks] = usePersisted('jsp.bookmarks', {})
  // progress: { [globalId]: 'got' | 'almost' | 'review' }
  const [progress, setProgress] = usePersisted('jsp.progress', {})

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    [setTheme],
  )

  const toggleBookmark = useCallback(
    (id) =>
      setBookmarks((b) => {
        const next = { ...b }
        if (next[id]) delete next[id]
        else next[id] = true
        return next
      }),
    [setBookmarks],
  )

  const setStatus = useCallback(
    (id, status) =>
      setProgress((p) => {
        const next = { ...p }
        if (status == null) delete next[id]
        else next[id] = status
        return next
      }),
    [setProgress],
  )

  const resetProgress = useCallback(() => setProgress({}), [setProgress])

  const value = {
    theme,
    toggleTheme,
    bookmarks,
    toggleBookmark,
    bookmarkCount: Object.keys(bookmarks).length,
    progress,
    setStatus,
    resetProgress,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
