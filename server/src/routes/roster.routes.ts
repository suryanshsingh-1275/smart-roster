import { Router } from 'express';
import * as ctrl from '../controllers/roster.controller';

const router = Router();
router.post('/generate', ctrl.generate);
router.get('/:month', ctrl.get);
router.put('/:month/cell', ctrl.setCell);
router.get('/:month/suggestions', ctrl.getSuggestions);
router.post('/:month/apply', ctrl.apply);

export default router;