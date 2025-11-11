import db from "../config/db.js";
import { checkOverlap } from "../utils/overlapChecker.js";

export const createBooking = async (req, res) => {
  try {
    const {
      customer_name,
      customer_email,
      booking_date,
      booking_type,
      booking_slot,
      booking_from,
      booking_to,
    } = req.body;

    const userId = req.user.id;
    const email = req.user.email;


    if (!customer_name || !customer_email || !booking_date || !booking_type) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookingDateObj = new Date(booking_date);
    if (bookingDateObj < today) {
      return res.status(400).json({ message: "Booking date cannot be in the past." });
    }

    if (booking_type === "Half Day" && !booking_slot) {
      return res.status(400).json({ message: "Booking slot is required for Half Day booking." });
    }

    if (booking_type === "Custom" && (!booking_from || !booking_to)) {
      return res.status(400).json({ message: "Booking start and end time are required for Custom booking." });
    }

    let slot = booking_slot || null;
    let fromTime = booking_from || null;
    let toTime = booking_to || null;

    if (booking_type === "Full Day") {
      slot = null;
      fromTime = null;
      toTime = null;
    }

    if (booking_type === "Half Day") {
      fromTime = null;
      toTime = null;
    }

    if (booking_type === "Custom") {
      slot = null;
    }

    const [existing] = await db.query(
      "SELECT * FROM bookings WHERE booking_date = ?",
      [booking_date]
    );

    try {
      const isAvailable = checkOverlap(
        {
          booking_type,
          booking_slot: slot,
          booking_from: fromTime,
          booking_to: toTime,
        },
        existing
      );

      if (!isAvailable) {
        return res
          .status(400)
          .json({ message: "Booking overlaps with an existing slot." });
      }
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }

    await db.query(
      `INSERT INTO bookings 
        (customer_name, customer_email, booking_date, booking_type, booking_slot, booking_from, booking_to, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer_name.trim(),
        customer_email.trim(),
        booking_date,
        booking_type,
        slot,
        fromTime,
        toTime,
        userId,
      ]
    );

    return res.status(201).json({ message: "Booking created successfully." });
  } catch (err) {
    console.error("Booking Error:", err);
    return res.status(500).json({ message: "Booking creation failed." });
  }
};
