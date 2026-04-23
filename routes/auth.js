const app = require('../server');

// Import the User model
const User = require('../models/User');

// Define a route for the login page
app.get('/login', (req, res) => {
  res.render('login');
});

// Define a route for the login action
app.post('/login', (req, res) => {
  // Get the email and password from the request body
  const email = req.body.email;
  const password = req.body.password;

  // Find the user with the given email address
  User.findOne({ email }, (err, user) => {
    if (err) {
      return res.send(500, err);
    }

    // If the user is not found, return an error
    if (!user) {
      return res.send(401, 'Invalid email or password');
    }

    // Compare the password with the one stored in the database
    if (user.password !== password) {
      return res.send(401, 'Invalid email or password');
    }

    // The user is authenticated, so log them in
    req.session.user = user;
    res.redirect('/');
  });
});

// Define a route for the signup page
app.get('/signup', (req, res) => {
  res.render('signup');
});

// Define a route for the signup action
app.post('/signup', (req, res) => {
  // Get the user information from the request body
  const fname = req.body.fname;
  const lname = req.body.lname;
  const CNIC = req.body.CNIC;
  const phone = req.body.phone;
  const email = req.body.email;
  const father_name = req.body.father_name;
  const password = req.body.password;
  const address = req.body.address;
  const gender = req.body.gender;
  const postal_code = req.body.postal_code;
  const account_no = req.body.account_no;

  // Validate the user information
  if (!fname || !lname || !CNIC || !phone || !email || !father_name || !password || !address || !gender || !postal_code || !account_no) {
    return res.send(400, 'Please enter all required fields');
  }

  // Check if the email address is already taken
  User.findOne({ email }, (err, user) => {
    if (err) {
      return res.send(500, err);
    }

    // If the email address is taken, return an error
    if (user) {
      return res.send(400, 'Email address is already taken');
    }

    // Create a new user
    const newUser = new User({
      fname,
      lname,
      CNIC,
      phone,
      email,
      father_name,
      password,
      address,
      gender,
      postal_code,
      account_no,
      date: Date.now()
    });

    // Save the new user
    newUser.save((err, user) => {
      if (err) {
        return res.send(500, err);
      }

      // The user is created, so log them in
      req.session.user = user;
      res.redirect('/');
    });
  });
});