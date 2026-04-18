import { ProductCategories } from "./product.categories"

export enum AddProductStep {
    NAME,
    DESC,
    COUNT,
    CATEGORY,
    PRICE,
    PHOTO
}

export type AddProductType = {
    name?: string,
    description?: string,
    count?: number,
    category?: string 
    price?: number,
    photo?: string,
}

export type SessionDataType = {
    phone: string | null,
    isAdmin: boolean,
    productCounter: number,
    currentCategory: ProductCategories,
    addProductStep: AddProductStep | null,
    product: AddProductType | null
}