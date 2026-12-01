import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import { DEMO_PRODUCTS } from "../seeds/catalogProducts.js";

const seedCatalog = async (): Promise<void> => {
  await connectDB();

  try {
    const result = await Product.bulkWrite(
      DEMO_PRODUCTS.map(({ tags, ...product }) => ({
        updateOne: {
          filter: { sku: product.sku },
          update: {
            $setOnInsert: { ...product, active: true },
            $set: { tags },
          },
          upsert: true,
        },
      }))
    );

    console.log(
      `Catalog ready: ${result.upsertedCount} products added and ${DEMO_PRODUCTS.length} products categorized.`
    );
  } finally {
    await mongoose.disconnect();
  }
};

seedCatalog().catch((error: unknown) => {
  console.error("Catalog seed failed:", error);
  process.exitCode = 1;
});
