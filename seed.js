require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const ATLAS_URI = process.env.MONGO_URI;

const User = require("./models/User");
const Admin = require("./models/Admin");
const Category = require("./models/Category");
const Ngo = require("./models/Ngo");
const Fundraiser = require("./models/Fundraiser");
const NgoCases = require("./models/NgoCases");
const Payment = require("./models/Payment");

const SALT_ROUNDS = 10;
const USER_PASSWORD = "123456Abc";

async function seed() {
  await mongoose.connect(ATLAS_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("Connected to MongoDB Atlas");

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    Admin.deleteMany({}),
    Category.deleteMany({}),
    Ngo.deleteMany({}),
    Fundraiser.deleteMany({}),
    NgoCases.deleteMany({}),
    Payment.deleteMany({}),
  ]);
  console.log("Cleared existing data");

  // ── Categories ──────────────────────────────────────────────
  const categories = await Category.insertMany([
    { title: "Education" },
    { title: "Health & Medical" },
    { title: "Disaster Relief" },
    { title: "Food & Nutrition" },
    { title: "Clean Water" },
    { title: "Women Empowerment" },
    { title: "Orphan Care" },
  ]);
  console.log(`Inserted ${categories.length} categories`);

  // ── Admin ────────────────────────────────────────────────────
  // Admin login does plain-text comparison in server.js, so no hashing here
  const admin = await Admin.create({
    name: "Super Admin",
    email: "admin@charitable.com",
    password: USER_PASSWORD,
  });
  console.log("Inserted admin:", admin.email);

  // ── Users ────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash(USER_PASSWORD, SALT_ROUNDS);

  const users = await User.insertMany([
    {
      fname: "Ahmed",
      lname: "Khan",
      email: "ahmed.khan@gmail.com",
      CNIC: 3520112345671,
      phone: 3001234567,
      address: "House 12, Block B, Gulshan-e-Iqbal, Karachi",
      password: hashedPassword,
    },
    {
      fname: "Fatima",
      lname: "Ali",
      email: "fatima.ali@gmail.com",
      CNIC: 3520198765432,
      phone: 3009876543,
      address: "Flat 5, Street 3, F-7/2, Islamabad",
      password: hashedPassword,
    },
    {
      fname: "Muhammad",
      lname: "Usman",
      email: "m.usman@gmail.com",
      CNIC: 3520156789012,
      phone: 3215678901,
      address: "Plot 88, Model Town, Lahore",
      password: hashedPassword,
    },
    {
      fname: "Sara",
      lname: "Malik",
      email: "sara.malik@gmail.com",
      CNIC: 3520134567890,
      phone: 3334567890,
      address: "House 7, Satellite Town, Rawalpindi",
      password: hashedPassword,
    },
    {
      fname: "Bilal",
      lname: "Ahmed",
      email: "bilal.ahmed@gmail.com",
      CNIC: 3520178901234,
      phone: 3457890123,
      address: "Street 9, Peoples Colony, Faisalabad",
      password: hashedPassword,
    },
  ]);
  console.log(`Inserted ${users.length} users`);

  // ── NGOs ─────────────────────────────────────────────────────
  const ngos = await Ngo.insertMany([
    {
      NGO_name: "Edhi Foundation",
      phone: 2132432492,
      email: "info@edhi.org",
      password: USER_PASSWORD,
      address: "Edhi Village, Sohrab Goth, Karachi",
      websiteURL: "https://www.edhi.org",
      image: null,
    },
    {
      NGO_name: "Shaukat Khanum Memorial Trust",
      phone: 4235916042,
      email: "info@shaukatkhanum.org.pk",
      password: USER_PASSWORD,
      address: "7-A, Block R-3, M.A. Johar Town, Lahore",
      websiteURL: "https://www.shaukatkhanum.org.pk",
      image: null,
    },
    {
      NGO_name: "Akhuwat Foundation",
      phone: 4235761999,
      email: "info@akhuwat.org.pk",
      password: USER_PASSWORD,
      address: "135-Shadman Colony, Lahore",
      websiteURL: "https://www.akhuwat.org.pk",
      image: null,
    },
    {
      NGO_name: "Saylani Welfare Trust",
      phone: 2135662049,
      email: "info@saylaniwelfare.com",
      password: USER_PASSWORD,
      address: "Bahadurabad, Karachi",
      websiteURL: "https://www.saylaniwelfare.com",
      image: null,
    },
    {
      NGO_name: "Umang Pakistan",
      phone: 5118432813,
      email: "contact@umang.com.pk",
      password: USER_PASSWORD,
      address: "House 6, Street 29, F-8/1, Islamabad",
      websiteURL: "https://www.umang.com.pk",
      image: null,
    },
  ]);
  console.log(`Inserted ${ngos.length} NGOs`);

  // ── Fundraiser Cases (approved, status: 1) ───────────────────
  const fundraisers = await Fundraiser.insertMany([
    {
      title: "Build a School in Rural Sindh",
      name: "Ahmed Khan",
      category: "Education",
      amount: 500000,
      account_no: 1234567890,
      description:
        "Help us build a primary school for 200 children in a remote village of Sindh who currently travel 15km daily just to attend classes. Funds will cover construction, furniture, and teacher salaries for the first year.",
      status: 1,
      featured: 1,
      image: null,
    },
    {
      title: "Free Cancer Treatment for Children",
      name: "Fatima Ali",
      category: "Health & Medical",
      amount: 1200000,
      account_no: 9876543210,
      description:
        "Many families in Pakistan cannot afford cancer treatment for their children. Your donation will directly fund chemotherapy sessions, medications, and hospital stays for 10 young patients at Shaukat Khanum.",
      status: 1,
      featured: 1,
      image: null,
    },
    {
      title: "Flood Relief for Balochistan Victims",
      name: "Muhammad Usman",
      category: "Disaster Relief",
      amount: 800000,
      account_no: 1122334455,
      description:
        "Devastating floods have destroyed thousands of homes in Balochistan. We are distributing emergency food packs, tents, blankets, and clean drinking water to 500 displaced families.",
      status: 1,
      featured: 0,
      image: null,
    },
    {
      title: "Daily Meals for Homeless in Karachi",
      name: "Sara Malik",
      category: "Food & Nutrition",
      amount: 300000,
      account_no: 5566778899,
      description:
        "In collaboration with Saylani Welfare Trust, we aim to provide two hot meals per day to over 300 homeless individuals on the streets of Karachi for three months.",
      status: 1,
      featured: 0,
      image: null,
    },
    {
      title: "Clean Water Wells for Thar Desert",
      name: "Bilal Ahmed",
      category: "Clean Water",
      amount: 650000,
      account_no: 6677889900,
      description:
        "Thousands of families in the Thar Desert walk hours each day to access unsafe drinking water. Help us install 10 solar-powered water wells that will serve over 2,000 people permanently.",
      status: 1,
      featured: 1,
      image: null,
    },
    {
      title: "Vocational Training for Women",
      name: "Ahmed Khan",
      category: "Women Empowerment",
      amount: 450000,
      account_no: 7788990011,
      description:
        "We are setting up a vocational training center in Rawalpindi to teach stitching, embroidery, and handicrafts to 50 underprivileged women, helping them earn an independent income.",
      status: 1,
      featured: 0,
      image: null,
    },
    {
      title: "Winter Support for Orphans",
      name: "Fatima Ali",
      category: "Orphan Care",
      amount: 200000,
      account_no: 8899001122,
      description:
        "Winter is harsh for children in orphanages without proper clothing. Help us provide warm clothes, blankets, heaters, and shoes to 150 orphaned children across 3 orphanages in Islamabad.",
      status: 1,
      featured: 0,
      image: null,
    },
    {
      title: "Scholarships for Bright Students",
      name: "Muhammad Usman",
      category: "Education",
      amount: 750000,
      account_no: 9900112233,
      description:
        "Talented students from low-income families are dropping out of university due to financial pressure. Your donation funds full scholarships covering tuition, books, and hostel fees for 15 deserving students.",
      status: 1,
      featured: 1,
      image: null,
    },
    // Pending case (status: 0) — awaiting admin approval
    {
      title: "Mobile Medical Camp for KPK Villages",
      name: "Sara Malik",
      category: "Health & Medical",
      amount: 350000,
      account_no: 1133557799,
      description:
        "We plan to run a 30-day mobile medical camp covering 20 remote villages in KPK, providing free consultations, medicines, and basic diagnostic tests to people with no access to healthcare.",
      status: 0,
      featured: 0,
      image: null,
    },
  ]);
  console.log(`Inserted ${fundraisers.length} fundraiser cases`);

  // ── NGO Cases ────────────────────────────────────────────────
  const ngoCases = await NgoCases.insertMany([
    {
      ngo_id: ngos[0]._id.toString(),
      title: "Ambulance Service Expansion",
      ngo_name: "Edhi Foundation",
      category: "Health & Medical",
      amount: 2000000,
      account_no: 1010101010,
      description:
        "Edhi Foundation runs the world's largest volunteer ambulance network. Help us add 20 new ambulances to our fleet to reach more accident sites, hospitals, and disaster zones across Pakistan.",
      status: 1,
      featured: 1,
      image: null,
    },
    {
      ngo_id: ngos[1]._id.toString(),
      title: "Zakat Fund for Cancer Patients",
      ngo_name: "Shaukat Khanum Memorial Trust",
      category: "Health & Medical",
      amount: 5000000,
      account_no: 2020202020,
      description:
        "75% of Shaukat Khanum patients are treated free of charge through Zakat and donations. Your contribution directly funds surgery, radiotherapy, and chemotherapy for patients who cannot afford treatment.",
      status: 1,
      featured: 1,
      image: null,
    },
    {
      ngo_id: ngos[2]._id.toString(),
      title: "Interest-Free Loans for Small Businesses",
      ngo_name: "Akhuwat Foundation",
      category: "Women Empowerment",
      amount: 1500000,
      account_no: 3030303030,
      description:
        "Akhuwat provides interest-free microfinance loans to help families start small businesses and escape the poverty cycle. Help us extend this program to 200 more families this year.",
      status: 1,
      featured: 0,
      image: null,
    },
    {
      ngo_id: ngos[3]._id.toString(),
      title: "Ramzan Food Drive 2024",
      ngo_name: "Saylani Welfare Trust",
      category: "Food & Nutrition",
      amount: 1000000,
      account_no: 4040404040,
      description:
        "During Ramzan, Saylani serves Iftar and Sehri to thousands of daily-wage workers and homeless people. Join hands to ensure no one in Karachi, Lahore, and Islamabad sleeps hungry this Ramzan.",
      status: 1,
      featured: 1,
      image: null,
    },
    {
      ngo_id: ngos[4]._id.toString(),
      title: "Mental Health Helpline for Youth",
      ngo_name: "Umang Pakistan",
      category: "Health & Medical",
      amount: 600000,
      account_no: 5050505050,
      description:
        "Umang runs Pakistan's first free mental health helpline. Help us keep the lines open 24/7 and train more volunteer counselors to support thousands of young Pakistanis struggling with depression and anxiety.",
      status: 1,
      featured: 0,
      image: null,
    },
  ]);
  console.log(`Inserted ${ngoCases.length} NGO cases`);

  // ── Payments ─────────────────────────────────────────────────
  const approvedFundraisers = fundraisers.filter((f) => f.status === 1);

  const payments = await Payment.insertMany([
    {
      user_id: users[0]._id.toString(),
      case_id: approvedFundraisers[0]._id.toString(),
      total_amount: 10000,
    },
    {
      user_id: users[1]._id.toString(),
      case_id: approvedFundraisers[0]._id.toString(),
      total_amount: 5000,
    },
    {
      user_id: users[2]._id.toString(),
      case_id: approvedFundraisers[1]._id.toString(),
      total_amount: 25000,
    },
    {
      user_id: users[3]._id.toString(),
      case_id: approvedFundraisers[1]._id.toString(),
      total_amount: 15000,
    },
    {
      user_id: users[4]._id.toString(),
      case_id: approvedFundraisers[2]._id.toString(),
      total_amount: 8000,
    },
    {
      user_id: users[0]._id.toString(),
      case_id: approvedFundraisers[3]._id.toString(),
      total_amount: 3000,
    },
    {
      user_id: users[1]._id.toString(),
      case_id: approvedFundraisers[4]._id.toString(),
      total_amount: 20000,
    },
    {
      user_id: users[2]._id.toString(),
      case_id: approvedFundraisers[4]._id.toString(),
      total_amount: 12000,
    },
    {
      user_id: users[3]._id.toString(),
      case_id: approvedFundraisers[5]._id.toString(),
      total_amount: 7500,
    },
    {
      user_id: users[4]._id.toString(),
      case_id: approvedFundraisers[6]._id.toString(),
      total_amount: 5000,
    },
  ]);
  console.log(`Inserted ${payments.length} payments`);

  // ── Summary ──────────────────────────────────────────────────
  console.log("\n=== Seed Complete ===");
  console.log(`Categories : ${categories.length}`);
  console.log(`Admin      : 1  (email: admin@charitable.com | password: ${USER_PASSWORD})`);
  console.log(`Users      : ${users.length}  (password for all: ${USER_PASSWORD})`);
  console.log(`NGOs       : ${ngos.length}`);
  console.log(`Fundraisers: ${fundraisers.length} (${approvedFundraisers.length} approved, 1 pending)`);
  console.log(`NGO Cases  : ${ngoCases.length}`);
  console.log(`Payments   : ${payments.length}`);

  await mongoose.disconnect();
  console.log("\nDisconnected. Done!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  mongoose.disconnect();
  process.exit(1);
});
