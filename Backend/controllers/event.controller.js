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


export{createEvent}