function module(t,r,e){e.export({isSafeAvatarUrl:()=>a});function a(t){try{let r=new URL(t).protocol.toLowerCase();if("http:"===r||"https:"===r)return!0;if("data:"===r)return t.toLowerCase().startsWith("data:image/");return!1}catch{return!1}}}

