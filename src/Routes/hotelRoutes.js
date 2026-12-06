import { Router } from 'express';
import { 
  getAllHotels, 
  getHotelById, 
  addHotel as createHotel, 
  updateHotel, 
  deleteHotel 
} from '../Controller/hotel.Controller.js';
import { 
  addHotelSchema, 
  updateHotelSchema 
} from '../../Validations/hotel.validate.js';
import { validateBody } from '../../middlewares/validateJoi.middleware.js';
import { auth, authAdmin } from '../../middlewares/auth.middleware.js';

const router = Router();

// הגדרת מידלוורים לתיקוף גוף הבקשה
const validateAddHotel = validateBody(addHotelSchema);
const validateUpdateHotel = validateBody(updateHotelSchema);

// נתיבי הראוטר
router.get('/', getAllHotels);
router.get('/:id', getHotelById);
router.use(auth, authAdmin);
router.post('/', validateAddHotel, createHotel);
router.put('/:id', validateUpdateHotel, updateHotel);
router.delete('/:id', deleteHotel);

export default router;