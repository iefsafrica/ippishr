import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Get the pathname of the request
  const path = request.nextUrl.pathname

  // Define paths that are considered public (don't require authentication)
  const isPublicPath =
    path === "/auth/login" ||
    path === "/auth/forgot-password" ||
    path === "/" ||
    path.startsWith("/api/") ||
    path === "/register" ||
    path === "/track"

  // Check if the path starts with /admin
  const isAdminPath = path.startsWith("/admin")

  // Get the token from cookies
  const token = request.cookies.get("ippis_token")?.value

  // For demo purposes, always consider the user authenticated
  // This will prevent redirects to login page during development
  const isAuthenticated = true // Set to true for demo purposes

  // If the path is an admin path and there's no token, redirect to login
  // But for demo purposes, we'll skip this check
  if (isAdminPath && !isAuthenticated && !token) {
    return NextResponse.redirect(new URL("/auth/login", request.url))
  }

  // If the path is login and there's a token, redirect to admin dashboard
  if (path === "/auth/login" && (isAuthenticated || token)) {
    return NextResponse.redirect(new URL("/admin", request.url))
  }

  // Continue with the request
  return NextResponse.next()
}

// Configure the middleware to run on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
}
