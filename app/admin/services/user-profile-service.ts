import type { AdminUser } from "@/types/admin-database"

/**
 * Service for managing user profile data
 */
export class UserProfileService {
  /**
   * Fetches the current user's profile
   */
  static async getCurrentUser(): Promise<AdminUser | null> {
    try {
      const response = await fetch("/api/admin/auth/me", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      })

      if (!response.ok) {
        if (response.status === 401) {
          return null
        }
        throw new Error(`Error fetching user profile: ${response.statusText}`)
      }

      const data = await response.json()
      return data.user
    } catch (error) {
      console.error("Failed to fetch user profile:", error)
      return null
    }
  }

  /**
   * Updates the user's profile
   */
  static async updateProfile(profileData: Partial<AdminUser>): Promise<AdminUser | null> {
    try {
      const response = await fetch(`/api/admin/users/${profileData.id}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(profileData),
      })

      if (!response.ok) {
        throw new Error(`Error updating profile: ${response.statusText}`)
      }

      const data = await response.json()
      return data.user
    } catch (error) {
      console.error("Failed to update profile:", error)
      return null
    }
  }

  /**
   * Changes the user's password
   */
  static async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/admin/users/${userId}/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      })

      if (!response.ok) {
        throw new Error(`Error changing password: ${response.statusText}`)
      }

      return true
    } catch (error) {
      console.error("Failed to change password:", error)
      return false
    }
  }
}
