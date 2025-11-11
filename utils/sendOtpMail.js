import { Resend } from "resend";
import dotenv from "dotenv/config";

const sendOtpMail = async (res, email, otp) => {
  const resend = new Resend(process.env.RESENT_API_KEY);

  const from = "Todo Team <teamtwodo@twodo.xyz>";
  const to = email;
  const subject = "Login Code Inside - Valid for 10 Minutes";
  const body = `
  <body>
    <p><strong>Email Verification OTP</strong></p>
    <p>Hello,</p>
    <p>Use the following OTP to verify your email:</p>
    <p><strong><span>${otp}</span></strong></p>
    <p>This OTP is valid for <strong>10 minutes</strong>.</p>
    <p>— The Booking Team</p>
  </body>`;

  const { data, error } = await resend.emails.send({
    from,
    to,
    subject,
    html: body,
  });

  if (error) return res.status(400).json({ error });
  console.log("OTP sent:", data);

  return res.status(200).json({ message: "OTP sent successfully" });
};

export default sendOtpMail;
