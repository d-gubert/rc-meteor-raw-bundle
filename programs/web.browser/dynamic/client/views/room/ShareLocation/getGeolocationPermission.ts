function module(e,o,n){n.export({getGeolocationPermission:()=>i},!0);let i=()=>new Promise(e=>{navigator.permissions||e("granted"),navigator.permissions.query({name:"geolocation"}).then(({state:o})=>{e(o)})})}

