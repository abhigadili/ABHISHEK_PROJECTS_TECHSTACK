import { Link } from 'react-router-dom'
import './PromoSection.css'

const PromoSection = () => {
  return (
    <section className="promo-section">
      <div className="container">
        <div className="promo-grid">
          <div className="promo-item">
            <div className="promo-content">
              <h3>Summer Sale</h3>
              <p>Up to 50% off select styles</p>
              <Link to="/category/sale" className="btn btn-secondary">Shop Now</Link>
            </div>
          </div>
          
          <div className="promo-item">
            <div className="promo-content">
              <h3>New Arrivals</h3>
              <p>Fresh styles for the season</p>
              <Link to="/category/new-arrivals" className="btn btn-secondary">Discover</Link>
            </div>
          </div>
          
          <div className="promo-item">
            <div className="promo-content">
              <h3>Free Shipping</h3>
              <p>On orders over $50</p>
              <Link to="/shipping" className="btn btn-secondary">Learn More</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PromoSection
