const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    name:String,
    email:String,
    password: { type: String, select: false }, // Legacy accounts only
    passwordHash: { type: String, select: false }
})

module.exports = mongoose.model('users',userSchema)
