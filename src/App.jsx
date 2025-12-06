import { useMemo, useState } from 'react';
import './App.css';
import {
  faceProduct,
  initialReviews,
  recommendations,
  trouserProduct,
} from './data';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider, useCart } from './contexts/CartContext';
import AuthModal from './components/AuthModal';
import CartDrawer from './components/CartDrawer';

const RatingStars = ({ value, compact = false, onRate }) => {
  const safeValue = Math.max(0, Math.min(5, Number(value) || 0));
  const stars = Array.from({ length: 5 }, (_, i) => i + 1 <= Math.round(safeValue));

  const handleKey = (score, event) => {
    if (!onRate) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onRate(score);
    }
  };

  return (
    <div
      className={`stars ${compact ? 'stars--compact' : ''} ${
        onRate ? 'stars--interactive' : ''
      }`}
    >
      {stars.map((filled, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`star ${filled ? 'star--filled' : ''}`}
          role={onRate ? 'button' : undefined}
          tabIndex={onRate ? 0 : undefined}
          aria-label={onRate ? `Rate ${i + 1} star${i === 0 ? '' : 's'}` : 'Rating'}
          onClick={onRate ? () => onRate(i + 1) : undefined}
          onKeyDown={onRate ? (e) => handleKey(i + 1, e) : undefined}
        >
          <path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.784 1.402 8.174L12 18.896l-7.336 3.86 1.402-8.174L.132 9.21l8.2-1.192z" />
        </svg>
      ))}
      {!compact && <strong>{safeValue.toFixed(1)}</strong>}
    </div>
  );
};

const IconButton = ({ children, onClick, label }) => (
  <button className="icon-only" onClick={onClick} aria-label={label}>
    {children}
  </button>
);

const CATALOG_PLACEHOLDER =
  'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80';

const ProductCard = ({ product, onAdd, onRate }) => (
  <div className="catalog-card">
    <div
      className="catalog-card__image"
      style={{ backgroundImage: `url(${product.image || CATALOG_PLACEHOLDER})` }}
    >
      {product.badge && <span className="badge badge--floating">{product.badge}</span>}
    </div>
    <div className="catalog-card__body">
      <div className="catalog-card__top">
        <div>
          <p className="eyebrow">{product.category || 'Featured'}</p>
          <h4>{product.name}</h4>
        </div>
        <div className="price-tag">${Number(product.price || 0).toFixed(2)}</div>
      </div>
      <p className="muted tiny">{product.description || 'Fresh drop from our studio.'}</p>
      <div className="catalog-card__footer">
        <div className="rating-control">
          <RatingStars value={product.rating} compact onRate={(score) => onRate(product.id, score)} />
          <span className="muted tiny">Tap to rate</span>
        </div>
        <button className="pill" onClick={() => onAdd(product)}>
          Add
        </button>
      </div>
    </div>
  </div>
);

