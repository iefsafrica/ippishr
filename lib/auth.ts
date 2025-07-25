export async function login(username, password) {
  // Simulate authentication
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (username === "admin" && password === "admin123") {
    return true
  } else {
    return false
  }
}
