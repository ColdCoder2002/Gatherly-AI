// Emails and PDFs are created on the server, so the timezone must be explicit.
const formatDate = (date) =>
    new Intl.DateTimeFormat("en-IN", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
    }).format(date) + " IST"

export default formatDate
