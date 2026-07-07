function module(e,i,t){let l,n;t.export({fileUploadIsValidContentType:()=>o},!0),t.link("../../../client/lib/settings",{settings(e){l=e}},0),t.link("../lib/restrictions",{fileUploadIsValidContentTypeFromSettings(e){n=e}},1);let o=function(e,i){let t=l.peek("FileUpload_MediaTypeBlackList")??"image/svg+xml",o=i??l.peek("FileUpload_MediaTypeWhiteList")??"";return n(e,o,t)}}

