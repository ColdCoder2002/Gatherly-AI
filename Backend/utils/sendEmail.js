import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
})

const sendEmail = async ({ to, subject, html, attachments }) => {
    await transporter.sendMail({
        from: `"Gatherly" <${process.env.SMTP_FROM}>`,
        to,
        subject,
        html,
        attachments,
    })
}

export default sendEmail
