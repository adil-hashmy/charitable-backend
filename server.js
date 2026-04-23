require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
// const bodyParser = require("body-parser");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const upload = require("./multer");
const path = require("path");
// const session = require("express-session");
// const cookieParser = require("cookie-parser");
const bcrypt = require('bcrypt');
const saltRounds = 10; // Number of salt rounds for bcrypt
const app = express();
const PORT = 5000; // You can change the port number if needed
// const corsOptions = {
//   exposedHeaders: "Authorization",
// };
app.use(express.json());

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  exposedHeaders: ["Authorization"],
}));
app.use("/uploads", express.static("uploads"));

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.log("MongoDB connection error:", error));

// User model
const User = require("../backend/models/User");

//Category model
const Category = require("../backend/models/Category");

//Fundraiser mode;
const Case = require("../backend/models/Fundraiser");

//NGO model;
const Ngo = require("../backend/models/Ngo");

//Admin model
const Admin = require("../backend/models/Admin");

//Payment model
const Payment = require("../backend/models/Payment");

//NgoCases model
const NgoCases = require("../backend/models/NgoCases");

//Routes

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);



//fetch payment data
app.get('/fetchPayments', (req, res) => {
  Payment.find()
    .then((payments) => res.json(payments))
    .catch((error) => res.status(400).json({ error: error.message }));
});


//payment stripe end point
app.post("/payment", async (req, res) => {
  let status, error;
  const { token, amount } = req.body;
  try {
    await stripe.charges.create({
      source: token.id,
      amount,
      currency: "PKR",
    });
    status = "success";
  } catch (error) {
    console.log(error);
    status = "failure";
  }
  res.json({ error, status });
});

//Store payment
app.post("/storePayment", (req, res) => {
  // Everything went fine
  const newPayment = new Payment({
    user_id: req.body.user_id,
    case_id: req.body.case_id,
    total_amount: req.body.total_amount,
  });
  newPayment
    .save()
    .then(() =>
      res.status(200).json({ message: "Payment stored successfully" })
    )
    .catch((error) => res.status(400).json({ error: error.message }));
});

