import { isValidObjectId } from "mongoose";
import Booking from "../model/booking.model.js";
import VacationPackage from "../model/vacationPackage.model.js";
import { AppError } from "../../utils/AppError.js";

// פונקציה עזר שמחזירה פילטר לפי תפקיד המשתמש
const getBookingFilter = (userData) => userData.role === "admin" ? {} : { userId: userData._id };

export const getAllBookings = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query; // ? פרמטרים לא חובה עם ערכי ברירת מחדל

        const filter = getBookingFilter(req.userData);
        const bookings = await Booking.find(filter) // חיפוש באוסף
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Booking.countDocuments(filter); // מחזיר כמה הזמנות יש באוסף

        res.json({ data: bookings, total });
    } catch (error) {
        res.status(500).json({ error: error });
    }
};

export const getBookingById = async (req, res, next) => {
    try {
        const { id } = req.params; // פרמטרים חובה מזהי משאב

        if (!isValidObjectId(id))
            return res.status(404).json({ error: 'booking not valid' });

        const booking = await Booking.findOne({ _id: id, ...getBookingFilter(req.userData) });

        if (!booking) {
            return res.status(404).json({ error: 'booking not found' });
        }

        return res.json(booking);
    } catch (error) {
        res.status(500).json({ error: error });
    }
};

export const createBooking = async (req, res, next) => {
    try {
        const { packageId, guestsDetails, specialRequests } = req.body;

        if (!isValidObjectId(packageId)) {
            throw new AppError("package id is not valid", 400, "Bad Request");
        }

        const vacationPackage = await VacationPackage.findById(packageId);

        if (!vacationPackage) {
            throw new AppError("vacation package not found", 404, "Not Found");
        }

        if (!vacationPackage.isAvailable) {
            throw new AppError("vacation package is not available", 409, "Conflict");
        }

        const discountPercentage = vacationPackage.discountPercentage ?? 0;
        const totalAmountPaid = Math.round(
            vacationPackage.totalPrice * (1 - discountPercentage / 100) * 100
        ) / 100;

        const newBooking = new Booking({
            userId: req.userData._id,
            packageId: vacationPackage._id,
            guestsDetails,
            totalAmountPaid,
            paymentStatus: "pending",
            specialRequests,
        });

        await newBooking.save();
        return res.status(201).json(newBooking);
    } catch (error) {
        return next(error);
    }
};

export const updateBooking = async (req, res, next) => {
    try {
        console.log(req.body);
        
        const { id } = req.params; // פרמטרים חובה מזהי משאב

        if (!isValidObjectId(id))
            return res.status(404).json({ error: 'booking not valid' });

        const booking = await Booking.findOneAndUpdate(
            { _id: id, ...getBookingFilter(req.userData) },
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!booking) {
            return res.status(404).json({ error: 'booking not found' });
        }

        return res.json(booking);
    } catch (error) {
        res.status(500).json({ error: error });
    }
};

export const deleteBooking = async (req, res, next) => {
    try {
        const { id } = req.params; // פרמטרים חובה מזהי משאב

        if (!isValidObjectId(id))
            return res.status(404).json({ error: 'booking not valid' });

        const booking = await Booking.findOneAndDelete({ _id: id, ...getBookingFilter(req.userData) });

        if (!booking) {
            return res.status(404).json({ error: 'booking not found' });
        }

        return res.status(204).json();
    } catch (error) {
        res.status(500).json({ error: error });
    }
};