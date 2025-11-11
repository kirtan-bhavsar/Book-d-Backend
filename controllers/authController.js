import db from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import sendOtpMail from "../utils/sendOtpMail.js";

const signup = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    firstName.trim();
    lastName.trim();
    email.trim();
    password.trim();

    if(!firstName || !lastName || !email || !password){
      return res.status(400).json({message:"All the details are compulsary"});
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Please provide a valid email Id" });
  }

    const [existing] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    if (existing.length)
      return res.status(400).json({ message: "Email already registered" });

    const salt = await bcrypt.genSalt(10);

    const hashed = await bcrypt.hash(password, salt);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await db.query(
      "INSERT INTO users (first_name, last_name, email, password, otp) VALUES (?, ?, ?, ?, ?)",
      [firstName, lastName, email, hashed, otp]
    );

    await sendOtpMail(res, email, otp);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Signup failed" });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    email.trim();
    otp.trim();

    if(!email || !otp){
      return res.status(400).json({message:"All the details are compulsary"});
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Please provide a valid email Id" });
  }

    const [user] = await db.query(
      "SELECT * FROM users WHERE email = ? AND otp = ?",
      [email, otp]
    );

    if (!user.length) return res.status(400).json({ message: "Invalid OTP" });

    await db.query(
      "UPDATE users SET is_verified = 1, otp = NULL WHERE email = ?",
      [email]
    );
    res.status(200).json({ message: "Email verified successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;


    if(!email || !password){
      return res.status(400).json({message:"All the details are compulsary"});
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Please provide a valid email Id" });
  }

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (!users.length)
      return res.status(400).json({ message: "User not found" });

    const user = users[0];
    if (!user.is_verified)
      return res
        .status(403)
        .json({ message: "Please verify your email first" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Incorrect password" });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res
      .cookie("token", token, {
        httpOnly: true,
        sameSite: "None",
        secure: true,
      })
      .json({ message: "Login successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};

export {login,signup,verifyOtp};
