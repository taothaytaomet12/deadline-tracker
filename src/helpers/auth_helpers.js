const crypto = require('crypto');

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) return reject(error);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    const [salt, hashedValue] = String(storedHash || '').split(':');
    if (!salt || !hashedValue) return resolve(false);

    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) return reject(error);
      const hashedBuffer = Buffer.from(hashedValue, 'hex');
      if (hashedBuffer.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(hashedBuffer, derivedKey));
    });
  });
}

module.exports = { hashPassword, verifyPassword };
