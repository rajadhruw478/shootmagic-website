const emailForm=document.querySelector('.email-contact-form');
const whatsappForm=document.querySelector('.whatsapp-contact-form');
const emailTrigger=document.getElementById('email-mode-trigger');
const whatsappTrigger=document.getElementById('whatsapp-mode-trigger');

function showContactForm(mode){
 const showEmail=mode==='email';
 emailForm.hidden=!showEmail;
 whatsappForm.hidden=showEmail;
 if(showEmail)emailForm.querySelector('[name="name"]').focus();
 else whatsappForm.querySelector('[name="name"]').focus();
}

emailTrigger?.addEventListener('click',()=>showContactForm('email'));
whatsappTrigger?.addEventListener('click',()=>showContactForm('whatsapp'));

emailForm?.addEventListener('submit',async event=>{
 event.preventDefault();
 if(!emailForm.reportValidity())return;

 const submit=emailForm.querySelector('.email-submit');
 const status=emailForm.querySelector('.email-contact-status');
 const originalText=submit.textContent;
 submit.disabled=true;
 submit.textContent='Sending...';
 status.className='email-contact-status';
 status.textContent='Sending your message securely...';

 try{
  const formData=new FormData(emailForm);
  const response=await fetch(emailForm.action,{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify(Object.fromEntries(formData))
  });
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||'We could not send your message. Please try again or contact us on WhatsApp.');
  status.classList.add('visible','success');
  status.textContent='Thank you. Your email has been sent to Shootmagic.';
  emailForm.reset();
 }catch(error){
  status.classList.add('visible','error');
  status.textContent=error.message||'Unable to send your message right now. Please try again or contact us on WhatsApp.';
 }finally{
  submit.disabled=false;
  submit.innerHTML=originalText+' <i class="bi bi-send"></i>';
 }
});
