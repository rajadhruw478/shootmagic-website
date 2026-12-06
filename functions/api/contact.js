const jsonResponse=(data,status=200)=>new Response(JSON.stringify(data),{
 status,
 headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}
});

export async function onRequestPost({request,env}){
 if(!env.RESEND_API_KEY||!env.RESEND_FROM_EMAIL){
  return jsonResponse({error:'Email delivery is not configured yet. Please contact Shootmagic on WhatsApp.'},503);
 }

 let data;
 try{
  const contentType=request.headers.get('content-type')||'';
  if(contentType.includes('application/json'))data=await request.json();
  else if(contentType.includes('application/x-www-form-urlencoded')||contentType.includes('multipart/form-data')){
   data=Object.fromEntries(await request.formData());
  }else return jsonResponse({error:'Unsupported form submission.'},415);
 }catch{
  return jsonResponse({error:'The form submission could not be read. Please check the fields and try again.'},400);
 }

 const name=typeof data.name==='string'?data.name.trim():'';
 const email=typeof data.email==='string'?data.email.trim():'';
 const product=typeof data.product==='string'?data.product.trim():'';
 const message=typeof data.message==='string'?data.message.trim():'';
 const website=typeof data.website==='string'?data.website.trim():'';

 if(website)return jsonResponse({error:'Please leave the verification field empty.'},400);
 if(!name||name.length>120||!email||email.length>254||!product||product.length>120||!message||message.length>5000){
  return jsonResponse({error:'Please complete all fields within the allowed length.'},400);
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
  return jsonResponse({error:'Enter a valid email address so we can reply.'},400);
 }

 let resendResponse;
 try{
  resendResponse=await fetch('https://api.resend.com/emails',{
   method:'POST',
   headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({
    from:env.RESEND_FROM_EMAIL,
    to:['info@shootmagic.in'],
    reply_to:email,
    subject:'New Shootmagic website enquiry',
    text:'Name: '+name+'\nEmail: '+email+'\nAbout: '+product+'\n\nMessage:\n'+message
   })
  });
 }catch(error){
  console.error('Resend request failed:',error);
  return jsonResponse({error:'Email service is temporarily unavailable. Please try again or contact us on WhatsApp.'},502);
 }

 if(!resendResponse.ok){
  const providerError=await resendResponse.text();
  console.error('Resend rejected contact email:',resendResponse.status,providerError);
  return jsonResponse({error:'Email could not be sent. Please try again or contact us on WhatsApp.'},502);
 }

 return jsonResponse({message:'Your message was sent.'});
}