const AddProductForm = ({ onCreate }) => {
  const [form, setForm] = useState({
    name: '',
    price: '',
    category: 'Featured',
    badge: 'New',
    image: '',
    description: '',
    rating: 4.5,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return;
    onCreate(form);
    setForm({
      name: '',
      price: '',
      category: 'Featured',
      badge: 'New',
      image: '',
      description: '',
      rating: 4.5,
    });
  };

  return (
    <div className="catalog-form">
      <h4>Add a product</h4>
      <p className="muted tiny">Create a card that shows up in the grid instantly.</p>
      <form className="stacked-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Product title</span>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Featherlight hoodie"
            required
          />
        </label>
        <label className="field">
          <span>Price</span>
          <input
            type="number"
            min="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="79"
            required
          />
        </label>
        <label className="field">
          <span>Category</span>
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Layers"
          />
        </label>
        <label className="field">
          <span>Badge</span>
          <input
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            placeholder="New drop"
          />
        </label>
        <label className="field">
          <span>Image URL</span>
          <input
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="https://images.unsplash.com/..."
          />
        </label>
        <label className="field">
          <span>Short description</span>
          <textarea
            rows="2"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="One line story for the card"
          />
        </label>
        <label className="field">
          <span>Rating</span>
          <input
            type="number"
            min="1"
            max="5"
            step="0.1"
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
          />
        </label>
        <div className="cta">
          <button className="primary" type="submit">
            Save product
          </button>
        </div>
      </form>
    </div>
  );
};

const CatalogSection = ({
  products,
  totalCount,
  searchTerm,
  onSearch,
  onCreate,
  onAddToCart,
  onRate,
}) => (
  <section className="panel catalog">
    <div className="catalog__header">
      <div>
        <p className="eyebrow">Product catalog</p>
        <h3>Browse, search, and rate</h3>
        <p className="muted tiny">
          Showing {products.length} of {totalCount} items
        </p>
      </div>
      <label className="search">
        <span className="muted tiny">Search</span>
        <input
          type="search"
          placeholder="Search by name or category"
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
        />
      </label>
    </div>

    <div className="catalog__layout">
      <div className="catalog__grid">
        {products.length === 0 && (
          <div className="empty muted">No products match that search.</div>
        )}
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={onAddToCart}
            onRate={onRate}
          />
        ))}
      </div>
      <AddProductForm onCreate={onCreate} />
    </div>
  </section>
);

const TopStrip = () => (
  <div className="strip">
    <div>Free Shipping</div>
    <div>Additional Discount on Online Payment</div>
    <div>Check Coupon Codes on Checkout Page</div>
  </div>
);

const Navbar = ({ onAuth, onCart, user, onLogout, searchTerm, onSearch }) => (
  <header className="nav">
    <div className="nav__brand">DMD | Are-zōu</div>
    <nav className="nav__links">
      <a href="#">Shop</a>
      <a href="#">Resources</a>
      <a href="#">About us</a>
    </nav>
    <div className="nav__actions">
      <label className="nav__search">
        <span role="img" aria-hidden="true">
          ??
        </span>
        <input
          type="search"
          placeholder="Search products"
          value={searchTerm}
          onChange={(e) => onSearch?.(e.target.value)}
        />
      </label>
      {user ? (
        <div className="avatar">
          <span>{user.name?.[0]?.toUpperCase() || 'U'}</span>
          <div className="avatar__menu">
            <p className="muted">{user.email}</p>
            <button className="link-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      ) : (
        <IconButton label="Account" onClick={onAuth}>
          <span role="img" aria-hidden="true">
            👤
          </span>
        </IconButton>
      )}
      <button className="pill" onClick={onCart}>
        <span role="img" aria-hidden="true">
          🛒
        </span>{' '}
        Cart
      </button>
    </div>
  </header>
);

