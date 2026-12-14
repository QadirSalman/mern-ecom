import api from '../api'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';

const Product = () => {

    const [products, setProducts] = useState([])

    useEffect(() => {
        getProducts()
    },[])

    const getProducts = async () => {
        let result = await api('/products');
        result = await result.json()
        setProducts(result)  
    }

    const deleteProduct = async (id) => {
        let result = await api(`/delete-product/${id}`, {
            method: 'DELETE'
        });
        result = await result.json();
        if (result) {
            getProducts();
        }
    };

    const searchResult = async (event)=>{
        let key = event.target.value
        if(key){
            let result = await api(`/search/${encodeURIComponent(key)}`)
            result = await result.json()
            if(result){
                setProducts(result)
            }
        }else{
            getProducts()
        }
    }
    
    return (
        <div className='product-list'>

            <input type='text' placeholder='Search Product' className='search-product' onChange={searchResult}/>

            <h1>Product</h1>
            <ul>
                <li>S.No</li>
                <li>Name</li>
                <li>Price</li>
                <li>Catgory</li>
                <li>Company</li>
                <li>Action</li>
            </ul>
            {
                products.length>0 ? products.map((item, index) => (
                    <ul key={item._id}>
                        <li>{index+1}</li>
                        <li>{item.name}</li>
                        <li>${item.price}</li>
                        <li>{item.category}</li>
                        <li>{item.company}</li>
                        <li>
                            <button type='button' onClick={()=>deleteProduct(item._id)}>Delete</button>
                            <Link to={"/update/"+item._id}>Update</Link>
                        </li>
                    </ul>
                )) : <h1>No Products Found</h1>
            }
        </div>
    )
}

export default Product
