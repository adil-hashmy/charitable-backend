const mongoose = require('mongoose');
const { Schema } = mongoose;

const FundraiserSchema = new Schema({
  // user:[
  //     {type: Schema.Types.ObjectId, ref: 'User'}
  //   ],
  // category:[
  //     {type: Schema.Types.ObjectId, ref: 'Category'}
  //   ],
  title: { type: String, required: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  account_no: { type: Number, required: true },
  description: { type: String, required: true },
  featured: { type: Number, default: 0 },
  image: {
    type: String,
    // default: '../public/logo192.png',
  },
  status: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },
  // status: {type: Number, required: true}
});

module.exports = mongoose.model("Fundraiser", FundraiserSchema);