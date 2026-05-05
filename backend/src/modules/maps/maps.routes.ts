import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { autocomplete, directions, geocode, reverseGeocode } from './maps.controller';

const router = Router();

router.use(authenticate);
router.get('/geocode', geocode);
router.get('/reverse-geocode', reverseGeocode);
router.get('/directions', directions);
router.get('/autocomplete', autocomplete);

export default router;
