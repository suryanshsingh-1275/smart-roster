import { Router } from 'express';
import * as ctrl from '../controllers/crud.controller';
import { requireCollection } from '../middleware/collection';

const router = Router();
router.post('/:collection', requireCollection, ctrl.create);
router.put('/:collection/:id', requireCollection, ctrl.update);
router.delete('/:collection/:id', requireCollection, ctrl.remove);

export default router;