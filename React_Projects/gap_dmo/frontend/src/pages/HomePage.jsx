import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import HeroBanner from '../components/home/HeroBanner'
import CategoryHighlights from '../components/home/CategoryHighlights'
import FeaturedProducts from '../components/home/FeaturedProducts'
import PromoSection from '../components/home/PromoSection'
import './HomePage.css'

const HomePage = () => {
  const products = useSelector(state => state.products.items)
  const featuredProducts = products.slice(0, 4)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="home-page">
      <HeroBanner />
      
      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <CategoryHighlights />
        </div>
      </section>
      
      <section className="section bg-light">
        <div className="container">
          <h2 className="section-title">Featured Products</h2>
          <FeaturedProducts products={featuredProducts} />
          <div className="text-center mt-4">
            <Link to="/category/new-arrivals" className="btn btn-primary">View All New Arrivals</Link>
          </div>
        </div>
      </section>
      
      <PromoSection />
    </div>
  )
}

export default HomePage