//fetching total_amount from payment table where case_id === id
app.get("/total_amount/:case_id", async (req, res) => {
  try {
    const caseId = req.params.case_id;

    // Find all payments with the matching case_id
    const payments = await Payment.find({ case_id: caseId });
    console.log(payments);
    // Calculate the total amount
    let total_amount = 0;
    for (const payment of payments) {
      total_amount += payment.total_amount;
    }

    res.json({ total_amount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

const options = {
  expiresIn: "1hr",
};

// Login endpoint
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  User.findOne({ email })
    .then((user) => {
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Compare the provided password with the hashed password in the database
      bcrypt.compare(password, user.password)
        .then((isMatch) => {
          if (isMatch) {
            const token = jwt.sign(
              { userId: user._id },
              "FJKAJK54895849ckjskj",
              options
            );
            user.token = token; // Update the user's token field
            user.save(); // Save the updated user
            res.header("Access-Control-Expose-Headers", "Authorization");
            res
              .header("authorization", `Bearer ${token}`)
              .status(200)
              .send({
                message: "Login successful",
                user: { name: user.fname, email: user.email, userId: user._id },
              });
          } else {
            return res.status(400).json({ message: "Invalid password" });
          }
        })
        .catch((error) => res.status(400).json({ error: error.message }));
    })
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Signup endpoint
app.post("/signup", async (req, res) => {
  // Get the user information from the request body
  const { fname, lname, email, CNIC, phone, address, password, confirmPassword } = req.body;

  // Validate the user information
  if (!fname || !lname || !email || !CNIC || !phone || !address || !password || !confirmPassword) {
    return res.status(400).json({ message: "Please enter all required fields" });
  }

  // Check if the email address is already taken
  const user = await User.findOne({ email });
  if (user) {
    return res.status(400).json({ message: "Email address is already taken" });
  }

  // Check if the passwords match
  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  // Hash the password
  bcrypt.hash(password, saltRounds)
    .then((hashedPassword) => {
      // Create a new user with the hashed password
      const newUser = new User({
        fname,
        lname,
        email,
        CNIC,
        phone,
        address,
        password: hashedPassword,
        date: Date.now(),
      });

      newUser.save()
        .then(() => {
          const token = jwt.sign(
            { userId: newUser._id },
            "FJKAJK54895849ckjskj",
            options
          );
          newUser.token = token; // Update the user's token field
          newUser.save(); // Save the updated user
          res.header("Access-Control-Expose-Headers", "Authorization");
          res
            .header("authorization", `Bearer ${token}`)
            .status(200)
            .json({ message: "User created successfully", newUser });
        })
        .catch((error) => res.status(400).json({ error: error.message }));
    })
    .catch((error) => res.status(400).json({ error: error.message }));
});


//logout endpoint
app.get("/logout", (req, res) => {
  // Clear the JWT token from the client-side (e.g., remove the token from cookies or local storage)

  res.status(200).json({ message: "Logged out successfully" });
});

// Middleware to verify and decode the JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Get token from headers
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  jwt.verify(token, 'FJKAJK54895849ckjskj', (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.userId = decoded.userId; // Attach user ID to request object
    next();
  });
};

// Example route to get user data
app.get('/api/user', verifyToken, (req, res) => {
  const userId = req.userId; // Get user ID from request object
  // Fetch user data from the database based on the user ID
  User.findById(userId)
    .then(user => {
      // Return user data in the response
      res.json(user);
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    });
});




//categories
app.get("/api/categories", (req, res) => {
  Category.find()
    .then((categories) => res.json(categories))
    .catch((error) => res.status(400).json({ error: error.message }));
});



app.post("/fundraiser", (req, res) => {
  upload(req, res, function (err) {
    if (err) {
      // An error occurred when uploading
      return res.status(400).json({ error: err });
    }
    // Everything went fine
    const newCase = new Case({
      title: req.body.title,
      name: req.body.name,
      category: req.body.category,
      amount: req.body.amount,
      account_no: req.body.account_no,
      description: req.body.description,
      image: req.file ? req.file.filename : null,
    });
    newCase
      .save()
      .then(() =>
        res.status(200).json({ message: "Case created successfully" })
      )
      .catch((error) => res.status(400).json({ error: error.message }));
  });
});

//fetching single case based on its id
app.get("/cases/:id", (req, res) => {
  const caseId = req.params.id;
  // Query the database to find the case by ID
  Case.findById(caseId)
    .then((Case) => {
      if (!Case) {
        // Handle case not found
        return res.status(404).json({ error: "Case not found" });
      }
      // Return the case as the JSON response
      res.json(Case);
    })
    .catch((error) => {
      // Handle any errors that occurred during the query
      res.status(500).json({ error: "Internal server error" });
    });
});

//get post data that are approved and ready to be shown on donate page
app.get("/get/fundraiser/approve", (req, res) => {
  Case.find({ status: 1 })
    .then((fundraisers) => res.json(fundraisers))
    .catch((error) => res.status(400).json({ error: error.message }));
});

//get featured fundraisers for the home page ticker
app.get("/featuredData", (req, res) => {
  Case.find({ status: 1, featured: 1 })
    .then((fundraisers) => res.json(fundraisers))
    .catch((error) => res.status(400).json({ error: error.message }));
});

//get post data for image
app.get("/fundraiser/:id/image", (req, res) => {
  Case.findById(req.params.id)
    .then((Case) => {
      if (!Case) {
        return res.status(404).json({ error: "Fundraiser not found" });
      }

      const imagePath = path.join(__dirname, "uploads", Case.image);
      res.sendFile(imagePath);
    })
    .catch((error) => res.status(400).json({ error: error.message }));
});

//get featured post
app.get("/entries", (req, res) => {
  const { amount } = req.query;

  Case.find({ amount: amount })
    .then((Case) => {
      res.status(200).json(Case);
    })
    .catch((error) => {
      res.status(400).json({ error: error.message });
    });
});

//fetching name of the person logged in
app.get("/get/currentUser", (req, res) => {
  if (req.session.User) {
    const { fname } = req.session.user;
    res.json({ fname });
  } else {
    console.log("user not authenticated");
    res.status(401).json({ error: "User not authenticated" });
  }
});

////////////////Admin Panel Endpoints routes etc

//Admin profile
app.get("/:fname/profile", (req, res) => {
  // Ensure the Admin is logged in
  if (!req.Admin) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Retrieve the logged-in Admin's name from the route parameter
  const { fname } = req.params;

  // Fetch Admin data from the database using the name
  User.findOne({ fname })
    .then((Admin) => {
      if (!Admin) {
        return res.status(404).json({ message: "Admin not found" });
      }

      // Sending a JSON response with the Admin's data
      res.json(Admin);
    })
    .catch((error) => {
      res.status(400).json({ error: error.message });
    });
});



// Signup endpoint
app.post("/adminSignup", async (req, res) => {
  // Get the admin information from the request body
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;

  // Validate the admin information
  if (
    !name ||
    !email ||
    !password
  ) {
    return res.send(400, "Please enter all required fields");
  }

  // Check if the email address is already taken
  const admin = await Admin.findOne({ email });
  // If the email address is taken, return an error
  if (admin) {
    return res.send(400, "Email address is already taken");
  }

  // Create a new admin
  const newAdmin = await new Admin({
    name,
    email,
    password,
  });

  newAdmin
    .save()
    .then(() => {
      res.status(200)
        .send({ message: "Admin created successfully", newAdmin });
    })
    .catch((error) => res.status(400).json({ error: error.message }));
});



// Admin login
app.post("/adminLogin", async (req, res) => {
  const { email, password } = req.body;
  console.log(email, password);
  try {
    const admin = await Admin.findOne({ email, password });
    console.log(admin)
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    return res.status(200).json({
      message: "Login successful",
      // admin: { name: admin.name, email: admin.email, adminId: admin._id },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});




//store ngo details
app.post("/ngoRegistration", (req, res) => {
  upload(req, res, function (err) {
    if (err) {
      console.log("Error occured while storing ngo data");
      return res.status(400).json({ error: err });
    }
    // Everything went fine
    const newNgo = new Ngo({
      NGO_name: req.body.NGO_name,
      phone: req.body.phone,
      email: req.body.email,
      password: req.body.password,
      address: req.body.address,
      websiteURL: req.body.websiteURL,
      image: req.file ? req.file.filename : null,
    });
    newNgo
      .save()
      .then(() =>
        res.status(200).json({ message: "Ngo registered successfully" })
      )
      .catch((error) => res.status(400).json({ error: error.message }));
  });
});

//get ngo registeration data
app.get("/get/ngoRegistration", (req, res) => {
  Ngo.find()
    .then((Ngo) => res.json(Ngo))
    .catch((error) => res.status(400).json({ error: error.message }));
});
app.post("/EditNgoRegistration/:id", async (req, res) => {
  try {
    const { id } = req.params;
    upload(req, res, async function (err) {
      if (err) {
        console.log("Error occured while storing ngo data");
        return res.status(400).json({ error: err });
      }
      console.log(req.body.email);
      const updatedNgo = await Ngo.findOneAndUpdate(
        { _id: id },
        {
          $set: {
            NGO_name: req.body.NGO_name,
            phone: req.body.phone,
            email: req.body.email,
            password: req.body.password,
            address: req.body.address,
            websiteURL: req.body.websiteURL,
            image: req.file ? req.file.filename : null,
          },
        },
        { returnOriginal: false }
      );
      res.send({ updatedNgo });
    });
  } catch (err) {
    res.send(err);
  }
});

//get ngo registeration data for image
app.get("/ngoRegistration/:id/image", (req, res) => {
  Ngo.findById(req.params.id)
    .then((Ngo) => {
      if (!Ngo) {
        return res.status(404).json({ error: "ngo not found" });
      }

      const imagePath = path.join(__dirname, "uploads", Ngo.image);
      res.sendFile(imagePath);
    })
    .catch((error) => res.status(400).json({ error: error.message }));
});

//get single ngo based on its id so that its profile can be opened
app.get("/ngoRegistration/:id", (req, res) => {
  const ngoId = req.params.id;
  // Query the database to find the NGO by ID
  Ngo.findById(ngoId)
    .then((ngo) => {
      if (!ngo) {
        // Handle NGO not found
        return res.status(404).json({ error: "NGO not found" });
      }
      // Return the NGO as the JSON response
      res.json(ngo);
    })
    .catch((error) => {
      // Handle any errors that occurred during the query
      res.status(500).json({ error: "Internal server error" });
    });
});

// Update an NGO
app.put("/ngoRegistration/:id", async (req, res) => {
  const ngoId = req.params.id;
  const updatedNgo = req.body;

  try {
    const existingNgo = await Ngo.findByIdAndUpdate(ngoId, updatedNgo, {
      new: true,
    });

    if (!existingNgo) {
      return res.status(404).json({ error: "NGO not found" });
    }

    res.json(existingNgo);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete an NGO
app.delete("/ngoRegistration/:id", async (req, res) => {
  const ngoId = req.params.id;

  try {
    const deletedNgo = await Ngo.findByIdAndDelete(ngoId);

    if (!deletedNgo) {
      return res.status(404).json({ error: "NGO not found" });
    }

    res.sendStatus(200);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});


// API endpoint to fetch the total number ngo in a table
app.get('/total/ngo', async (req, res) => {
  try {
    // Assuming you have a model or ORM for your table
    const count = await Ngo.countDocuments();

    res.json({ count });
  } catch (error) {
    console.error('Error fetching total count:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// API endpoint to fetch the total number of users in a table
app.get('/total/user', async (req, res) => {
  try {
    // Assuming you have a model or ORM for your table
    const count = await User.countDocuments();

    res.json({ count });
  } catch (error) {
    console.error('Error fetching total count:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// API endpoint to fetch the sum of all amounts from payment table
app.get('/api/amountSum', async (req, res) => {
  try {
    // Assuming you have a model or ORM for your collection
    const result = await Payment.aggregate([{ $group: { _id: null, total_amount: { $sum: '$total_amount' } } }]);

    const sum = result.length > 0 ? result[0].total_amount : 0;

    res.json({ sum });
  } catch (error) {
    console.error('Error fetching sum:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


//total approved cases 
app.get('/total/approvedCases', async (req, res) => {
  try {
    const count = await Case.countDocuments({ status: 1 });
    res.json({ count });
  } catch (error) {
    console.error('Error fetching total cases with status 1:', error);
    res.status(500).json({ error: 'Failed to fetch total cases' });
  }
});

//fetch categories
app.get("/get/categories", (req, res) => {
  Category.find()
    .then((Category) => res.json(Category))
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Edit a category
app.put("/categories/:id", async (req, res) => {
  const categoryId = req.params.id;
  const updatedCategory = req.body;

  try {
    const existingCategory = await Category.findByIdAndUpdate(
      categoryId,
      updatedCategory,
      { new: true }
    );

    if (!existingCategory) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json(existingCategory);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete a category
app.delete("/categories/:id", async (req, res) => {
  const categoryId = req.params.id;

  try {
    const deletedCategory = await Category.findByIdAndDelete(categoryId);

    if (!deletedCategory) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

//add category
app.post("/category", async (req, res) => {
  try {
    const { title } = req.body;

    // Create a new category instance
    const newCategory = new Category({
      title,
    });

    // Save the category to the database
    const createdCategory = await newCategory.save();

    res.status(201).json(createdCategory);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update post status to approve
app.put("/approvePost/:id", (req, res) => {
  const postId = req.params.id;

  Case.findByIdAndUpdate(postId, { status: 1 })
    .then(() => res.json({ message: "Post approved successfully" }))
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Delete post
app.delete("/deletePost/:id", (req, res) => {
  const postId = req.params.id;

  Case.findByIdAndDelete(postId)
    .then(() => res.json({ message: "Post deleted successfully" }))
    .catch((error) => res.status(400).json({ error: error.message }));
});

//fetching fundraiser/cases where status is 0 needed to be approved
app.get("/get/fundraiser", (req, res) => {
  // Assuming you have a "Fundraiser" model/schema with a "status" field
  Case.find({ status: 0 })
    .then((fundraisers) => res.json(fundraisers))
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Get all NgoCases for a specific NGO (returns { tableFields: [...] })
app.get("/ngocases/:ngo_id", (req, res) => {
  NgoCases.find({ ngo_id: req.params.ngo_id })
    .then((cases) => res.json({ tableFields: cases }))
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Get image for a specific NgoCase
app.get("/ngocases/:id/image", (req, res) => {
  NgoCases.findById(req.params.id)
    .then((ngoCaseItem) => {
      if (!ngoCaseItem) {
        return res.status(404).json({ error: "NgoCase not found" });
      }
      if (!ngoCaseItem.image) {
        return res.status(404).json({ error: "No image for this case" });
      }
      const imagePath = path.join(__dirname, "uploads", ngoCaseItem.image);
      res.sendFile(imagePath);
    })
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Get all fundraisers submitted by a specific user
app.get("/user/cases", (req, res) => {
  const { user_id } = req.query;
  Case.find({ user_id })
    .then((cases) => res.json(cases))
    .catch((error) => res.status(400).json({ error: error.message }));
});

// Get total donation amount made by a specific user
app.get("/user/totalDonation", async (req, res) => {
  try {
    const { user_id } = req.query;
    const payments = await Payment.find({ user_id });
    const total = payments.reduce((sum, p) => sum + p.total_amount, 0);
    res.json({ total_amount: total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
