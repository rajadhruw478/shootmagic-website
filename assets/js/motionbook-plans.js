const motionPlanTabs=[...document.querySelectorAll('[data-motion-plan-tab]')];
const motionPlanPanels=motionPlanTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));

function selectMotionPlan(index){
 motionPlanTabs.forEach((tab,tabIndex)=>{
  const selected=tabIndex===index;
  tab.setAttribute('aria-selected',String(selected));
  tab.tabIndex=selected?0:-1;
  motionPlanPanels[tabIndex].hidden=!selected;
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
