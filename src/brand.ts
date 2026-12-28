import { readFileSync } from 'node:fs';
// The header must be ready for the first paint, even on a cold connection.
export const logo = 'data:image/webp;base64,' + readFileSync('public/assets/brand.webp').toString('base64');
