import crypto from "crypto";
import QRCode from "qrcode";

// No 0/O or 1/I, because staff may have to type the code by hand.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

// 16 random characters from 32 options = 80 bits, far too many to guess.
const createTicketCode = () =>
    Array.from(crypto.randomBytes(16), (byte) => ALPHABET[byte % 32])
        .join("")
        .match(/.{4}/g)
        .join("-")

const generateQR = async () => {
    const qrData = createTicketCode()
    const qrCode = await QRCode.toDataURL(qrData, { errorCorrectionLevel: "M", margin: 1, width: 320 })
    return { qrData, qrCode }
}

export default generateQR
