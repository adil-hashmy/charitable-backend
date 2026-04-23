// const express = require ('express');
// const User = require('../models/User.js');
// const router = express.Router();
// const bcrypt = require('bcrypt');
// // const { body, validationResult } = require('express-validator');

// // router.post('/', [
// //   body('fname', 'Enter a valid fname').isLength({ min: 3 }),
// //   body('lname', 'Enter a valid fname').isLength({ min: 3 }),
// //   body('email', 'Enter a valid email').isEmail({ min: 3 }),
// //   body('password', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('CNIC', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('phone', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('father_name', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('address', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('postal_code', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('gender', 'Password must be 5 characters').isLength({ min: 5 }),
// //   body('account_no', 'Password must be 5 characters').isLength({ min: 5 })
// // ], (req, res) => {
// //   const errors = validationResult(req);
// //   if(!errors.isEmpty())
// //   {
// //     return res.status(400).json({ errors: errors.array() });
// //   }
// //   User.create({
// //     fname: req.body.fname,
// //     lname: req.body.lname,
// //     email: req.body.email,
// //     password: req.body.password,
// //     CNIC:req.body.CNIC,
// //     phone:req.body.phone,
// //     father_name:req.body.father_name,
// //     address:req.body.address,
// //     gender:req.body.gender,
// //     postal_code:req.body.postal_code,
// //     account_no:req.body.account_no

// //   }).then(user => res.json(user));
// // })

// // module.exports = router;



// // const User = require('../models/User');

// const createTable = async (req, res) => {
//   try {
//     const { fname, lname, CNIC, phone, email, father_name, password, address, gender, postal_code, account_no } = req.body;
//   console.log(fname)
//     // Validate inputs
//     if (!fname || !lname || !CNIC || !phone || !email || !father_name || !password || !address || !gender || !postal_code || !account_no) {
//       return res.status(400).json({ message: 'All fields are required' });
//     }

//     // Check if email already exists
//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       return res.status(400).json({ message: 'Email already exists' });
//     }

//     // Hash the password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // Create a new user
//     const newUser = new User({
//       fname:fname,
//       lname:lname,
//       CNIC:CNIC,
//       phone:phone,
//       email:email,
//       father_name:father_name,
//       password: hashedPassword,
//       address:address,
//       gender:gender,
//       postal_code:postal_code,
//       account_no:account_no,
//     });

//     // Save the user to the database
//     await newUser.save();

//     res.status(200).json({ message: 'User registered successfully' });
//   } catch (err) {
//     console.error('Error during signup', err);
//     res.status(500).json({ message: 'An error occurred' });
//   }
// }



// module.exports = createTable;