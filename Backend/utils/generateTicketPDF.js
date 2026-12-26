import PDFDocument from "pdfkit";
import formatDate from "./formatDate.js";

// The built-in PDF fonts only cover Latin characters, so anything else is dropped
// instead of being printed as garbage.
const latin = (text, fallback) => text.replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim() || fallback

// Expects a ticket with user, event and ticketType populated. Resolves to a Buffer.
const generateTicketPDF = (ticket) =>
    new Promise((resolve, reject) => {
        const { event, ticketType, user } = ticket
        const doc = new PDFDocument({ size: [420, 640], margin: 36, info: { Title: "Gatherly ticket" } })

        const chunks = []
        doc.on("data", (chunk) => chunks.push(chunk))
        doc.on("end", () => resolve(Buffer.concat(chunks)))
        doc.on("error", reject)

        doc.rect(0, 0, 420, 76).fill("#0b6b53")
        doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(22).text("Gatherly", 36, 27)
        doc.font("Helvetica").fontSize(11).text("Entry ticket", 36, 33, { align: "right" })

        doc.fillColor("#10201c").font("Helvetica-Bold").fontSize(20)
            .text(latin(event.title, "Event ticket"), 36, 100, { height: 50, ellipsis: true })

        const row = (label, value) => {
            doc.moveDown(0.7)
            doc.font("Helvetica").fontSize(9).fillColor("#566761").text(label)
            doc.font("Helvetica-Bold").fontSize(12).fillColor("#10201c").text(value, { height: 30, ellipsis: true })
        }
        row("When", formatDate(event.date))
        row("Where", latin(`${event.venue.name}, ${event.venue.address}, ${event.venue.city}`, "See event page"))
        row("Attendee", latin(user.name, user.email))
        row("Ticket", `${latin(ticketType.name, "Ticket")} (${ticketType.price ? `Rs. ${ticketType.price}` : "Free"})`)

        doc.moveTo(24, 380).lineTo(396, 380).dash(5, { space: 4 }).stroke("#b9c7c2").undash()

        const qrImage = Buffer.from(ticket.qrCode.split(",")[1], "base64")
        doc.image(qrImage, 125, 398, { width: 170 })
        doc.font("Courier-Bold").fontSize(12).text(ticket.qrData, 36, 578, { align: "center" })

        doc.end()
    })

export default generateTicketPDF
