import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import { env } from "../src/config/env.js";

// ==========================================
// Authentication - אימות זהות המשתמש (האם מחובר למערכת)
// ==========================================
export const auth = (req, res, next) => {
    // חילוץ הטוקן מכותרת הבקשה ווידוא שהוא בפורמט Bearer
    const authorization = req.headers.authorization;
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
        return next(new AppError("Authentication token is required", 401, "Unauthorized"));
    }

    // וידוא שמפתח ההצפנה מוגדר בשרת
    if (!env.JWT_SECRET) {
        return next(new AppError("JWT_SECRET is not configured", 500, "Server Error"));
    }

    let userData;

    try {
        // פענוח ואימות חתימת הטוקן
        userData = jwt.verify(token, env.JWT_SECRET);

        // בדיקה שמבנה המידע בתוך הטוקן תקין ומכיל מזהה ותפקיד
        if (
            typeof userData !== "object" ||
            userData === null ||
            !userData._id ||
            typeof userData.role !== "string"
        ) {
            return next(new AppError("Invalid authentication token", 401, "Unauthorized"));
        }
    } catch {
        return next(new AppError("Invalid or expired authentication token", 401, "Unauthorized"));
    }

    // שמירת פרטי המשתמש (קוד משתמש ותפקיד) על אובייקט הבקשה והעברה למידלוואר הבא
    req.userData = userData; // { _id, role }
    return next();
};

// ==========================================
// Authorization - בדיקת הרשאות לפי תפקיד (Middleware Creator)
// ==========================================
// במקום לשכפל קוד לכל תפקיד (מנהל, מורה, תלמיד), הפונקציה מקבלת רשימת תפקידים מורשים
export const authRole = (...allowedRoles) => (req, res, next) => {
    // הגנה למקרה ש-authRole הופעל בטעות בלי auth לפניו
    if (!req.userData) {
        return next(new AppError("Authentication is required", 401, "Unauthorized"));
    }

    // בדיקה האם התפקיד של המשתמש כלול ברשימת התפקידים המורשים לפעולה
    if (!allowedRoles.includes(req.userData.role)) {
        return next(new AppError("You do not have permission to access this resource", 403, "Forbidden"));
    }

    return next();
};

// קיצור דרך נוח לנתיבים שמורשים למנהל בלבד
export const authAdmin = authRole("admin");