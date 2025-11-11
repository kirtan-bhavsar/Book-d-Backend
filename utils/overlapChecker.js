export const checkOverlap = (newBooking, existingBookings) => {
  const { booking_type, booking_slot, booking_from, booking_to } = newBooking;

  const parseTime = (t) => {
    if (!t) return null;
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  const OPEN_TIME = 8 * 60; 
  const CLOSE_TIME = 20 * 60; 

  let newStart, newEnd;

  if (booking_type === "Full Day") {
    newStart = OPEN_TIME;
    newEnd = CLOSE_TIME;
  } else if (booking_type === "Half Day") {
    if (booking_slot === "First Half") {
      newStart = 8 * 60;
      newEnd = 14 * 60;
    } else if (booking_slot === "Second Half") {
      newStart = 14 * 60;
      newEnd = 20 * 60;
    }
  } else if (booking_type === "Custom") {
    newStart = parseTime(booking_from);
    newEnd = parseTime(booking_to);

    if (newStart < OPEN_TIME || newEnd > CLOSE_TIME) {
      throw new Error("We are not available outside 8:00 AM – 8:00 PM.");
    }
  }

  for (const b of existingBookings) {
    let existStart, existEnd;

    if (b.booking_type === "Full Day") {
      existStart = OPEN_TIME;
      existEnd = CLOSE_TIME;
    } else if (b.booking_type === "Half Day") {
      if (b.booking_slot === "First Half") {
        existStart = 8 * 60;
        existEnd = 14 * 60;
      } else if (b.booking_slot === "Second Half") {
        existStart = 14 * 60;
        existEnd = 20 * 60;
      }
    } else if (b.booking_type === "Custom") {
      existStart = parseTime(b.booking_from);
      existEnd = parseTime(b.booking_to);
    }

    if (Math.max(newStart, existStart) < Math.min(newEnd, existEnd)) {
      return false;
    }
  }

  return true;
};
