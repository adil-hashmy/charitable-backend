const mongoose = require('mongoose');
const { Schema } = mongoose;

const NgoCasesSchema = new Schema({
    ngo_id: { type: String, required: true },
    title: { type: String, required: true },
    ngo_name: { type: String, required: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    account_no: { type: Number, required: true },
    description: { type: String, required: true },
    featured: { type: Number, default: 0 },
    image: {
        type: String,
    },
    status: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("NgoCases", NgoCasesSchema);