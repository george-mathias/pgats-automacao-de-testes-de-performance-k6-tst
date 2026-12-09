import { createCategoryAction } from '../actions/categories.action.js'
import { createProductAction } from '../actions/products.action.js'

export function catalogSetup(token, categoryName) {

    const categoryId = createCategoryAction(token, categoryName)
    const productId = createProductAction(token, categoryId)

    return productId
}