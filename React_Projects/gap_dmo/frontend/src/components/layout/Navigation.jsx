import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Container } from './Container';

export function Navigation() {
  const { brands } = useSelector((state) => state.brands);

  return (
    <nav className="bg-white">
      <div className="flex items-center justify-between py-4">
        <div className="flex items-center space-x-8">
          {brands.map((brand) => (
            <div key={`nav-brand-${brand.id}`} className="relative group">
              <Link
                to={`/products/${brand.name}`}
                className="text-white bg-black p-2.5"
              >
                {brand.name}
              </Link>
              {brand.categories?.length > 0 && (
                <div className="absolute left-0 top-full bg-white border border-black mt-px w-48 hidden group-hover:block z-50">
                  {brand.categories.map((category) => (
                    <Link
                      key={`nav-category-${brand.id}-${category.id}`}
                      to={`/products/${brand.name}/${category.name}`}
                      className="block px-4 py-2 hover:bg-black hover:text-white"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}

            </div>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navigation;