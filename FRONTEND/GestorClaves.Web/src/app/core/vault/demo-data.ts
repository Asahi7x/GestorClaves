import { CredentialSecret } from './vault.models';

const DAY = 86_400_000;

type Seed = [service: string, username: string, password: string, url: string, ageDays: number];

/** Synthetic sample vault for the demo mode. Every value here is invented. */
const SEEDS: Seed[] = [
  ['Banco Pichincha', 'usuario.demo', 'v7#Qm2!xRp9@Lk4s', 'bancapichincha.com', 41],
  ['Gmail', 'usuario.demo@gmail.com', 'Tz8$wq-Hn3vB!e6Yr2', 'mail.google.com', 96],
  ['GitHub', 'dev-demo', 'Kp4=hW9!zXr2@Lq7Ns5#Vb', 'github.com', 12],
  ['Netflix', 'familia.demo', 'Ecuador2023', 'netflix.com', 734],
  ['Spotify', 'usuario.demo', 'Ecuador2023', 'spotify.com', 702],
  ['SRI en línea', '0999999999001', 'Sr!7mPq#4Xw', 'srienlinea.sri.gob.ec', 420],
  ['Produbanco', 'usuario.demo', 'pq83Lm!vT6#cZ1yR', 'produbanco.com.ec', 188],
  ['Outlook trabajo', 'u.demo@empresa.ec', 'Mz5!kR8#pW2qLx9', 'outlook.office.com', 67],
  ['Amazon', 'usuario.demo@gmail.com', 'compras123', 'amazon.com', 512],
  ['Mercado Libre', 'usuario.demo', 'Ecuador2023', 'mercadolibre.com.ec', 610],
  ['Jira', 'u.demo@empresa.ec', 'Hq9#tY4!mBw7=Rz2', 'empresa.atlassian.net', 23],
  ['IESS', '0999999999', 'Iess.2019', 'iess.gob.ec', 1290],
  ['Disney+', 'familia.demo', 'Wn6!pL3#qZx8vR', 'disneyplus.com', 145],
  ['Figma', 'u.demo@empresa.ec', 'fX2#nQ8!wK5@zT9mL', 'figma.com', 5],
];

export function demoSecrets(now: number): CredentialSecret[] {
  return SEEDS.map(([service, username, password, url, ageDays]) => ({
    service,
    username,
    password,
    url,
    notes: '',
    passwordChangedAt: now - ageDays * DAY,
  }));
}
