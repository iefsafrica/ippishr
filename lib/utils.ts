export function cn(...inputs: any[]): string {
  let res = ""
  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i]
    if (input == undefined || input == null || typeof input === "boolean") continue
    let str = ""
    if (typeof input === "string" || typeof input === "number") {
      str = input.toString()
    } else if (Array.isArray(input)) {
      str = cn(...input)
    } else if (typeof input === "object") {
      for (const k in input) {
        if (Object.prototype.hasOwnProperty.call(input, k) && input[k]) {
          str += k + " "
        }
      }
    }
    if (str) {
      res += str + " "
    }
  }
  return res.trim()
}

/**
 * Generates a unique ID with an optional prefix
 * @param prefix Optional prefix for the ID
 * @returns A unique string ID
 */
export function generateId(prefix?: string): string {
  const timestamp = Date.now().toString(36)
  const randomStr = Math.random().toString(36).substring(2, 8)
  return prefix ? `${prefix}_${timestamp}_${randomStr}` : `${timestamp}_${randomStr}`
}
