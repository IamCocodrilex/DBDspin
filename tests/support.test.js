'use strict';
const assert=require('node:assert/strict'),S=require('../src/support.js');
assert.equal(S.donationUrl,'https://ko-fi.com/alejo39588');
for(const invalid of ['',null,'not a url','javascript:alert(1)','file:///tmp/foo','http://example.com','https://user:pass@example.com']){
 assert.equal(S.validDonationUrl(invalid),'');
}
for(const valid of ['https://example.com/support','https://example.com/support?ref=dbdspin']){
 assert.equal(S.validDonationUrl(valid),valid);
}
console.log('OK: secure HTTPS donation link validation, absent/invalid URLs stay disabled.');
