const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto')
const derive = require('node:util').promisify(scrypt)

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
    const key = await derive(password, salt, 64, {
        N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024
    })
    return salt + ':' + key.toString('hex')
}

async function verifyPassword(user, password) {
    if (!user.passwordHash) {
        // Upgrade old records only after a successful login.
        return typeof user.password === 'string' && user.password === password
    }
    if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(user.passwordHash)) return false
    const candidate = await hashPassword(password, user.passwordHash.split(':')[0])
    return timingSafeEqual(Buffer.from(candidate), Buffer.from(user.passwordHash))
}

module.exports = { hashPassword, verifyPassword }
