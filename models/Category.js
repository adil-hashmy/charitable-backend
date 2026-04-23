const mongoose = require('mongoose');
const {Schema} = mongoose;

const CategorySchema = new Schema({
    title: { type: String, min: 3, required: true},
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Category", CategorySchema);