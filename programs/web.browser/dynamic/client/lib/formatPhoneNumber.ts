function module(e,t,n){let r,o;n.export({formatPhoneNumber:()=>l}),n.link("google-libphonenumber",{PhoneNumberUtil(e){r=e},PhoneNumberFormat(e){o=e}},0);let u=r.getInstance();function l(e,t="US"){try{let n=u.parseAndKeepRawInput(e,t);if(u.isValidNumber(n))return u.format(n,o.INTERNATIONAL);return e}catch{return e}}}

