import { nanoid } from 'nanoid';
import { query } from '../config/db.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { runValidationPipeline } from '../services/orchestrator.js';

const AGENT_TYPES = ['market', 'competition', 'monetization', 'risk'];

export const createValidation = asyncHandler(async (req, res) => {
  const { ideaText, targetMarket } = req.body;

  const { rows } = await query(
    `INSERT INTO validations (user_id, idea_text, target_market, status)
     VALUES ($1, $2, $3, 'pending') RETURNING *`,
    [req.user.id, ideaText, targetMarket]
  );
  const validation = rows[0];

  await Promise.all(
    AGENT_TYPES.map((type) =>
      query(`INSERT INTO agent_jobs (validation_id, agent_type, status) VALUES ($1, $2, 'queued')`, [
        validation.id,
        type,
      ])
    )
  );

  runValidationPipeline(validation.id).catch((err) => {
    console.error(`Validation pipeline failed for ${validation.id}:`, err);
  });

  res.status(202).json({ validation });
});

export const listValidations = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, idea_text, target_market, status, overall_score, verdict, is_public, share_slug, created_at, completed_at
     FROM validations WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
    [req.user.id]
  );
  res.json({ validations: rows });
});

export const getValidation = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, user_id, idea_text, target_market, status, error_message, overall_score, verdict, verdict_summary, 
     market_result, competition_result, monetization_result, risk_result, sources, is_public, share_slug, created_at, completed_at 
     FROM validations WHERE id = $1 AND user_id = $2`,
    [req.params.id, req.user.id]
  );
  if (!rows[0]) throw new AppError('Validation not found.', 404, 'NOT_FOUND');

  const { rows: jobs } = await query(
    `SELECT agent_type, status, error_message, started_at, finished_at FROM agent_jobs WHERE validation_id = $1`,
    [req.params.id]
  );

  res.json({ validation: rows[0], agentJobs: jobs });
});

export const deleteValidation = asyncHandler(async (req, res) => {
  const { rowCount } = await query(`DELETE FROM validations WHERE id = $1 AND user_id = $2`, [
    req.params.id,
    req.user.id,
  ]);
  if (!rowCount) throw new AppError('Validation not found.', 404, 'NOT_FOUND');
  res.status(204).end();
});

export const toggleShare = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, status, is_public, share_slug FROM validations WHERE id = $1 AND user_id = $2`,
    [req.params.id, req.user.id]
  );
  const validation = rows[0];
  if (!validation) throw new AppError('Validation not found.', 404, 'NOT_FOUND');
  if (validation.status !== 'completed') {
    throw new AppError('Only completed reports can be shared.', 400, 'NOT_COMPLETED');
  }

  if (validation.is_public) {
    await query(`UPDATE validations SET is_public = false WHERE id = $1`, [validation.id]);
    return res.json({ isPublic: false, shareSlug: null });
  }

  const slug = validation.share_slug || nanoid(10);
  await query(`UPDATE validations SET is_public = true, share_slug = $2 WHERE id = $1`, [
    validation.id,
    slug,
  ]);
  res.json({ isPublic: true, shareSlug: slug });
});

export const getSharedValidation = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT v.*, u.name as author_name FROM validations v
     JOIN users u ON u.id = v.user_id
     WHERE v.share_slug = $1 AND v.is_public = true`,
    [req.params.slug]
  );
  if (!rows[0]) throw new AppError('This report is private or no longer exists.', 404, 'NOT_FOUND');
  res.json({ validation: rows[0] });
});
