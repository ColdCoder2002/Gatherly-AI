import mongoose from 'mongoose';


const eventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        date: {
            type: Date,
            required:true,
        },
        endDate: {
            type: Date,
            required: true
        },
        venue: {
            name: { type: String, required: true },
            address: { type: String, required: true },
            city: { type: String, required: true },
            location: {
                type: { type: String, required:true },
                coordinates:{type: [Number], required: true}
            },
        },
        banner: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            enum: ['tech', 'music', 'sports', 'college', 'corporate', 'other'],
            required:true,
        },
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref:"User",
        },
        capacity: {
            type: Number,
            required:true
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
            default:'upcoming',
        },
    }, {timestamps: true}
)

eventSchema.index({"venue.location": "2dsphere"})


const Event = mongoose.model("Event", eventSchema);

export default Event;