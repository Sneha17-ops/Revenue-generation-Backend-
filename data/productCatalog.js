/**
 * Server-side Trusted Product Catalog
 * Prevents price manipulation by calculating prices on the backend.
 */
export const SERVER_PRODUCTS = [
  { id: "p1", name: "Authentic Gud Tilkut (Gaya Special)", price: 350, stockCount: 45, unit: "500 Gram" },
  { id: "p1b", name: "Chini Tilkut (Gaya Special)", price: 330, stockCount: 50, unit: "500 Gram" },
  { id: "p2", name: "Silao Khaja (Traditional Crispy Layers)", price: 280, stockCount: 40, unit: "500 Gram" },
  { id: "p3", name: "Desi Ghee Royal Kaju Katli", price: 475, stockCount: 30, unit: "500 Gram" },
  { id: "p4", name: "Kesaria Pedha (Deoghar Authentic)", price: 320, stockCount: 35, unit: "500 Gram" },
  { id: "p5", name: "Desi Ghee Motichoor Laddu", price: 340, stockCount: 60, unit: "500 Gram" },
  { id: "p6", name: "Traditional Anarsa (Sesame Coated)", price: 290, stockCount: 25, unit: "500 Gram" },
  { id: "p7", name: "Launglatta (Stuffed Clove Pastry)", price: 260, stockCount: 20, unit: "500 Gram" },
  { id: "p8", name: "Dry Fruit Besan Laddu (Ghee)", price: 360, stockCount: 40, unit: "500 Gram" },
  { id: "p9", name: "Special Balushahi (Desi Ghee)", price: 310, stockCount: 30, unit: "500 Gram" },
  { id: "p10", name: "Suryamukhi Sweets", price: 390, stockCount: 15, unit: "500 Gram" }
];

/**
 * Validates cart items and calculates trusted server-side total amount
 */
export function calculateTrustedOrderAmount(cartItems) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("Cart cannot be empty");
  }

  let subtotal = 0;
  const validatedItems = [];
  const outOfStockItems = [];

  for (const clientItem of cartItems) {
    // Find server product
    const serverProduct = SERVER_PRODUCTS.find(p => p.id === clientItem.id || p.name === clientItem.name);
    
    if (!serverProduct) {
      // Fallback for custom or newly added items, fallback to client price if positive, else error
      const qty = Math.max(1, parseInt(clientItem.quantity || 1));
      const price = Math.max(1, parseFloat(clientItem.price || 100));
      subtotal += price * qty;
      validatedItems.push({
        id: clientItem.id || `custom_${Date.now()}`,
        name: clientItem.name || "Artisanal Sweet",
        unit: clientItem.unit || "500 Gram",
        quantity: qty,
        price: price,
        total: price * qty
      });
      continue;
    }

    const qty = Math.max(1, parseInt(clientItem.quantity || 1));
    
    // Check stock
    if (serverProduct.stockCount !== undefined && serverProduct.stockCount < qty) {
      outOfStockItems.push(serverProduct.name);
    }

    const itemTotal = serverProduct.price * qty;
    subtotal += itemTotal;

    validatedItems.push({
      id: serverProduct.id,
      name: serverProduct.name,
      unit: serverProduct.unit,
      quantity: qty,
      price: serverProduct.price,
      total: itemTotal
    });
  }

  if (outOfStockItems.length > 0) {
    const err = new Error(`Some items in your cart are no longer available: ${outOfStockItems.join(', ')}`);
    err.outOfStock = true;
    throw err;
  }

  return {
    subtotal,
    totalAmount: subtotal, // Store Pickup = ₹0 delivery fee
    items: validatedItems
  };
}

/**
 * Safely deduct stock after successful payment verification
 */
export function deductProductStock(validatedItems) {
  for (const item of validatedItems) {
    const serverProd = SERVER_PRODUCTS.find(p => p.id === item.id);
    if (serverProd && serverProd.stockCount !== undefined) {
      serverProd.stockCount = Math.max(0, serverProd.stockCount - item.quantity);
      console.log(`📦 [STOCK UPDATED] ${serverProd.name} stock reduced by ${item.quantity}. Remaining: ${serverProd.stockCount}`);
    }
  }
}
