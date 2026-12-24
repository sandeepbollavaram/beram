// Beram on Vercel. The pages come from public/ (made by server/pages.js), only the live line comes here. Nothing is kept
// between two lines: a sample shop travels with the phone, which holds its journal and hands it over when it calls again.
import { app } from '../server/app.js';
import { sarvam } from '../server/sarvam.js';

const { SARVAM_API_KEY: key, RUPEES_A_DAY: day = '60', RUPEES_A_GUEST: guest = '5' } = process.env; // ten minutes of talk are about five rupees
export default app({ service: key ? sarvam({ key }) : null, limits: { life: 270, idle: 120, day: Number(day), guest: Number(guest) } });
