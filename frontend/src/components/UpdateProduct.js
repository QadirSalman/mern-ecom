import api from '../api'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const UpdateProduct = ()=>{
    const [name,setName] = useState("")
    const [category,setCategory] = useState("")
    const [price,setPrice] = useState("")
    const [company,setCompany] = useState("")
    const params = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        const getProductDetails = async () => {
            const response = await api(`/product/${params.id}`)
            if (!response.ok) return
            const result = await response.json()
            if (!result._id) return navigate('/')
            setName(result.name)
            setPrice(result.price)
            setCategory(result.category)
            setCompany(result.company)
        }
        getProductDetails()
    }, [params.id, navigate])

    const updateProduct = async () => {
        let result = await api(`/update-product/${params.id}`,{
            method:'put',
            body: JSON.stringify({name,category,price,company}),
            headers:{
                'Content-Type':'application/json'
            }
        })
        if (!result.ok) return alert("Could not save product")
        navigate('/')
    };

    return(
        <div className='product'>
            <h1>Update Product</h1>
            <input type='text' className='inputBox' placeholder='Enter Name' value={name} onChange={(e)=>setName(e.target.value)}/>
            <input type='text' className='inputBox' placeholder='Enter Price' value={price} onChange={(e)=>setPrice(e.target.value)}/>
            <input type='text' className='inputBox' placeholder='Enter Category' value={category} onChange={(e)=>setCategory(e.target.value)}/>
            <input type='text' className='inputBox' placeholder='Enter Company' value={company} onChange={(e)=>setCompany(e.target.value)}/>
            <button type='button' className='buttonSubmit' onClick={updateProduct}>Update Product</button>
        </div>
    )
}

export default UpdateProduct
