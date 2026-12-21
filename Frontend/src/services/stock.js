// Same rule everywhere: marked out of stock, or an in-stock item with nothing left
export const isSoldOut = (product, stock = product.stock) =>
  product.status === "outofstock" || (product.status === "instock" && stock <= 0);
