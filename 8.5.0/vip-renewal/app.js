'use strict';
const $=id=>document.getElementById(id);
const files={}; // Asset map is populated by the standalone build.
const pic=(key,alt='',attr='')=>'<img draggable="false" src="'+(files[key]||'assets/'+key)+'" alt="'+alt+'" '+attr+'>';
const png=(k,alt='',attr='')=>pic(k+'.png',alt,attr);
const hot=(action,label,x,y,w,h)=>'<button class="hot" aria-label="'+label+'" data-action="'+action+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"></button>';
const back=hot("back","返回",18,85,108,88);
let s=newUser(),page='rec',source='rec',prior='featured',sourceScroll=0,visible=false,reason='',timer,toastTimer,index=1,accepted=false,receipt=null;
const title=()=>s.tier==='black'?'黑金VIP':'VIP';
const reminder=()=>title()+' '+remaining(s)+'天到期，续费保持特权';
const plan=()=>plans[s.tier][index];
const date=ms=>new Date(ms).toISOString().slice(0,10).replaceAll('-','.');
const active=()=>!['order','success'].includes(page);
function scale(){
  const mobile=matchMedia('(max-width:780px)').matches;
  const h=innerHeight-(mobile?$('mobile').offsetHeight:48);
  const k=Math.min(h/1624,(innerWidth-(mobile?0:420))/750,mobile ? .60 : .53);
  $('stage').style.width=750*k+'px';$('stage').style.height=1624*k+'px';
  $('device').style.transform='scale('+k+')';
}
addEventListener('resize',scale);scale();
function feedback(){
  let heading,detail;
  if(page==='order'){
    heading=title()+' · 购买页';
    detail='原到期日 '+date(s.expiry)+'，续费后 '+date(addMonths(s.expiry,plan()[0]))+' 到期。';
  }else if(page==='success'){
    heading='续费成功';detail='新有效期至 '+date(s.expiry)+'，已开启自动续订。';
  }else if(page==='benefits'){
    heading=canRenew(s)?title()+' · 续费页':'暂无续费入口';
    detail=canRenew(s)?'点击「立即续费」进入对应的会员购买页。':blockReason(s,page);
  }else if(visible){
    heading=page==='rec'?'续费气泡展示中':'续费按钮展示中';
    detail=page==='rec'?'点击气泡进入续费页，10 秒后自动消失。':'点击浅紫色按钮进入续费页，或点 × 关闭。';
  }else{
    heading=reason||'本页不展示提醒';detail=blockReason(s,page)||'再次进入本页或点击「重新演示」即可查看提示。';
  }
  $('signal').textContent=heading;$('signal').classList.toggle('on',visible||page==='success');
  $('note').textContent=detail;
  $('replay').textContent=active()?'重新演示':'返回入口';
  $('date').textContent='模拟日期  '+date(s.now);
  $('filter').checked=s.filter;$('top').checked=s.top;$('mode').value=s.mode;
  const time=(s.expiry-s.now)/HOUR;
  $('custom')?.remove();
  if(time>0&&![...$('hours').options].some(o=>+o.value===time)){
    const o=new Option(remaining(s)+' 天 · '+date(s.expiry),time);o.id='custom';$('hours').add(o);
  }
  $('hours').value=String(Math.max(0,time));
  document.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-current',b.dataset.tier===s.tier));
  document.querySelectorAll('[data-nav]').forEach(b=>b.setAttribute('aria-current',b.dataset.nav===(active()?page:'benefits')));
  $('tomorrow').disabled=!active();
}
function notify(msg){
  clearTimeout(toastTimer);$('toast').textContent=msg;
  toastTimer=setTimeout(()=>$('toast').textContent='',1850);
}
function dismiss(msg=''){
  clearTimeout(timer);$('bar').className='';$('prompt').innerHTML='';visible=false;reason=msg;
}
function showPrompt(){
  visible=shouldShow(s,page);
  if(!visible)return;
  const copy=reminder();
  if(page==='rec'){
    $('prompt').innerHTML=`<button class="bubble" data-action="benefits">${pic('tip-purple.svg')}<span><span class="reminder-text">${copy}</span>${pic('arrow.svg')}</span></button>`;
    $('bar').getBoundingClientRect();$('bar').className='run';
    timer=setTimeout(()=>{dismiss('气泡已自动消失');feedback()},10000);
  }else{
    $('prompt').innerHTML=`
      <div class="renewal-prompt ${page}">
        <button class="renewal-button" data-action="benefits">
          <span class="reminder-text">${copy}</span>${pic('renew-arrow.svg')}
        </button>
        <button class="close" aria-label="关闭续费提示" data-action="close">${pic('renew-close.svg')}</button>
      </div>`;
  }
}
function feed(){
  const f=page==='featured';
  const top=png(f?'ftool':'toolbar','推荐 · 小队 · 精选')+hot('rec','推荐',32,120,115,100)+hot('featured','精选',256,120,155,100)+hot('filters','筛选设置',621,118,108,100);
  const tabs='<div class="tabs">'+png(f?'ftabs':'tabs','推荐 · 发现 · 消息 · 我的')+hot('likes','看喜欢我的人',56,18,160,121)+hot('benefits','我的会员权益',535,20,160,120)+'</div>';
  const content=f?'<div class="scroll" style="top:224px;padding-bottom:176px"><div class="cards">'+png('featured','精选推荐','style="clip-path:inset(0 0 186px)"')+png('more','更多精选','style="margin-top:-186px;height:896px;border-radius:44px"')+'</div>'+hot('likes','去查看喜欢我的人',40,0,670,132)+'</div>':png('card','推荐卡片 · 星系星星','class="cards"');
  return '<div class="view">'+top+content+tabs+'</div>';
}
function likes(){
  return '<div class="view likes">'+png('ltop','')+back+'<div class="scroll">'+png('likeTitle','99+ 人喜欢了你','class="likehead"')+png('likes','喜欢我的人','style="width:690px;height:1060px;object-fit:none;object-position:top"')+'<div class="morelikes">'+png('likes')+'</div></div></div>';
}
function benefits(){
  const tier=s.tier;
  const label=valid(s)?'已开通'+title()+'，有效期剩余<em>'+remaining(s)+'</em>天':title()+' 已到期';
  const button=canRenew(s)?'<button data-action="order">立即续费</button>':valid(s)?'<small>自动续订中</small>':'';
  return '<div class="view member '+tier+'"><div class="scroll"><div class="memberhead '+tier+'">'+png(tier+'Active',title())+(tier==='vip'?pic('member-edge.svg','','class="edge"'):'')+back+'<div class="memberinfo"><span>'+label+'</span>'+button+'</div></div>'+png(tier+'List',title()+'特权列表','class="blist"')+'</div><div class="home"></div></div>';
}
function purchase(){
  const cards=plans[s.tier].map(([m,total,monthly,tag],i)=>'<button class="plan" aria-pressed="'+(i===index)+'" data-plan="'+i+'"><span>'+tag+'</span><strong><em>'+m+'</em>个月</strong><b>¥'+total+'</b><small>¥'+monthly+'/月</small></button>').join('');
  return '<div class="view member order '+s.tier+'"><div class="scroll">'+png(s.tier+'Header',title()+'购买')+pic(s.tier+'-edge.svg','','class="edge"')+back+'<div class="plans">'+cards+'</div><div class="perks">'+png(s.tier+'Benefits',title()+'权益详情')+'</div></div><div class="paybar"><div class="agreement"><input type="checkbox" aria-label="同意自动续费与增值服务协议" id="agree" '+(accepted?'checked':'')+'><div><label for="agree">阅读并同意</label><button data-action="terms">《自动续费与增值服务协议》</button><label for="agree">，享¥<span id="price">'+plan()[1]+'</span>订阅价，自动续费可随时取消。</label></div></div><button data-action="pay" class="primary">开通'+title()+'</button><div class="home"></div></div></div>';
}
function bill(a,b){
  return '<div class="bill"><div><span>续费套餐</span>'+title()+' · '+plan()[0]+' 个月</div><div><span>原到期日</span>'+date(a)+'</div><div><span>新到期日</span>'+date(b)+'</div><div><span>本次金额</span>¥'+plan()[1]+'</div></div>';
}
function done(){
  return '<div class="view member success '+s.tier+'"><div class="check">✓</div><h2>续费成功</h2><p>'+title()+' 权益已延长至 '+date(s.expiry)+'</p>'+bill(receipt,s.expiry)+'<p>已模拟开启自动续订，本次未实际扣款。</p><button class="primary" data-action="benefits">查看会员权益</button><button class="secondary" data-action="finish">完成</button></div>';
}
function go(next){
  if(next==='order'){
    if(page!=='benefits'||!canRenew(s))return;
    index=1;accepted=false;
  }
  const fromEntry=['rec','featured','likes'].includes(page);
  if(next==='benefits'&&fromEntry){
    source=page;
    sourceScroll=$('screen').querySelector('.scroll')?.scrollTop||0;
  }
  const returning=!fromEntry&&next===source;
  if(next==='likes'&&['rec','featured'].includes(page))prior=page;
  dismiss();closeSheet();$('toast').textContent='';page=next;
  $('screen').innerHTML=({rec:feed,featured:feed,likes,benefits,order:purchase,success:done})[page]();
  const scroll=$('screen').querySelector('.scroll');
  if(returning&&scroll)scroll.scrollTop=sourceScroll;
  showPrompt();
  feedback();
}
function sheet(inner){
  clearTimeout(toastTimer);$('toast').textContent='';
  $('modal').innerHTML='<div class="mask" data-action="cancel"><div role="dialog" aria-modal="true" class="sheet member '+s.tier+'" data-action="stay">'+inner+'</div></div>';
  $('screen').inert=true;$('prompt').inert=true;
}
function closeSheet(){
  $('modal').innerHTML='';$('screen').inert=false;$('prompt').inert=false;
}
const confirmButton=(act,label)=>'<button class="primary" data-action="'+act+'">'+label+'</button>';
const cancel='<button class="secondary" data-action="cancel">取消</button>';
function filters(){
  if(page==='rec'&&visible)dismiss('气泡已收起');
  feedback();
  sheet('<h2>筛选设置</h2><label>高级筛选<input id="advanced" type="checkbox" '+(s.filter?'checked':'')+'></label><label>顶级特权<input id="super" type="checkbox" '+(s.top?'checked':'')+'></label>'+confirmButton('apply','保存设置')+cancel);
}
function pay(){
  if(!accepted){
    notify('请先阅读并同意服务协议');$('agree').focus();return;
  }
  sheet('<h2>确认续费</h2>'+bill(s.expiry,addMonths(s.expiry,plan()[0]))+'<p>本次仅模拟支付和开启自动续订，不会实际扣款。</p>'+confirmButton('confirm','模拟支付 ¥'+plan()[1])+cancel);
}
function confirmOrder(){
  if(page!=='order'||!accepted||!canRenew(s)||!$('modal').querySelector('[data-action=confirm]'))return;
  receipt=s.expiry;s.expiry=addMonths(receipt,plan()[0]);s.mode='auto';go('success');
}
function leave(){
  if($('modal').firstChild){closeSheet();return}
  if(page==='success')go(source);
  else if(page==='order')go('benefits');
  else if(page==='likes')go(prior);
  else if(page==='benefits')go(source);
}
function panel(show){document.body.classList.toggle('open',show)}
function replay(){
  go(active()?page:source);
  panel(false);
}
const actions={
  rec:()=>go('rec'),featured:()=>go('featured'),
  benefits:()=>go('benefits'),likes:()=>go('likes'),order:()=>go('order'),back:leave,
  close:()=>{dismiss('续费按钮已关闭');feedback()},cancel:closeSheet,filters,pay,confirm:confirmOrder,
  terms:()=>sheet('<h2>自动续费与增值服务协议</h2><p>原型演示说明</p><p>当前选择为 '+title()+' '+plan()[0]+' 个月，订阅价 ¥'+plan()[1]+'。续费时长从原到期日开始计算，自动续订可随时取消。</p><p>这里仅展示交互，不会签订协议或发起真实支付。</p>'+confirmButton('cancel','我知道了')),
  finish:()=>go(source),apply:()=>{s.filter=$('advanced').checked;s.top=$('super').checked;go(page)},
  tomorrow:()=>{s.now+=DAY;go(page)},replay,
  reset:()=>{s=newUser();source='rec';prior='featured';sourceScroll=0;go('rec');panel(false)},
  panel:()=>panel(!document.body.classList.contains('open'))
};
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-action],[data-nav],[data-tier],[data-plan]');
  if(!target)return;
  const {action,nav,tier,plan:p}=target.dataset;
  if(action){actions[action]?.();return}
  if(nav){go(nav);panel(false);return}
  if(tier){
    if(s.tier===tier)return;
    s.tier=tier;
    if(visible){
      $('prompt').querySelector('.reminder-text').textContent=reminder();
      feedback();
    }else go(active()?page:'benefits');
    return;
  }
  if(p!==undefined){
    index=Number(p);
    document.querySelectorAll('[data-plan]').forEach(el=>el.setAttribute('aria-pressed',el===target));
    $('price').textContent=plan()[1];feedback();
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='agree'){accepted=el.checked;return}
  if(el.id==='hours')s.expiry=s.now+Number(el.value)*HOUR;
  else if(el.id==='mode')s.mode=el.value;
  else if(el.id==='filter'||el.id==='top')s[el.id]=el.checked;
  else return;
  go(active()?page:'benefits');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(document.body.classList.contains('open'))panel(false);else leave()}
});
go('rec');
