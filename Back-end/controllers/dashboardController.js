
const Transaction = require("../models/Transaction");

// GET Dashboard Summary
const getDashboardSummary = async (req, res) => {
    try {
        const result = await Transaction.aggregate([
            {
                $group: {
                    _id: null,
                    totalIncome: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    totalExpenses: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amount",
                                0
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalIncome: 1,
                    totalExpenses: 1
                }
            }
        ]);

        const summary = result[0] || {
            totalIncome: 0,
            totalExpenses: 0
        };

        const balance =
            summary.totalIncome - summary.totalExpenses;

        res.status(200).json({
            message: "Dashboard summary fetched successfully",
            data: {
                totalIncome: summary.totalIncome,
                totalExpenses: summary.totalExpenses,
                balance
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const getExpensesByCategory = async (req, res) => {
    try {
        const result = await Transaction.aggregate([
            // Get expenses only
            {
                $match: {
                    type: "expense",
                    category: { $exists: true }
                }
            },

            // Group by category
            {
                $group: {
                    _id: "$category",
                    totalExpenses: {
                        $sum: "$amount"
                    },
                    transactionsCount: {
                        $sum: 1
                    }
                }
            },

            // Get category details
            {
                $lookup: {
                    from: "categories",
                    localField: "_id",
                    foreignField: "_id",
                    as: "categoryInfo"
                }
            },

            // Convert array into object
            {
                $unwind: {
                    path: "$categoryInfo",
                    preserveNullAndEmptyArrays: true
                }
            },

            // Select response fields
            {
                $project: {
                    _id: 0,
                    categoryId: "$_id",
                    categoryName: {
                        $ifNull: ["$categoryInfo.name", "Unknown"]
                    },
                    totalExpenses: 1,
                    transactionsCount: 1
                }
            },

            // Sort from highest expenses
            {
                $sort: {
                    totalExpenses: -1
                }
            }
        ]);

        res.status(200).json({
            message: "Expenses by category fetched successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const getMonthlyStatistics = async (req, res) => {
    try {
        // Get the first day of the month, 5 months ago
        const now = new Date();

        const startDate = new Date(
            now.getFullYear(),
            now.getMonth() - 5,
            1
        );

        const result = await Transaction.aggregate([
            // Get transactions from the last 6 months
            {
                $match: {
                    createdAt: {
                        $gte: startDate
                    }
                }
            },

            // Group transactions by month
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$createdAt"
                        }
                    },

                    totalIncome: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    totalExpenses: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amount",
                                0
                            ]
                        }
                    }
                }
            },

            // Sort months chronologically
            {
                $sort: {
                    _id: 1
                }
            },

            // Format the response
            {
                $project: {
                    _id: 0,
                    month: "$_id",
                    totalIncome: 1,
                    totalExpenses: 1
                }
            }
        ]);

        res.status(200).json({
            message: "Monthly statistics fetched successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getRecentTransactions = async (req, res) => {
    try {
        const limit = 5;

        const transactions = await Transaction.find()
            .populate("category", "name type")
            .populate("paymentMethod", "name")
            .sort({ createdAt: -1 })
            .limit(limit);

        res.status(200).json({
            message: "Recent transactions fetched successfully",
            count: transactions.length,
            data: transactions
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



module.exports = {
    getDashboardSummary,
    getExpensesByCategory,
    getMonthlyStatistics,
    getRecentTransactions
};
