
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Transaction = require("../models/Transaction");

// CREATE Category
const createCategory = async (req, res) => {
    try {
        const { name, type } = req.body;

        const category = await Category.create({
            name,
            type
        });

        res.status(201).json({
            message: "Category created successfully",
            data: category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This category already exists for this type"
            });
        }

        res.status(400).json({
            message: error.message
        });
    }
};

// GET All Categories
const getCategories = async (req, res) => {
    try {
        const { type } = req.query;

        const filter = {};

        if (type) {
            if (!["income", "expense"].includes(type)) {
                return res.status(400).json({
                    message: "Type must be income or expense"
                });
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

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET Category By ID
const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.status(200).json({
            data: category
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE Category
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, type } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const hasTransactions = await Transaction.exists({
            category: id
        });

        if (
            hasTransactions &&
            type !== undefined &&
            type !== category.type
        ) {
            return res.status(400).json({
                message: "Cannot change category type while transactions are using it"
            });
        }

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (type !== undefined) updates.type = type;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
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

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This category already exists for this type"
            });
        }

        res.status(400).json({
            message: error.message
        });
    }
};

// DELETE Category
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const hasTransactions = await Transaction.exists({
            category: id
        });

        if (hasTransactions) {
            return res.status(400).json({
                message: "Cannot delete a category that is used by transactions"
            });
        }

        await Category.findByIdAndDelete(id);

        res.status(200).json({
            message: "Category deleted successfully",
            data: category
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
