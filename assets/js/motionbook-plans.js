const motionPlanTabs=[...document.querySelectorAll('[data-motion-plan-tab]')];
const motionPlanPanels=motionPlanTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));

function selectMotionPlan(index){
 motionPlanTabs.forEach((tab,tabIndex)=>{
  const selected=tabIndex===index;
  tab.setAttribute('aria-selected',String(selected));
  tab.tabIndex=selected?0:-1;
  motionPlanPanels[tabIndex].hidden=!selected;
  if(selected){
   motionPlanPanels[tabIndex].querySelectorAll('.row>div').forEach(col=>{
    col.style.animation='none';
    void col.offsetWidth;
    col.style.animation='';
   });
  }
 });
}

motionPlanTabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>selectMotionPlan(index));
 tab.addEventListener('keydown',event=>{
  let next=index;
  if(event.key==='ArrowRight')next=(index+1)%motionPlanTabs.length;
  else if(event.key==='ArrowLeft')next=(index-1+motionPlanTabs.length)%motionPlanTabs.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=motionPlanTabs.length-1;
  else return;
  event.preventDefault();
  selectMotionPlan(next);
  motionPlanTabs[next].focus();
 });
});

// Interactive Lab Coin Slider Calculator (Monthly & Yearly)
(() => {
 const CONFIG = {
  monthly: {
   min: 1,
   max: 100,
   days: 30,
   tiers: [
    { min: 1, max: 10, rate: 40, oldRate: 50, save: 'Save 20%', theme: 'tier-crimson' },
    { min: 11, max: 50, rate: 35, oldRate: 40, save: 'Save 13%', theme: 'tier-purple' },
    { min: 51, max: 100, rate: 25, oldRate: 30, save: 'Save 38%', theme: 'tier-emerald' }
   ]
  },
  yearly: {
   min: 201,
   max: 4500,
   days: 365,
   tiers: [
    { min: 201, max: 400, rate: 22, oldRate: 28, save: 'Save 45%', theme: 'tier-crimson' },
    { min: 401, max: 1000, rate: 18, oldRate: 24, save: 'Save 55%', theme: 'tier-purple' },
    { min: 1001, max: 4500, rate: 14, oldRate: 20, save: 'Save 65%', theme: 'tier-emerald' }
   ]
  }
 };

 const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');

 document.querySelectorAll('[data-lab-calc]').forEach(card => {
  const mode = card.dataset.labCalc;
  const cfg = CONFIG[mode];
  if (!cfg) return;

  const banner = card.querySelector('[data-lab-banner]');
  const rateEl = card.querySelector('[data-lab-rate]');
  const oldRateEl = card.querySelector('[data-lab-old-rate]');
  const saveEl = card.querySelector('[data-lab-save]');
  const coinsSummaryEl = card.querySelector('[data-lab-coins-summary]');
  const bannerTotalEl = card.querySelector('[data-lab-banner-total]');
  const rangeEl = card.querySelector('[data-lab-range]');
  const inputEl = card.querySelector('[data-lab-input]');
  const subtotalEl = card.querySelector('[data-lab-subtotal]');
  const gstEl = card.querySelector('[data-lab-gst]');
  const totalEl = card.querySelector('[data-lab-total]');
  const btnTotalEl = card.querySelector('[data-lab-btn-total]');
  const ctaEl = card.querySelector('.lab-calc-cta');
  const tierBtns = [...card.querySelectorAll('[data-tier-jump]')];

  function coinsToSlider(coins) {
   const idx = cfg.tiers.findIndex(t => coins >= t.min && coins <= t.max);
   const i = Math.max(0, idx);
   const t = cfg.tiers[i];
   const span = Math.max(1, t.max - t.min);
   const frac = (coins - t.min) / span;
   const start = i * 100 + (i === 0 ? 0 : 1);
   const end = (i + 1) * 100;
   return Math.round(start + frac * (end - start));
  }

  function sliderToCoins(pos) {
   const p = Math.max(0, Math.min(300, pos));
   const i = p <= 100 ? 0 : (p <= 200 ? 1 : 2);
   const t = cfg.tiers[i];
   const start = i * 100 + (i === 0 ? 0 : 1);
   const end = (i + 1) * 100;
   const frac = Math.max(0, Math.min(1, (p - start) / Math.max(1, end - start)));
   return Math.round(t.min + frac * (t.max - t.min));
  }

  function update(rawVal, syncInput) {
   let coins = parseInt(rawVal, 10);
   if (Number.isNaN(coins)) coins = cfg.min;
   coins = Math.max(cfg.min, Math.min(cfg.max, coins));

   const tierIndex = cfg.tiers.findIndex(t => coins >= t.min && coins <= t.max);
   const tier = cfg.tiers[Math.max(0, tierIndex)];
   const subtotal = coins * tier.rate;
   const gst = Math.round(subtotal * 0.18);
   const total = Math.round(subtotal * 1.18);

   if (rangeEl) rangeEl.value = String(coinsToSlider(coins));
   if (syncInput && inputEl) inputEl.value = String(coins);

   if (banner) {
    banner.classList.remove('tier-crimson', 'tier-purple', 'tier-emerald');
    banner.classList.add(tier.theme);
   }
   if (rateEl) rateEl.textContent = fmt(tier.rate);
   if (oldRateEl) oldRateEl.textContent = fmt(tier.oldRate);
   if (saveEl) saveEl.textContent = tier.save;
   if (coinsSummaryEl) coinsSummaryEl.textContent = coins.toLocaleString('en-IN') + ' coins · ' + cfg.days + ' days';
   if (bannerTotalEl) bannerTotalEl.textContent = fmt(total);
   if (subtotalEl) subtotalEl.textContent = fmt(subtotal);
   if (gstEl) gstEl.textContent = fmt(gst);
   if (totalEl) totalEl.textContent = fmt(total);
   if (btnTotalEl) btnTotalEl.textContent = fmt(total);
   if (ctaEl) {
    const planId = mode === 'yearly' ? 'lab-yearly-pack' : 'lab-monthly-pack';
    ctaEl.href = `https://app.shootmagic.in/?mode=signup&role=lab_owner&plan=${planId}&coins=${coins}&price=${total}&days=${cfg.days}`;
   }

   tierBtns.forEach((btn, idx) => {
    btn.classList.toggle('is-active', idx === tierIndex);
   });
  }

  rangeEl?.addEventListener('input', () => update(sliderToCoins(parseInt(rangeEl.value, 10)), true));
  inputEl?.addEventListener('input', () => {
   const val = parseInt(inputEl.value, 10);
   if (!Number.isNaN(val) && val >= cfg.min && val <= cfg.max) {
    update(val, false);
   }
  });
  inputEl?.addEventListener('change', () => update(inputEl.value, true));
  inputEl?.addEventListener('blur', () => update(inputEl.value, true));

  tierBtns.forEach(btn => {
   btn.addEventListener('click', () => update(btn.dataset.tierJump, true));
  });

  update(inputEl?.value || cfg.min, true);
 });
})();
