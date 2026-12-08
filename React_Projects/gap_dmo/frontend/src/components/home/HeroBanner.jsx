import { Link } from 'react-router-dom'
import './HeroBanner.css'

const HeroBanner = () => {
  return (
    <div className="hero-banner">
      <div className="hero-content">
        <h1>Summer Styles Are Here</h1>
        <p>Discover the latest trends for the season</p>
        <div className="hero-buttons">
          <Link to="/category/women" className="btn btn-primary">Shop Women</Link>
          <Link to="/category/men" className="btn btn-primary">Shop Men</Link>
          <Link to="/category/kids" className="btn btn-primary">Shop Kids</Link>
        </div>
      </div>
    </div>
  )
}

export default HeroBanner
