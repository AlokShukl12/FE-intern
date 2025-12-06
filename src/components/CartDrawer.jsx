import { useCart } from '../contexts/CartContext';

const CartDrawer = ({ open, onClose }) => {
  const { items, updateQty, removeItem, total, clear } = useCart();

  return (
    <div className={`drawer ${open ? 'drawer--open' : ''}`} onClick={onClose}>
      <div className="drawer__panel" onClick={(e) => e.stopPropagation()}>
        <header className="drawer__header">
          <div>
            <p className="eyebrow">Your cart</p>
            <h3>Handpicked items</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close cart">
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <div className="empty">
            <p className="muted">Your cart is empty. Add something beautiful.</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div key={`${item.id}-${item.variant}-${item.size}`} className="cart-item">
                  <div className="cart-thumb" style={{ backgroundImage: `url(${item.image})` }} />
                  <div className="cart-meta">
                    <div className="cart-title">{item.name}</div>
                    <p className="muted">
                      {item.variant} · {item.size}
                    </p>
                    <p className="price">${(item.price * item.quantity).toFixed(2)}</p>
                    <div className="qty">
                      <button onClick={() => updateQty(item.id, item.variant, -1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.variant, 1)}>+</button>
                    </div>
                  </div>
                  <button
                    className="link-btn"
                    onClick={() => removeItem(item.id, item.variant)}
                    aria-label="Remove"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="drawer__footer">
              <div className="subtotal">
                <span>Subtotal</span>
                <strong>${total.toFixed(2)}</strong>
              </div>
              <button className="primary">Checkout securely</button>
              <button className="link-btn" onClick={clear}>
                Clear cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
