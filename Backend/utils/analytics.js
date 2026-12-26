import Order from "../models/order.model.js";
import Ticket from "../models/ticket.model.js";
import TicketType from "../models/ticketType.model.js";

const TIMEZONE = "Asia/Kolkata"
const DAY = 24 * 60 * 60 * 1000

const toDay = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(date)

// Revenue and tickets for a set of events. Refunded and failed orders never count.
export const getTotals = async (eventIds) => {
    const [[sales], checkedIn] = await Promise.all([
        Order.aggregate([
            { $match: { event: { $in: eventIds }, status: "paid" } },
            { $group: { _id: null, revenue: { $sum: "$totalAmount" }, ticketsSold: { $sum: "$quantity" } } },
        ]),
        Ticket.countDocuments({ event: { $in: eventIds }, isUsed: true }),
    ])
    return { revenue: sales?.revenue ?? 0, ticketsSold: sales?.ticketsSold ?? 0, checkedIn }
}

// One entry per day. Days without sales are filled with zeros, otherwise the chart
// would hide the gaps.
export const getDailySales = async (eventIds, days = 30) => {
    const now = Date.now()
    const rows = await Order.aggregate([
        { $match: { event: { $in: eventIds }, status: "paid", paidAt: { $gte: new Date(now - days * DAY) } } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt", timezone: TIMEZONE } },
                revenue: { $sum: "$totalAmount" },
                tickets: { $sum: "$quantity" },
            },
        },
    ])

    const byDay = new Map(rows.map(({ _id, ...values }) => [_id, values]))
    return Array.from({ length: days }, (_, index) => {
        const day = toDay(new Date(now - (days - 1 - index) * DAY))
        return { day, revenue: 0, tickets: 0, ...byDay.get(day) }
    })
}

export const getSalesByType = async (eventId) => {
    const [types, sales, checkins] = await Promise.all([
        TicketType.find({ event: eventId }).sort({ price: 1 }).select("name price capacity"),
        Order.aggregate([
            { $match: { event: eventId, status: "paid" } },
            { $group: { _id: "$ticketType", revenue: { $sum: "$totalAmount" }, sold: { $sum: "$quantity" } } },
        ]),
        Ticket.aggregate([
            { $match: { event: eventId, isUsed: true } },
            { $group: { _id: "$ticketType", count: { $sum: 1 } } },
        ]),
    ])

    const find = (rows, id) => rows.find((row) => row._id.equals(id))
    return types.map(({ _id, name, price, capacity }) => ({
        _id,
        name,
        price,
        capacity,
        sold: find(sales, _id)?.sold ?? 0,
        revenue: find(sales, _id)?.revenue ?? 0,
        checkedIn: find(checkins, _id)?.count ?? 0,
    }))
}

export const getSalesByEvent = async (events) => {
    const sales = await Order.aggregate([
        { $match: { event: { $in: events.map((event) => event._id) }, status: "paid" } },
        { $group: { _id: "$event", revenue: { $sum: "$totalAmount" }, sold: { $sum: "$quantity" } } },
    ])
    const byEvent = new Map(sales.map((row) => [String(row._id), row]))

    return events
        .map(({ _id, title, date, capacity }) => ({
            _id,
            title,
            date,
            capacity,
            sold: byEvent.get(String(_id))?.sold ?? 0,
            revenue: byEvent.get(String(_id))?.revenue ?? 0,
        }))
        .sort((a, b) => b.revenue - a.revenue || b.sold - a.sold)
}
