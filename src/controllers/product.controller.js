import { Router } from "express";
import ProductsModel from "../models/product.model.js";

const router = Router();
const productsModel = new ProductsModel();
await productsModel.init();

router.get('/', async (req, res) => {
    const products = await productsModel.getAll()
    res.json(products)
});

router.post('/', async (req, res) => {
    const data_product = req.body
    const new_product = await productsModel.create(data_product)

    res.json(new_product)
});

export default router;