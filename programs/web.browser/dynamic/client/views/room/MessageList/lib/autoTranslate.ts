function module(a,s,t){let n,e;t.export({hasTranslationLanguageInMessage:()=>l,hasTranslationLanguageInAttachments:()=>o},!0),t.link("@rocket.chat/core-typings",{isTranslatedMessageAttachment(a){n=a},isTranslatedMessage(a){e=a}},0);let l=(a,s)=>e(a)&&!!a.translations?.[s],o=(a=[],s)=>n(a)&&a?.some(a=>a?.translations?.[s])}

