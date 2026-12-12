/** @typedef {{id:string,name:string,note:string,project:string,owner:string,date:string,priority:string,status:string,recurringId?:string,recurringDate?:string,virtual?:boolean}} RecurringTask */
/** @typedef {{id:string,name:string,project:string,owner:string,priority:string,status:string}} RecurringTemplate */
/** @typedef {{tasks:RecurringTask[],recurring?:RecurringTemplate[],skipped?:{recurringId:string,date:string}[]}} RecurringState */
export function localDate(now = new Date()) {
  return `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
// shortcut: Vietnam lunar/observed schedules are verified through 2027; update when later annual schedules are announced.
// https://xaydungchinhsach.chinhphu.vn/lich-nghi-tet-nghi-le-2027-119261115134738791.htm
// https://xaydungchinhsach.chinhphu.vn/lich-nghi-le-gio-to-hung-vuong-30-4-1-5-quoc-khanh-2-9-nam-2026-119260222115822151.htm
// https://baochinhphu.vn/thu-tuong-chinh-phu-dong-y-nghi-4-ngay-tet-duong-lich-2026-102251225095413405.htm
const annualDaysOff = {
  2026: ['01-02','02-16','02-17','02-18','02-19','02-20','04-26','04-27','08-31','09-01'],
  2027: ['02-04','02-05','02-06','02-07','02-08','02-09','02-10','04-16','09-03']
};
const workdayOnly = new Set(['rec-checkin','rec-checkout','rec-report']);
const holidayCache = new Map();
/** @param {number} year */
function vietnamHolidays(year) {
  if (holidayCache.has(year)) return holidayCache.get(year);
  const fixed = ['01-01','04-30','05-01','09-02',...(year >= 2026 ? ['11-24'] : []),...(year >= 2027 ? ['07-27'] : [])];
  const extra = annualDaysOff[year] || [];
  const days = new Set([...fixed, ...extra].map(date => `${year}-${date}`));
  for (const date of fixed) {
    const day = new Date(`${year}-${date}T12:00:00`);
    if (day.getDay() !== 0 && day.getDay() !== 6) continue;
    do { day.setDate(day.getDate() + 1); } while (day.getDay() === 0 || day.getDay() === 6 || days.has(localDate(day)));
    days.add(localDate(day));
  }
  holidayCache.set(year, days);
  return days;
}
/** @param {string} date */
export function isVietnamWorkday(date) {
  const day = new Date(date + 'T12:00:00');
  return localDate(day) === date && day.getDay() !== 0 && day.getDay() !== 6 && !vietnamHolidays(day.getFullYear()).has(date);
}
/** @param {string} date */
export function workCalendarNotice(date) {
  const year = Number(date.slice(0, 4));
  return year > 2027 ? `Lịch nghỉ lễ năm ${year} chưa cập nhật đầy đủ; đang áp dụng cuối tuần và các ngày lễ dương lịch.` : '';
}
/** @param {RecurringState} state @param {string} from @param {string} to @param {string} today */
export function expandRecurring(state, from, to, today = localDate()) {
  const tasks = [...state.tasks];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || localDate(new Date(from + 'T12:00:00')) !== from || localDate(new Date(to + 'T12:00:00')) !== to || from > to) return tasks;
  const occupied = new Set([
    ...tasks.filter(t => t.recurringId).map(t => `${t.recurringId}:${t.recurringDate || t.date}`),
    ...(state.skipped || []).map(t => `${t.recurringId}:${t.date}`)
  ]);
  const day = new Date((from < today ? today : from) + 'T12:00:00');
  for (let date = localDate(day); day.getFullYear() <= 9999 && date <= to; day.setDate(day.getDate() + 1), date = localDate(day)) {
    for (const rec of state.recurring || []) {
      if (occupied.has(`${rec.id}:${date}`) || (workdayOnly.has(rec.id) && !isVietnamWorkday(date))) continue;
      tasks.push({id:`virtual:${date}:${rec.id}`,name:rec.name,note:'',project:rec.project,owner:rec.owner,date,priority:rec.priority,status:rec.status,recurringId:rec.id,recurringDate:date,virtual:true});
    }
  }
  return tasks;
}
/** @param {RecurringState} state @param {string|null|undefined} id @param {string} today */
export function findOccurrence(state, id, today = localDate()) {
  if (!id) return undefined;
  const stored = state.tasks.find(t => t.id === id);
  if (stored || !id.startsWith('virtual:')) return stored;
  const date = id.slice(8, 18);
  return expandRecurring(state, date, date, today).find(t => t.id === id);
}
/** @param {RecurringTask} task */
export function storeOccurrence(task) {
  const {virtual, ...stored} = task;
  return {...stored, id:virtual ? crypto.randomUUID() : task.id, ...(task.recurringId ? {recurringDate:task.recurringDate || task.date} : {})};
}
