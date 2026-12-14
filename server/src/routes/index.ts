import { Router } from 'express';
import rosterRoutes from './roster.routes';
import systemRoutes from './system.routes';
import crudRoutes from './crud.routes';

const router = Router();
router.use('/roster', rosterRoutes);   // specific routes first
router.use('/', systemRoutes);
router.use('/', crudRoutes);           // generic /:collection routes last

export default router;