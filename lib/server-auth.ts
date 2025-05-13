import { cookies } from "next/headers"

export async function auth() {
  const token = cookies().get("ippis_token")?.value
  const user = cookies().get("ippis_user")?.value

  if (!token) {
    return null
  }

  try {
    const parsedUser = JSON.parse(user || "{}")

    return {
      user: {
        id: parsedUser.id,
        name: parsedUser.username,
        email: parsedUser.email,
        role: parsedUser.role,
      },
    }
  } catch (error) {
    console.error("Error parsing user from cookie:", error)
    return null
  }
}

export async function setAuthCookies(response, token, user) {
  cookies().set({
    name: "ippis_token",
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  })

  cookies().set({
    name: "ippis_user",
    value: JSON.stringify(user),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  })

  return response
}

export async function clearAuthCookies() {
  cookies().delete("ippis_token")
  cookies().delete("ippis_user")
}