const ProductHero = ({ product, onAdd }) => {
  const [size, setSize] = useState(product.sizeOptions[0]);
  const [qty, setQty] = useState(1);

  return (
    <section className="hero-card">
      <div className="hero-card__image">
        <div className="badge">Sensorial blend</div>
        <img src={product.heroImage} alt={product.name} />
      </div>
      <div className="hero-card__content">
        <p className="eyebrow">Skincare</p>
        <h1>{product.name}</h1>
        <p className="muted">{product.subtitle}</p>

        <div className="stat-row">
          <div>
            <RatingStars value={product.rating} compact />
            <span className="muted">{product.reviewsCount} reviews</span>
          </div>
          <div>
            <span className="muted">Sold this month</span>
            <strong>{product.soldThisMonth}</strong>
          </div>
        </div>

        <label className="field">
          <span>Size</span>
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            {product.sizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <div className="qty-row">
          <div className="qty">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)}>+</button>
          </div>
          <div className="price-tag">${product.price.toFixed(2)}</div>
        </div>

        <div className="cta">
          <button
            className="primary"
            onClick={() =>
              onAdd({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: qty,
                variant: size,
                size,
                image: product.featureImage,
              })
            }
          >
            Add to cart
          </button>
          <button className="ghost">Buy now</button>
        </div>

        <div className="security">
          <span className="muted">Secure checkout with</span>
          <div className="chips">
            {product.checkoutIcons.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const ReviewCard = ({ review }) => (
  <article className="review-card">
    <div className="review-card__header">
      <div className="avatar avatar--small">
        <span>{review.name[0]}</span>
      </div>
      <div>
        <strong>{review.name}</strong>
        <div className="muted tiny">{review.timeAgo}</div>
      </div>
      <div className="review-card__rating">
        <RatingStars value={review.rating} compact />
      </div>
    </div>
    <h4>{review.title}</h4>
    <p className="muted">{review.body}</p>
    <div className="review-card__footer">
      <button className="link-btn">More</button>
      <span className="muted">♡ {review.helpful}</span>
    </div>
  </article>
);

const ReviewGrid = ({ reviews }) => (
  <section className="panel">
    <div className="panel__header">
      <div>
        <p className="eyebrow">Customer love</p>
        <h3>What our community is saying</h3>
      </div>
      <div className="pagination">
        <button className="ghost">Previous</button>
        <button className="primary">1</button>
        <button className="ghost">2</button>
        <button className="ghost">3</button>
        <button className="ghost">Next</button>
      </div>
    </div>
    <div className="review-grid">
      {reviews.slice(0, 4).map((r) => (
        <ReviewCard key={r.id} review={r} />
      ))}
    </div>
  </section>
);

const RatingSummary = ({ reviews, onAddReview }) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });

  const stats = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => (counts[r.rating] = (counts[r.rating] || 0) + 1));
    const total = reviews.length || 1;
    const average =
      reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1);
    return { counts, average, total };
  }, [reviews]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddReview(form, () => {
      setForm({ rating: 5, title: '', body: '' });
      setOpen(false);
    });
  };

  return (
    <div className="panel rating-panel">
      <div className="rating-panel__left">
        <p className="eyebrow">Reviews and Ratings</p>
        <div className="rating-score">
          <div className="rating-number">{stats.average.toFixed(1)}</div>
          <RatingStars value={stats.average} compact />
          <p className="muted">Based on {stats.total} reviews</p>
        </div>
        <div className="bars">
          {[5, 4, 3, 2, 1].map((n) => {
            const percent = Math.round(((stats.counts[n] || 0) / stats.total) * 100);
            return (
              <div key={n} className="bar">
                <span>{n}★</span>
                <div className="bar__track">
                  <div className="bar__fill" style={{ width: `${percent}%` }} />
                </div>
                <span className="muted">{percent}%</span>
              </div>
            );
          })}
        </div>
        <button className="ghost" onClick={() => setOpen(true)}>
          Write a review
        </button>
      </div>
      <div className="rating-panel__right">
        {reviews.slice(0, 4).map((r) => (
          <div key={r.id} className="quick-review">
            <RatingStars value={r.rating} compact />
            <strong>{r.title}</strong>
            <p className="muted tiny">{r.body}</p>
            <p className="tiny muted">— {r.name}</p>
          </div>
        ))}
      </div>

      {open && (
        <div className="inline-form">
          <h4>Share your experience</h4>
          <form onSubmit={handleSubmit}>
            <label className="field">
              <span>Rating</span>
              <input
                type="number"
                min="1"
                max="5"
                value={form.rating}
                onChange={(e) =>
                  setForm({ ...form, rating: Number(e.target.value) || 5 })
                }
              />
            </label>
            <label className="field">
              <span>Title</span>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Tell us what stood out"
                required
              />
            </label>
            <label className="field">
              <span>Review</span>
              <textarea
                rows="3"
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Why do you love it?"
                required
              />
            </label>
            <div className="cta">
              <button className="primary" type="submit">
                Post review
              </button>
              <button className="ghost" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const FeatureBanner = () => (
  <div className="banner">
    <div className="banner__badge">
      <RatingStars value={5} compact />
      <p>500+ units sold</p>
    </div>
    <div className="banner__image">
      <img
        src="https://images.unsplash.com/photo-1496747611180-206a5c8c8f58?auto=format&fit=crop&w=1200&q=80"
        alt="Tailored trousers"
      />
      <div className="callout top-left">Tailored fit waistband</div>
      <div className="callout bottom-left">Artisan stitch precision</div>
      <div className="callout top-right">Functional cross pockets</div>
      <div className="callout bottom-right">Premium natural weave</div>
    </div>
  </div>
);

const ProductDetail = ({ product, onAdd }) => {
  const [size, setSize] = useState(product.sizes[0]);
  const [qty, setQty] = useState(1);
  const soldOut = size === product.soldOutSize;

  return (
    <section className="detail">
      <div className="detail__gallery">
        <div className="thumbs">
          {product.gallery.map((src, i) => (
            <div key={i} className="thumb" style={{ backgroundImage: `url(${src})` }} />
          ))}
        </div>
        <img className="hero" src={product.hero} alt={product.name} />
      </div>
      <div className="detail__content">
        <div className="eyebrow">Flat 50% Off</div>
        <h3>{product.name}</h3>
        <div className="price-row">
          <div className="price">
            ₹ {product.price.toLocaleString()}
            <span className="strike">₹ {product.compareAt.toLocaleString()}</span>
            <span className="badge badge--pill">{product.discountLabel}</span>
          </div>
          <button className="icon-only">♡</button>
        </div>

        <div className="options">
          <p className="muted">Size</p>
          <div className="chips">
            {product.sizes.map((s) => (
              <button
                key={s}
                className={`chip ${size === s ? 'chip--active' : ''} ${
                  s === product.soldOutSize ? 'chip--muted' : ''
                }`}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="options">
          <p className="muted">Color</p>
          <div className="pill">{product.color}</div>
        </div>

        <div className="qty-row">
          <div className="qty">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)}>+</button>
          </div>
          <p className={`status ${soldOut ? 'status--danger' : ''}`}>
            {soldOut ? 'Sold Out' : 'In stock'}
          </p>
        </div>

        <div className="cta">
          <button
            className="primary"
            disabled={soldOut}
            onClick={() =>
              onAdd({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: qty,
                variant: product.color,
                size,
                image: product.gallery[0],
              })
            }
          >
            Add to cart
          </button>
          <button className="ghost">Quick checkout</button>
        </div>

        <ul className="bullets">
          {product.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
    </section>
  );
};

const Recommendations = ({ items = [] }) => (
  <div className="panel">
    <div className="panel__header">
      <div>
        <p className="eyebrow">You may also like</p>
        <h3>Handpicked for you</h3>
      </div>
    </div>
    <div className="recommendations">
      {items.map((item) => (
        <div key={item.id} className="rec-card">
          <div className="rec-card__image" style={{ backgroundImage: `url(${item.image})` }}>
            <span className="badge">{item.badge}</span>
          </div>
          <div className="rec-card__body">
            <strong>{item.name}</strong>
            <div className="muted">${Number(item.price || 0).toFixed(2)}</div>
            <RatingStars value={item.rating} compact />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Footer = () => (
  <footer className="footer">
    <div>
      <div className="footer__brand">DMD Clothing</div>
      <p>
        Premium trousers, consciously crafted in small batches using natural fabrics and
        meticulous finishing. Slow-fashion ethics, timeless silhouettes, and everyday
        comfort.
      </p>
      <button className="primary">Shop Trousers</button>
    </div>
    <div>
      <p className="eyebrow">Shop</p>
      <p>All Trousers</p>
      <p>Formal</p>
    </div>
    <div>
      <p className="eyebrow">Help</p>
      <p>Privacy Policy</p>
      <p>Refund Policy</p>
      <p>Terms &amp; Condition</p>
    </div>
    <div>
      <p className="eyebrow">Contact</p>
      <p>+91-7744844867</p>
      <p>dmdc.onlinestore@gmail.com</p>
      <div className="chips">
        <span>Instagram</span>
        <span>LinkedIn</span>
      </div>
    </div>
  </footer>
);

const Storefront = () => {
  const { user, logout } = useAuth();
  const { addItem, count } = useCart();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [cartOpen, setCartOpen] = useState(false);
  const [reviews, setReviews] = useState(initialReviews);
  const [toast, setToast] = useState('');
  const [products, setProducts] = useState(recommendations);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddToCart = (item) => {
    addItem(item);
    setCartOpen(true);
    setToast('Added to cart');
    setTimeout(() => setToast(''), 2000);
  };

  const handleCatalogAddToCart = (product) =>
    handleAddToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      quantity: 1,
      variant: product.badge || product.category || 'Standard',
      size: product.size || 'One Size',
      image: product.image || CATALOG_PLACEHOLDER,
    });

  const handleCreateProduct = (payload) => {
    const nextProduct = {
      id: `custom-${Date.now()}`,
      name: payload.name,
      price: Number(payload.price) || 0,
      category: payload.category || 'Custom',
      badge: payload.badge || 'Custom',
      image: payload.image || CATALOG_PLACEHOLDER,
      description: payload.description || 'Custom listing from your team.',
      rating: Math.max(1, Math.min(5, Number(payload.rating) || 5)),
    };
    setProducts((prev) => [nextProduct, ...prev]);
    setToast('Product added to catalog');
    setTimeout(() => setToast(''), 2000);
  };

  const handleRateProduct = (id, rating) => {
    setProducts((prev) =>
      prev.map((product) => (product.id === id ? { ...product, rating } : product)),
    );
    setToast('Thanks for rating');
    setTimeout(() => setToast(''), 2000);
  };

  const handleAddReview = (payload, onDone) => {
    if (!user) {
      setAuthOpen(true);
      setAuthMode('signup');
      setToast('Login to post a review.');
      return;
    }
    const review = {
      id: `rev-${Date.now()}`,
      name: user.name || 'You',
      rating: Number(payload.rating) || 5,
      timeAgo: 'Just now',
      title: payload.title,
      body: payload.body,
      helpful: 0,
    };
    setReviews((prev) => [review, ...prev]);
    setToast('Review submitted');
    onDone?.();
  };

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        (item.category || '').toLowerCase().includes(term) ||
        (item.badge || '').toLowerCase().includes(term),
    );
  }, [products, searchTerm]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  return (
    <div className="page">
      <TopStrip />
      <Navbar
        onAuth={() => setAuthOpen(true)}
        onCart={() => setCartOpen(true)}
        user={user}
        onLogout={logout}
        searchTerm={searchTerm}
        onSearch={setSearchTerm}
      />

      <div className="hero-area">
        <ProductHero product={faceProduct} onAdd={handleAddToCart} />
        <ReviewGrid reviews={reviews} />
      </div>

      <CatalogSection
        products={filteredProducts}
        totalCount={products.length}
        searchTerm={searchTerm}
        onSearch={setSearchTerm}
        onCreate={handleCreateProduct}
        onAddToCart={handleCatalogAddToCart}
        onRate={handleRateProduct}
      />

      <div className="split">
        <RatingSummary reviews={reviews} onAddReview={handleAddReview} />
        <div className="stack">
          <FeatureBanner />
          <Recommendations items={products.slice(0, 4)} />
        </div>
      </div>

      <ProductDetail product={trouserProduct} onAdd={handleAddToCart} />

      <Footer />

      <AuthModal
        open={authOpen}
        mode={authMode}
        onClose={() => setAuthOpen(false)}
        onModeChange={setAuthMode}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {toast && <div className="toast">{toast}</div>}
      {count > 0 && <div className="floating-pill">Cart • {count}</div>}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Storefront />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
