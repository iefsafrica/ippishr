import express, { Router } from 'express';
import { validateAward } from './validators';
import * as AwardController from './controllers';

const router = Router();

router.get('/', AwardController.getAwards);
router.get('/:id', AwardController.getAwardById);
router.post('/', validateAward, AwardController.createAward);
router.put('/:id', validateAward, AwardController.updateAward);
router.delete('/:id', AwardController.deleteAward);

export default router;
