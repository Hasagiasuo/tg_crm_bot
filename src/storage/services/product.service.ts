import { ProductCategories } from "../../types/product.categories";
import { prisma } from "../DbContext";
import { Product } from "../models/product.type";

export class ProductService {
    constructor() {}
    async isExistsByName(name: string): Promise<boolean> {
        const prod = await prisma.product.findFirst({
            where: { name: name },
        });
        return prod !== null;
    }
    async pushProduct(product: Product): Promise<Product | null> {
        if (await this.isExistsByName(product.name)) {
            return null;
        }
        return await prisma.product.create({
            data: product,
        });
    }
    async getAllProducts(): Promise<Product[]> {
        return await prisma.product.findMany()
    }
    async getAllProductsByCategory(category: ProductCategories): Promise<Product[]> {
        return await prisma.product.findMany({ where: { category: category } });
    }
}