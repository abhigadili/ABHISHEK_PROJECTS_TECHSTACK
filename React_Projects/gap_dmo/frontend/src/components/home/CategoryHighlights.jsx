import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import './CategoryHighlights.css'

const CategoryHighlights = () => {
  const categories = useSelector(state => state.categories.items)

  return (
    <div className="category-highlights">
      {categories.map(category => (
        <Link
          to={`/category/${category}`}
          className="category-card"
          key={category}
        >
          <h3 className="category-name">{category}</h3>
        </Link>
      ))}
      sdfsdf
    </div>
  )
}

export default CategoryHighlights
