
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Category = require("../models/Category");
const PaymentMethod = require("../models/PaymentMethod");


const createTransaction = async (req, res) => {
    try {
        const {
            title,
            amount,
            type,
            category,
            paymentMethod
        } = req.body;

        // Validate Category ID
        if (!mongoose.isValidObjectId(category)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        // Validate Payment Method ID
        if (!mongoose.isValidObjectId(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method ID"
            });
        }

        // Check if Category exists
        const existingCategory = await Category.findById(category);

        if (!existingCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        // Check if Payment Method exists
        const existingPaymentMethod =
            await PaymentMethod.findById(paymentMethod);

        if (!existingPaymentMethod) {
            return res.status(404).json({
                message: "Payment method not found"
            });
        }

        // Check Category Type
        if (existingCategory.type !== type) {
            return res.status(400).json({
                message: "Category type does not match transaction type"
            });
        }

        const transaction = await Transaction.create({
            title,
            amount,
            type,
            category,
            paymentMethod
        });

        res.status(201).json({
            message: "Transaction created successfully",
            data: transaction
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};



const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET All Transactions
const getTransactions = async (req, res) => {
    try {
        const {
            type,
            search,
            sortBy = "createdAt",
            sortOrder = "desc",
            page = 1,
            limit = 10
        } = req.query;

        // Validate type
        if (type && !["income", "expense"].includes(type)) {
            return res.status(400).json({
                message: "Type must be income or expense"
            });
        }

        // Validate sorting
        const allowedSortFields = ["createdAt", "amount", "title"];

        if (!allowedSortFields.includes(sortBy)) {
            return res.status(400).json({
                message: "Invalid sort field"
            });
        }

        if (!["asc", "desc"].includes(sortOrder)) {
            return res.status(400).json({
                message: "Sort order must be asc or desc"
            });
        }

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                message: "Invalid page or limit"
            });
        }

        // Build filter
        const filter = {};

        if (type) {
            filter.type = type;
        }

        if (search) {
            filter.title = {
                $regex: escapeRegex(search),
                $options: "i"
            };
        }

        // Sorting
        const sort = {
            [sortBy]: sortOrder === "asc" ? 1 : -1
        };

        // Pagination
        const skip = (pageNumber - 1) * limitNumber;

        const transactions = await Transaction.find(filter)
            .populate("category", "name type")
            .populate("paymentMethod", "name")
            .sort(sort)
            .skip(skip)
            .limit(limitNumber);

        // Count filtered documents
        const totalTransactions = await Transaction.countDocuments(filter);

        const totalPages = Math.ceil(totalTransactions / limitNumber);

        res.status(200).json({
            message: "Transactions fetched successfully",
            pagination: {
                totalTransactions,
                totalPages,
                currentPage: pageNumber,
                limit: limitNumber
            },
            data: transactions
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET Single Transaction
const getTransactionById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const transaction = await Transaction.findById(id)
            .populate("category", "name type")
            .populate("paymentMethod", "name");

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            data: transaction
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, amount, type, category, paymentMethod } = req.body;

        // 1. Validate Transaction ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        // 2. Find existing Transaction
        const existingTransaction = await Transaction.findById(id);

        if (!existingTransaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        // 3. Allow only specific fields
        const updates = {};

        if (title !== undefined) updates.title = title;
        if (amount !== undefined) updates.amount = amount;
        if (type !== undefined) updates.type = type;
        if (category !== undefined) updates.category = category;
        if (paymentMethod !== undefined) {
            updates.paymentMethod = paymentMethod;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        // 4. Determine the final type and category
        const finalType = updates.type ?? existingTransaction.type;
        const finalCategoryId =
            updates.category ?? existingTransaction.category;

        // 5. Validate Category ID
        if (!mongoose.isValidObjectId(finalCategoryId)) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

        // 6. Check if Category exists
        const existingCategory = await Category.findById(finalCategoryId);

        if (!existingCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        // 7. Check Category Type
        if (existingCategory.type !== finalType) {
            return res.status(400).json({
                message: "Category type does not match transaction type"
            });
        }

        // 8. Validate Payment Method if provided
        if (paymentMethod !== undefined) {
            if (!mongoose.isValidObjectId(paymentMethod)) {
                return res.status(400).json({
                    message: "Invalid payment method ID"
                });
            }

            const existingPaymentMethod =
                await PaymentMethod.findById(paymentMethod);

            if (!existingPaymentMethod) {
                return res.status(404).json({
                    message: "Payment method not found"
                });
            }
        }

        // 9. Update Transaction
        const updatedTransaction = await Transaction.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        )
        .populate("category", "name type")
        .populate("paymentMethod", "name");

        res.status(200).json({
            message: "Transaction updated successfully",
            data: updatedTransaction
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const deletedTransaction = await Transaction.findByIdAndDelete(id);

        if (!deletedTransaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            message: "Transaction deleted successfully",
            data: deletedTransaction
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createTransaction,
    getTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
};
