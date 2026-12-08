import { Link } from 'react-router-dom'
import ProductCard from '../products/ProductCard'
import './FeaturedProducts.css'

const FeaturedProducts = ({ products }) => {
  return (
    <div className="featured-products">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

export default FeaturedProducts
