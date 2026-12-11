import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getSummary,
  listApplications,
  markFollowedUp,
  updateApplication,
} from '../controllers/applicationController.js';

const router = Router();

router.route('/').get(listApplications).post(createApplication);
// Must come before "/:id", or Express would treat "summary" as an id.
router.get('/summary', getSummary);
router.route('/:id').get(getApplication).patch(updateApplication).delete(deleteApplication);
router.post('/:id/follow-up', markFollowedUp);

export default router;
