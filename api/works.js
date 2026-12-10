import justiceNewsHandler from "../server/justiceNewsHandler.js";
import { randomBytes } from 'crypto';
import { ensureGiftRecipientsColumn, getSql, WRITABLE, ARRAY_COLS, SORT_COLUMNS, norm } from './_lib.js';
import { gqDocumentaries } from '../server/gqDocumentaries.js';
import { saveGqDocumentaries } from '../server/saveGqDocumentaries.js';
import { isPersonStudyImport } from '../server/personStudyWorkId.js';
import { validStudyId } from '../server/personStudies.js';
import { savePersonStudy } from '../server/savePersonStudy.js';

async function addGqSelection(sql, ids, res) {
  const selected = gqDocumentaries.filter(work => ids.includes(work.id));
  if (!selected.length || selected.length !== new Set(ids).size) {
    return res.status(400).json({ error: 'Sélection de documentaires invalide.' });
  }
  return res.status(201).json(await saveGqDocumentaries(sql, selected));
}

export default async function handler(req, res) {
  if (req.query?.mode === 'justice-news') return justiceNewsHandler(req, res);
  try {
    const sql = getSql();

    if (req.method === 'DELETE' && req.query.mode === 'person-studies') {
      const { catalogue, id } = req.query;
      if (!validStudyId(catalogue, id)) return res.status(400).json({ error: 'Étude invalide.' });
      const [table] = await sql`select to_regclass('person_studies') as name`;
      if (table.name) {
        await sql`delete from person_studies where catalogue = ${catalogue} and person_id = ${id}`;
      }
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'GET') {
      if (req.query.mode === 'person-studies') {
        res.setHeader('Cache-Control', 'no-store');
        const [table] = await sql`select to_regclass('person_studies') as name`;
        const studies = table.name ? await sql`select catalogue, person_id as id, name from person_studies order by name` : [];
        return res.status(200).json(studies);
      }
      let sort = (req.query.sort || '-created_date').toString();
      let dir = 'ASC';
      if (sort.startsWith('-')) { dir = 'DESC'; sort = sort.slice(1); }
      if (!SORT_COLUMNS.has(sort)) sort = 'created_date';
      let limit = parseInt(req.query.limit, 10);
      if (!Number.isFinite(limit) || limit <= 0 || limit > 10000) limit = 5000;
      // Optional pagination; legacy callers retain the complete catalogue contract.
      const offsetParam = req.query.offset;
      const paginated = offsetParam !== undefined;
      const offset = paginated ? Number(offsetParam) : 0;
      if (!Number.isSafeInteger(offset) || offset < 0 || offset > 1000000) {
        return res.status(400).json({ error: 'Pagination invalide.' });
      }
      const order = `${sort} ${dir} nulls last${paginated ? ', id asc' : ''}`;
      const rows = await sql.query(
        `select * from works order by ${order} limit $1${paginated ? ' offset $2' : ''}`,
        paginated ? [limit, offset] : [limit]
      );
      return res.status(200).json(rows.map(work => {
        const row = isPersonStudyImport(work) ? { ...work, from_person_study: true } : work;
        if (req.query.view !== 'catalogue') return row;
        const { description, personal_note: _personalNote, ...summary } = row;
        const preview = description?.trim();
        return {
          ...summary,
          description_preview: preview?.length > 120 ? preview.slice(0, 119).trimEnd() + '…' : preview || undefined,
        };
      }));
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      if (body.personStudy && typeof body.personStudy === "object") return await savePersonStudy(sql, body.personStudy, res);
      if (Array.isArray(body.gqDocumentaries)) return await addGqSelection(sql, body.gqDocumentaries, res);
      if ('gift_recipients' in body) await ensureGiftRecipientsColumn(sql);
      const cols = ['id'];
      const ph = ['$1'];
      // Convention Lumina : IDs 24 caractères hex (comme les imports Neon existants),
      // pas des UUID — sinon les nouvelles lignes créées ici détonnent avec le reste de la table.
      const id = randomBytes(12).toString('hex');
      const vals = [id];
      for (const k of WRITABLE) {
        if (k in body) {
          vals.push(norm(k, body[k]));
          cols.push(k);
          ph.push(`$${vals.length}${ARRAY_COLS.has(k) ? '::text[]' : ''}`);
        }
      }
      const now = new Date().toISOString();
      vals.push(now); cols.push('created_date'); ph.push(`$${vals.length}`);
      vals.push(now); cols.push('updated_date'); ph.push(`$${vals.length}`);
      const text = `insert into works (${cols.join(',')}) values (${ph.join(',')}) returning *`;
      const rows = await sql.query(text, vals);
      return res.status(201).json(rows[0]);
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(e?.status || 500).json({ error: String(e?.message || e) });
  }
}
