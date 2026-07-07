function module(t,e,a){let n,s;function m(t,e,a,m){return{text:t.msg,...t.md&&{md:t.md},...n(t)&&{translations:t?.translations},message_link:e,author_name:t.alias||s(t.u.name,t.u.username,a),author_icon:m,attachments:t.attachments||[],ts:t.ts}}a.export({createQuoteAttachment:()=>m}),a.link("@rocket.chat/core-typings",{isTranslatedMessage(t){n=t},getUserDisplayName(t){s=t}},0)}

