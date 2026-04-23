const mongoose = require('mongoose');
const {Schema} = mongoose;

const NgoSchema = new Schema({
    // admin:[
    //   {type: Schema.Types.ObjectId, ref: 'Admin'}
    // ],
    NGO_name: { type: String, min: 3, required: true},
    phone: { type: Number, required: true, unique: true},
    email: { type: String, required: true, unique: true},
    password: { type: String, required: true},
    address: { type: String, required: true},
    websiteURL: { type: String, required: true},
    image: {
      type: String,
    },
    // status: {type: int, required: true},
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("NGO", NgoSchema);