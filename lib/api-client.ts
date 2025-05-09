"use server"

/**
 * Makes a GET request to the API
 */
export async function apiGet(endpoint: string, token?: string) {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const response = await fetch(`${process.env.API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers,
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error(`API GET error for ${endpoint}:`, error)
    throw error
  }
}

/**
 * Makes a POST request to the API
 */
export async function apiPost(endpoint: string, data: any, token?: string) {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const response = await fetch(`${process.env.API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error(`API POST error for ${endpoint}:`, error)
    throw error
  }
}

/**
 * Makes a PUT request to the API
 */
export async function apiPut(endpoint: string, data: any, token?: string) {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const response = await fetch(`${process.env.API_BASE_URL}${endpoint}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error(`API PUT error for ${endpoint}:`, error)
    throw error
  }
}

/**
 * Makes a DELETE request to the API
 */
export async function apiDelete(endpoint: string, token?: string) {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const response = await fetch(`${process.env.API_BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers,
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error(`API DELETE error for ${endpoint}:`, error)
    throw error
  }
}
