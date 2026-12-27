import nodemailer from "nodemailer";


const transporter = nodemailer.createTransport({

    service: "gmail",
    auth:{
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
})

export const sendOrderConfirmationEmail = async (email:string, orderId: number, totalAmount: number) =>{

    await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your ShopSphere Order Confirmation",

    html: `
      <h2>Thank you for your order!</h2>
      <p>Your order has been successfully placed.</p>

      <p><strong>Order ID:</strong> ${orderId}</p>
      <p><strong>Total Amount:</strong> ₹${totalAmount}</p>

      <p>Thank you for shopping with ShopSphere.</p>
    `,
  });
}