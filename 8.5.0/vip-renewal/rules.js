/* Times are represented in the demo's local calendar using UTC fields to avoid host DST changes. */
const HOUR = 3600000, DAY = HOUR * 24;
const startTime = Date.UTC(2026,11,15,9,41);
const dayOf = ms => Math.floor(ms / DAY);
const remaining = ({now,expiry}) => expiry <= now ? 0 : Math.max(1,dayOf(expiry)-dayOf(now));
const valid = s => s.expiry > s.now;
const canRenew = s => valid(s) && s.mode !== 'auto';
const names = {rec:'推荐',featured:'精选',likes:'看喜',benefits:'会员权益',order:'续费购买',success:'续费成功'};
const plans = {
  vip:[[12,518,43,'节省51%'],[6,298,50,'节省44%'],[1,88,88,'最受欢迎']],
  black:[[12,1148,95,'节省59%'],[6,698,116,'节省51%'],[1,238,238,'最受欢迎']]
};
function addMonths(ms,n){
  const date = new Date(ms), d = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth()+n);
  const last = new Date(date.getTime());
  last.setUTCMonth(last.getUTCMonth()+1,0);
  date.setUTCDate(Math.min(d,last.getUTCDate()));
  return date.getTime();
}
function blockReason(s,page){
  if(!valid(s)) return '会员已到期，不再展示提前续费提示。';
  if(s.mode==='auto')return '已开启自动续订，无需提醒。';
  if(s.expiry-s.now>=7*DAY)return '距离到期仍有 7 天或以上。';
  if(page==='rec'&&!s.filter&&!s.top)return '设置高级筛选或顶级特权后，推荐页才会提示。';
  return '';
}
function shouldShow(s,page) {
  return ['rec','featured','likes'].includes(page) && !blockReason(s,page);
}
function newUser(tier='black',mode='single',hours=167,filter=true,top=false){
  return {tier,mode,now:startTime,expiry:startTime+hours*HOUR,filter,top};
}
