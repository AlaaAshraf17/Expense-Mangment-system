
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Transaction = require("../models/Transaction");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// CREATE Category
const createCategory = asyncHandler(async (req, res, next) => {
        const { name, type } = req.body;

        const category = await Category.create({
            name,
            type
        });

        res.status(201).json({
            message: "Category created successfully",
            data: category
        });

});

// GET All Categories
const getCategories =asyncHandler( async (req, res, next) => {
        const { type } = req.query;

        const filter = {};

        if (type) {
            if (!["income", "expense"].includes(type)) {
                return next(
                    new AppError("Type must be income or expense", 400)
                );
            }

            filter.type = type;
        }

        const categories = await Category.find(filter).sort({
            name: 1
        });

        res.status(200).json({
            count: categories.length,
            data: categories
        });
});

// GET Category By ID
const getCategoryById = asyncHandler(async (req, res, next) => {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return next(new AppError("Invalid category ID", 400));
        }

        const category = await Category.findById(id);

        if (!category) {
            return next(new AppError("Category not found", 404));
        }

        res.status(200).json({
            data: category
        });

});

// UPDATE Category
const updateCategory = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
        const { name, type } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return next(new AppError("Invalid category ID", 400));
        }

        const category = await Category.findById(id);

        if (!category) {
            return next(new AppError("Category not found", 404));
        }

        const hasTransactions = await Transaction.exists({
            category: id
        });

        if (
            hasTransactions &&
            type !== undefined &&
            type !== category.type
        ) {
            return next(
                new AppError(
                    "Cannot change category type while transactions are using it",
                    400
                )
            );
        }

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (type !== undefined) updates.type = type;

        if (Object.keys(updates).length === 0) {
            return next(
                new AppError("No valid fields provided for update", 400)
            );
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Category updated successfully",
            data: updatedCategory
        });
});

// DELETE Category
const deleteCategory = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return next(new AppError("Invalid category ID", 400));
        }

        const category = await Category.findById(id);

        if (!category) {
            return next(new AppError("Category not found", 404));
        }

        const hasTransactions = await Transaction.exists({
            category: id
        });

        if (hasTransactions) {
            return next(
                new AppError(
                    "Cannot delete a category that is used by transactions",
                    400
                )
            );
        }

        await Category.findByIdAndDelete(id);

        res.status(200).json({
            message: "Category deleted successfully",
            data: category
        });
});

module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
