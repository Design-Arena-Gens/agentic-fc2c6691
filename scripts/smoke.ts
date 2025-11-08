import { buildModel } from '../lib/model.js';
import { dataset } from '../lib/data.js';

const model = buildModel();
const userId = dataset.users[0];
const targetContext = { timeOfDay: 'evening', dayType: 'weekday', location: 'home' } as const;

const recs = model.recommend(userId, targetContext, 3);
console.log(JSON.stringify({ userId, targetContext, recs }, null, 2));
