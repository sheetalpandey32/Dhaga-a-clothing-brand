import { eq } from "drizzle-orm";
import  db  from "../config/db.js";
import { products } from "../drizzle/schema.js";

export const Product = {
    async getAllProducts() {
    const [product] = await db
      .select().from(products)

    return product ?? null;
  },
       async getProductById(id) {
    const [product] = await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
        stock: products.stock,
      })
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    return product ?? null;
  },
   async createProduct(productData){
    const [product] = await db.insert(products).values(productData).returning();
    return product ?? null;
  },
    async updateProduct(id, productData){
    const [product] = await db
      .update(products)
      .set(productData)
      .where(eq(products.id, id))
      .returning(); 

      	return product ?? null;

   },
   async deleteProduct(id){
    const [product] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

      	return product ?? null;

}
};




