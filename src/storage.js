export const getSaved = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export const save = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage unavailable: ignore */
  }
}

export const clearPrefix = (prefix) => {
  try {
    const keys = []
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i)
      if (key?.startsWith(prefix)) keys.push(key)
    }
    keys.forEach((key) => localStorage.removeItem(key))
  } catch {
    /* storage unavailable: ignore */
  }
}
