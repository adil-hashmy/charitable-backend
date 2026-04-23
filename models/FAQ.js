const mongoose = require('mongoose');
const {Schema} = mongoose;

const FaqSchema = new Schema({
    fname: { type: String, min: 3, required: true},
    lname: { type: String, min: 3, required: true},
    CNIC: { type: Number, required: true},
    phone: { type: Number, required: true, unique: true},
    email: { type: String, required: true, unique: true},
    father_name: { type: String, min: 3, required: true},
    password: { type: String, required: true},
    address: { type: String, required: true},
    gender: { type: String, required: true, },
    postal_code: { type: Number, required: true},
    account_no: { type: Number, required: true},
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("FAQ", FaqSchema);