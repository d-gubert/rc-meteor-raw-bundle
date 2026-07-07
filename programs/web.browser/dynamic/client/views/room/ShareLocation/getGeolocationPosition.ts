function module(o,e,t){t.export({getGeolocationPosition:()=>i},!0);let i=()=>new Promise((o,e)=>{navigator.geolocation.getCurrentPosition(o,e,{enableHighAccuracy:!0,maximumAge:0,timeout:1e4})})}

