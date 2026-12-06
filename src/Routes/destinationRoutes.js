import { Router } from 'express';
import { 
  getAllDestinations, 
  getDestinationById, 
  addDestination as createDestination, 
  updateDestination, 
  deleteDestination 
} from '../Controller/destination.Controller.js';
import { 
  addDestinationSchema, 
  updateDestinationSchema 
} from '../../Validations/destination.validate.js';
import { validateBody } from '../../middlewares/validateJoi.middleware.js';
import { auth, authAdmin } from '../../middlewares/auth.middleware.js';

const router = Router();

// הגדרת מידלוורים לתיקוף גוף הבקשה
const validateAddDestination = validateBody(addDestinationSchema);
const validateUpdateDestination = validateBody(updateDestinationSchema);

// נתיבי הראוטר
router.get('/', getAllDestinations);
router.get('/:id', getDestinationById);
router.use(auth, authAdmin);
router.post('/', validateAddDestination, createDestination);
router.put('/:id', validateUpdateDestination, updateDestination);
router.delete('/:id', deleteDestination);

export default router;