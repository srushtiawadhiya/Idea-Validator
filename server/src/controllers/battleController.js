import { query } from '../config/db.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { createBattle, runBattlePipeline } from '../services/battleService.js';

export const startBattle = asyncHandler(async (req, res) => {
  const { validationAId, validationBId } = req.body;
  const battle = await createBattle(req.user.id, validationAId, validationBId);
  
  // Run the battle pipeline in the background (fire and forget)
  runBattlePipeline(battle.id).catch((err) => {
    console.error(`Battle pipeline failed for ${battle.id}:`, err);
  });
  
  res.status(202).json({ battle });
});

export const listBattles = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT b.*,
            va.idea_text as idea_a_text, vb.idea_text as idea_b_text
     FROM battles b
     JOIN validations va ON va.id = b.validation_a_id
     JOIN validations vb ON vb.id = b.validation_b_id
     WHERE b.user_id = $1
     ORDER BY b.created_at DESC LIMIT 50`,
    [req.user.id]
  );
  res.json({ battles: rows });
});

export const getBattle = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT b.*,
            va.idea_text as idea_a_text, va.overall_score as score_a, va.verdict as verdict_a,
            vb.idea_text as idea_b_text, vb.overall_score as score_b, vb.verdict as verdict_b
     FROM battles b
     JOIN validations va ON va.id = b.validation_a_id
     JOIN validations vb ON vb.id = b.validation_b_id
     WHERE b.id = $1 AND b.user_id = $2`,
    [req.params.id, req.user.id]
  );
  if (!rows[0]) throw new AppError('Battle not found.', 404, 'NOT_FOUND');
  res.json({ battle: rows[0] });
});
