import { Router } from 'express';
import * as ctrl from '../controllers/system.controller';

const router = Router();
router.get('/data', ctrl.getData);
router.post('/reset', ctrl.resetData);

export default router;