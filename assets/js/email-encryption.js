/**
 * Email encryption for comment form.
 * Provides window.NoCommentCrypto.encryptEmail(email) (RSA-OAEP, Web Crypto API).
 * It does not attach any event listener: the single submit handler lives in
 * _layouts/post.html and calls this function. It rejects on any failure, so the
 * caller must never fall back to sending the email in plaintext.
 */
(function() {
const publicKeyPem = `-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA1HkoughjOBPXuA7k5F8V
1u3W8A2J5S66Drcp39e9gfCeAfIkaiNzxTc+AOR/4nN4n7cwO1Q5Ma2q3GcOXkdY
BkR7Rn0MYia+FUrDch84CHFjehURYyk0ho+YqLH8M3yEBLVZ38XngrgA8ZaOi7nT
pLpvncDNOlMnmB8EkdtCybY+FqRf1+tpsIqQPzJqYNOC3HXDI//MSBu4mCEQIFad
QKMCDzNFv3DmKBROB5b5Na8hvq+CSztFexBvHwVbnLV4QOhDrLYRj7eKMDecEajY
La+AqwmY8Zkwd6UbKD+8rqHVa9EPJZpd3u8KvjemnyoJoYo3E0CzscMP5vOK2B3N
n9a1ejMFWxSmGw12Qsit5Nf6HHBAJ3CctSOMi6+gnf0jqF01altfFnmmb/BIeZa+
TDhw7lp/P4MKH91BVESgozd6GBFoTf+YjqdFbchYrBZvUk6fiaGKyKcTINKdXJpF
IqcfJV+pky/0HBYHaK1kdrucU5yhFmcRXLkOHs3gtcybMi0eAKZtICQ86Dc50aVH
SalJ+DdWHnqs7xb/9fWZLaHWdUhr+8F/HHdH2Ifv7ThGh6mgrxDoOJYh045kwyxm
q88SPCndKcYpZd4/WOhgWtRG+d2IjixcvrgZlzCIUd8zcUj7zWJN6cmY5T9NVdCC
vkWLihGtrHqVRreErdFKlj0CAwEAAQ==
-----END PUBLIC KEY-----`;

  var publicKeyPromise = null;
  function getPublicKey() {
    if (!publicKeyPromise) {
      publicKeyPromise = importPublicKey(publicKeyPem);
    }
    return publicKeyPromise;
  }

  window.NoCommentCrypto = {
    encryptEmail: async function(email) {
      if (!window.crypto || !window.crypto.subtle) {
        throw new Error('Web Crypto API not available');
      }
      return encryptEmail(email, await getPublicKey());
    }
  };

  /**
   * Convert PEM format public key to a CryptoKey object
   */
  async function importPublicKey(pem) {
    /* Remove header, footer, and newlines to get the base64 encoded key */
    const pemContents = pem.replace(/(-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----)/g, '')
                           .replace(/\s/g, '');
    
    /* Convert base64 to ArrayBuffer */
    const binaryDer = base64ToArrayBuffer(pemContents);
    
    /* Import the key */
    return window.crypto.subtle.importKey(
      'spki',
      binaryDer,
      {
        name: 'RSA-OAEP',
        hash: { name: 'SHA-256' }
      },
      false, /* not extractable */
      ['encrypt'] /* can only be used for encryption */
    );
  }

  /**
   * Convert base64 string to ArrayBuffer
   */
  function base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  /**
   * Encrypt email using RSA-OAEP
   */
  async function encryptEmail(email, publicKey) {
    /* Convert email string to ArrayBuffer */
    const encoder = new TextEncoder();
    const data = encoder.encode(email);
    
    /* Encrypt the data */
    const encryptedData = await window.crypto.subtle.encrypt(
      {
        name: 'RSA-OAEP'
      },
      publicKey,
      data
    );
    
    /* Convert encrypted ArrayBuffer to base64 string */
    return arrayBufferToBase64(encryptedData);
  }

  /**
   * Convert ArrayBuffer to base64 string
   */
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }
})();
