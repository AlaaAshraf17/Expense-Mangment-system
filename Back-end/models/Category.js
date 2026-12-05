
const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Category name is required"],
            trim: true,
            minlength: [2, "Category name must be at least 2 characters"]
        },

        type: {
            type: String,
            required: [true, "Category type is required"],
            enum: ["income", "expense"]
        }
    },
    {
        timestamps: true
    }
);

categorySchema.index(
    { name: 1, type: 1 },
    {
        unique: true,
        collation: { locale: "en", strength: 2 }
    }
);

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;

