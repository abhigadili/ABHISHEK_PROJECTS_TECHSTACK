import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProductById } from '../data/mockApi'
import { addToCart } from '../store/slices/cartSlice'
import { FaStar, FaStarHalfAlt, FaRegStar, FaTruck, FaExchangeAlt, FaHeart } from 'react-icons/fa'
import './ProductDetailPage.css'

const ProductDetailPage = () => {
  const { productId } = useParams()
  const allProducts = useSelector(state => state.products.items)

  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)

    const loadProduct = async () => {
      try {
        setLoading(true)
        const data = allProducts.find(p => p.sku === productId)
        setProduct(data)

      } catch (err) {
        setError('Product not found')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [productId])

  const handleAddToCart = () => {
    if (!selectedColor || !selectedSize) {
      alert('Please select color and size')
      return
    }

    dispatch(addToCart({
      id: product.id,
      name: product.name,
      price: product.cost,
      image: product.url,
      quantity,
      isReturnOrder: false
    }))

    navigate('/shopping-bag')
  }

  const renderRatingStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`full-${i}`} />)
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half" />)
    }

    const emptyStars = 5 - stars.length
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaRegStar key={`empty-${i}`} />)
    }

    return stars
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading product...</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error || 'Product not found'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    )
  }

  return (
    <div className="product-detail-page">
      <div className="container">
        <div className="product-detail-content">
          <div className="product-gallery">
            <div className="main-image">
              <img src={product.url} alt={product.name} />
            </div>
          </div>

          <div className="product-info">
            <h1 className="product-title">{product.name}</h1>

            <div className="product-meta">
              <div className="product-rating">
                <div className="stars">
                  {renderRatingStars(product.rating)}
                </div>
                <span className="review-count">({product.reviews} Reviews)</span>
              </div>

              <div className="product-price">
                <span className="current-price">${product.cost?.toFixed(2)}</span>

              </div>
            </div>

            <div className="product-description">
              <p>{product.description}</p>
            </div>

            <div className="product-options">
              <div className="option-section">
                <h3>Quantity:</h3>
                <div className="quantity-selector">
                  <button
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  />
                  <button onClick={() => setQuantity(prev => prev + 1)}>
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="product-actions">
              <button className="btn btn-primary add-to-cart-btn" onClick={handleAddToCart}>
                Add to Bag
              </button>
              <button className="btn btn-secondary wishlist-btn">
                <FaHeart /> Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
