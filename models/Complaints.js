const mongoose = require('mongoose');
const {Schema} = mongoose;

const ComplaintsSchema = new Schema({
    title: { type: String, min: 3, required: true},
    lname: { type: String, min: 3, required: true},
    email: { type: String, required: true},
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Complaints", ComplaintsSchema);