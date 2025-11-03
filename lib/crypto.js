/**
 * Utility functions untuk enkripsi dan dekripsi menggunakan AES-GCM dengan Web Crypto API
 */

/**
 * Derive encryption key dari master password menggunakan PBKDF2
 * @param {string} masterPassword - Master password user
 * @param {Uint8Array} salt - Salt untuk PBKDF2
 * @returns {Promise<CryptoKey>} - Encryption key
 */
async function deriveKey(masterPassword, salt) {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(masterPassword),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  )

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

/**
 * Generate random salt (16 bytes)
 * @returns {Uint8Array} - Random salt
 */
export function generateSalt() {
  return crypto.getRandomValues(new Uint8Array(16))
}

/**
 * Generate random IV (12 bytes untuk AES-GCM)
 * @returns {Uint8Array} - Random IV
 */
export function generateIV() {
  return crypto.getRandomValues(new Uint8Array(12))
}

/**
 * Enkripsi password menggunakan AES-GCM
 * @param {string} plaintext - Password yang akan dienkripsi
 * @param {string} masterPassword - Master password user
 * @returns {Promise<{encrypted: string, iv: string, salt: string}>}
 */
export async function encryptPassword(plaintext, masterPassword) {
  const encoder = new TextEncoder()

  const salt = generateSalt()
  const iv = generateIV()

  const key = await deriveKey(masterPassword, salt)

  const plaintextBytes = encoder.encode(plaintext)
  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    plaintextBytes
  )

  const encryptedArray = Array.from(new Uint8Array(encrypted))
  const encryptedBase64 = btoa(String.fromCharCode(...encryptedArray))

  const saltBase64 = btoa(String.fromCharCode(...salt))
  const ivBase64 = btoa(String.fromCharCode(...iv))

  return {
    encrypted: encryptedBase64,
    iv: ivBase64,
    salt: saltBase64,
  }
}

/**
 * Dekripsi password menggunakan AES-GCM
 * @param {string} encryptedBase64 - Encrypted password (base64)
 * @param {string} ivBase64 - IV (base64)
 * @param {string} saltBase64 - Salt (base64)
 * @param {string} masterPassword - Master password user
 * @returns {Promise<string>} - Decrypted password
 */
export async function decryptPassword(encryptedBase64, ivBase64, saltBase64, masterPassword) {
  const decoder = new TextDecoder()

  try {
    const encrypted = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0))
    const iv = Uint8Array.from(atob(ivBase64), c => c.charCodeAt(0))
    const salt = Uint8Array.from(atob(saltBase64), c => c.charCodeAt(0))

    const key = await deriveKey(masterPassword, salt)

    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      encrypted
    )

    return decoder.decode(decrypted)
  } catch (error) {
    throw new Error('Gagal mendekripsi. Master password mungkin salah.')
  }
}

