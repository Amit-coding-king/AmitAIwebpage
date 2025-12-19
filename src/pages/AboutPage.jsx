import React, { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'

const AboutPage = () => {
  const [count, setCount] = useState(1)
  const [products, setProducts] = useState(null)

  const fetchApi = async () => {
    const response = await fetch("https://fakestoreapi.com/products");
    const data = await response.json();
    console.log(data)
  }

  const increaseCount = () => {
    setCount((chacha) => chacha + 1)
    console.log(count)
  }

  useEffect(() => {
    fetchApi()
  }, [count])
  
  return (
    <>
    
      <Navbar />
      <button className='p-30 bg-red-300' onClick={increaseCount}>Increase Count {count}</button>
    </>
    
  )
}

export default AboutPage