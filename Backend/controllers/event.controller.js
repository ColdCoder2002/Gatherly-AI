import ApiError from "../utils/ApiError.js";
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from "../utils/AsyncHandler.js";
import uploadToCloudinary from "../utils/cloudinary.js";
import Event from "../models/event.model.js";

const createEvent = asyncHandler(async (req, res) => {
    //1. Check Image
    if (!req.file) {
        throw new ApiError(400, "Banner image is required")
    }

    //2. Upload in Cloudinary
    const bannerUrl = await uploadToCloudinary(req.file.buffer)

    //3. Taking fields from Body
    const { title, description, date, endDate, venue, category, capacity } = req.body;

    //4. Creating Event
    const event = await Event.create({
        title,
        description,
        date,
        endDate,
        venue,
        category,
        capacity,
        banner: bannerUrl,
        organizer: req.user._id
    })

    //5. Send Response
    res.status(201).json(new ApiResponse(201, event, "Event Created Successfully!"))

})


const getAllEvents = asyncHandler(async (req, res) => {
    //*(Filter & Pagination)
    //1. Take Query Params
    const { page = 1, limit = 10, city, category } = req.query;

    //2. Filter Object
    const filter = { isPublished: true }
    if (city) filter["venue.city"] = city;
    if (category) filter.category = category;

    //3. Calculation of Pagination
    const skip = (page - 1) * limit;

    //4. Fetching Event
    const events = await Event.find(filter)
        .populate('organizer', 'name email')
        .skip(skip)
        .limit(Number(limit))
        .sort({ date: 1 })
    
    //5. Total Count
    const total = await Event.countDocuments(filter)

    //6. Send Response
    res.status(200).json(new ApiResponse(200, {
        events,
        total,
        page: Number(page),
        totalPages:Math.ceil(total/limit)
    }, "Events fetched successfully"))
})


const getEventById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const event = await Event.findById(id).populate('organizer', 'name email');
    if (!event) throw new ApiError(404, "Event not exist")
    
    res.status(200).json(new ApiResponse(200, 
        event, "Event fetch succesfully"
    ))
})

export{createEvent, getAllEvents, getEventById}