const express = require('express')
const jwt = require('jsonwebtoken')
const sessionKey = require('node:crypto').randomBytes(32)
const cors = require('cors')
const { hashPassword, verifyPassword } = require('./password')
const User = require('./db/User')
const Product = require('./db/Product')
const app = express();
app.use(express.json())
const origin = 'http://localhost:3000'
app.use(cors({ origin, credentials: true }))
app.use((req, resp, next) => {
    if (req.headers.origin && req.headers.origin !== origin) return resp.sendStatus(403)
    next()
})

const validText = value => typeof value === 'string' && value.trim().length > 0

function authenticate(register) {
    return async (req, resp, next) => {
        try {
            const { name, email, password } = req.body || {}
            if (!validText(email) || !validText(password) || (register && !validText(name))) {
                return resp.status(400).json({ result: 'Invalid account details' })
            }
            let user = await User.findOne({ email }).select('+password +passwordHash')
            if (register) {
                if (user) return resp.status(409).json({ result: 'Account already exists' })
                user = await User.create({ name, email, passwordHash: await hashPassword(password) })
            } else {
                if (!user || !await verifyPassword(user, password)) {
                    return resp.status(401).json({ result: 'Invalid credentials' })
                }
                if (!user.passwordHash) {
                    user.passwordHash = await hashPassword(password)
                    user.password = undefined
                    await user.save()
                }
            }
            const token = jwt.sign({ sub: String(user._id) }, sessionKey, { expiresIn: '8h' })
            resp.cookie('session', token, { httpOnly: true, sameSite: 'strict', maxAge: 28800000 })
            resp.json({ _id: user._id, name: user.name, email: user.email })
        } catch (error) {
            next(error)
        }
    }
}

app.get('/',(req,rsp)=>{
    rsp.send("Welcome")
})

app.post('/register', authenticate(true))
app.post('/login', authenticate(false))
app.post('/logout', (req, resp) => resp.clearCookie('session').sendStatus(204))

app.use((req, resp, next) => {
    const token = req.headers.cookie?.match(/(?:^|;\s*)session=([^;]+)/)?.[1]
    try {
        req.userId = jwt.verify(token, sessionKey, { algorithms: ['HS256'] }).sub
    } catch {
        return resp.status(401).json({ result: 'Login required' })
    }
    next()
})

app.param('id', (req, resp, next, id) => {
    if (!/^[0-9a-f]{24}$/i.test(id)) return resp.status(400).json({ result: 'Invalid ID' })
    next()
})

const productFields = ['name', 'price', 'company', 'category']
app.use((req, resp, next) => {
    if (['POST', 'PUT'].includes(req.method) && !productFields.every(key => validText(req.body?.[key]))) {
        return resp.status(400).json({ result: 'Invalid product' })
    }
    next()
})

const route = handler => (req, resp, next) => handler(req, resp).catch(next)

app.post('/add-product', route(async (req,resp)=>{
    const { name, price, company, category } = req.body
    let product = new Product({ name, price, company, category, userId: req.userId })
    let result = await product.save()
    resp.send(result)
}))

app.get('/products', route(async (req,resp)=>{
    let products = await Product.find({ userId: req.userId })
    if(products.length>0){
        resp.send(products)
    }else{
        resp.send({
            result:'No Products Available'
        })
    }
}))

app.delete('/delete-product/:id',route(async (req,resp)=>{
    let result = await Product.deleteOne({_id:req.params.id, userId: req.userId})
    resp.send(result)
}))

app.get('/product/:id',route(async (req,resp)=>{
    let result = await Product.findOne({_id:req.params.id, userId: req.userId})
    if(result){
        resp.send(result)
    }else{
        resp.send({result:'Product Not Available'})
    }
}))

app.put('/update-product/:id',route(async (req,resp)=>{
    const { name, price, company, category } = req.body || {}
    let result = await Product.updateOne({_id:req.params.id, userId: req.userId},
        {
            $set:{ name, price, company, category }
        }
    )
    resp.send(result)
}))

app.get('/search/:keyword', route(async (req, resp) => {

    if (req.params.keyword.length > 128) return resp.status(400).json([])
    const keyword = req.params.keyword.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&')
    let result = await Product.find({
        userId: req.userId,
        "$or":[
            {name:{$regex:keyword}},
            {company:{$regex:keyword}},
            {price:{$regex:keyword}},
            {category:{$regex:keyword}},
        ]
    })
    resp.send(result)
}))

app.use((error, req, resp, next) => {
    resp.status(error.status || 500).json({ result: 'Request failed' })
})

if (require.main === module) {
    require('./db/config')
    app.listen(8000, 'localhost')
}
module.exports = app
