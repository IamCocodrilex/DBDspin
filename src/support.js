/* DBDspin — voluntary support link. No network calls or payment processing.
   The project's public Ko-fi page; change only if the maintainer updates it.
   Examples of supported services: Ko-fi, PayPal, GitHub Sponsors. */
(function(root){
'use strict';
const donationUrl='https://ko-fi.com/alejo39588';
function validDonationUrl(value){
 if(typeof value!=='string'||!value.trim())return '';
 try{
   const url=new URL(value.trim());
   if(url.protocol!=='https:'||!url.hostname||url.username||url.password)return '';
   return url.href;
 }catch{return ''}
}
const api={donationUrl:validDonationUrl(donationUrl),validDonationUrl};
root.DBDspinSupport=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
