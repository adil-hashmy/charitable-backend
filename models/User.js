const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
  fname: { type: String, min: 3, required: true },
  lname: { type: String, min: 3, required: true },
  email: { type: String, required: true, unique: true },
  CNIC: { type: Number, required: true },
  phone: { type: Number, required: true, unique: true },
  address: { type: String, required: true },
  password: { type: String, required: true },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", UserSchema);