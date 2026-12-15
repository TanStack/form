// Mock the signed-in user's profile. A new GET always returns the original profile.
export async function getProfile() {
  return { id: 'user-1', username: 'alex' }
}

export async function updateProfile(id: string, username: string) {
  if (username === 'admin') return null

  return { id, username }
}
