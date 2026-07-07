function module(t,e,i){i.export({formatCustomFieldsMetadata:()=>l},!0);let l=(t,e)=>t?t.filter(t=>"visible"===t.visibility&&t.scope===e).map(({_id:t,label:e,options:i,defaultValue:l,required:m})=>({name:t,label:e,type:i?"select":"text",required:m,defaultValue:l,options:i?.split(",").map(t=>[t.trim(),t.trim()])})):[]}

