import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import multer from 'multer';
import { AppError } from '../app/errors/AppError.js';
import { env } from './env.js';

export const uploadsDir = env.UPLOADS_DIR
  ? resolve(env.UPLOADS_DIR)
  : resolve(import.meta.dirname, '..', '..', 'uploads');

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const INVALID_TYPE = 'Envie uma imagem PNG, JPG ou WEBP.';

// O arquivo fica em memória até toda a validação passar. Assim, um cadastro
// recusado não deixa imagens órfãs na pasta uploads.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return callback(null, true);
    return callback(new AppError(INVALID_TYPE, 400));
  },
});

// O mimetype é informado pelo cliente e pode mentir; os primeiros bytes não.
function detectExtension(buffer) {
  if (buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a')
    return '.png';
  if (buffer.subarray(0, 3).toString('hex') === 'ffd8ff') return '.jpg';
  if (
    buffer.toString('latin1', 0, 4) === 'RIFF' &&
    buffer.toString('latin1', 8, 12) === 'WEBP'
  )
    return '.webp';
  return null;
}

export function assertImage(file) {
  if (!detectExtension(file.buffer)) throw new AppError(INVALID_TYPE, 400);
}

export async function saveImage(file) {
  const filename = `${randomUUID()}${detectExtension(file.buffer)}`;
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(resolve(uploadsDir, filename), file.buffer);
  return filename;
}
