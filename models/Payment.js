const mongoose = require('mongoose');
const { Schema } = mongoose;

const PaymentSchema = new Schema({

    user_id: { type: String, required: true },
    case_id: { type: String, required: true },
    total_amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },

});

module.exports = mongoose.model("Payment", PaymentSchema);