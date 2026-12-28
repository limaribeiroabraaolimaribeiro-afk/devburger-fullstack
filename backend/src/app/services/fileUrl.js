import { env } from '../../config/env.js';

export const fileUrl = (path) => `${env.APP_URL}/files/${path}`;
