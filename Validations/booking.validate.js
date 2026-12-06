import Joi from "joi";

export const AddBookingSchema = Joi.object({
    packageId: Joi.string().required(),
    guestsDetails: Joi.array().items(
        Joi.object({
            fullName: Joi.string().required(),
            idNumber: Joi.string().required(),
            age: Joi.number().integer().min(0).required()
        })
    ).min(1).required(),
    specialRequests: Joi.string().allow("", null)
});

export const updateBookingSchema = Joi.object({
    guestsDetails: Joi.array().items(
        Joi.object({
            fullName: Joi.string(),
            idNumber: Joi.string(),
            age: Joi.number().integer().min(0)
        })
    ),
    specialRequests: Joi.string().allow("", null)
});