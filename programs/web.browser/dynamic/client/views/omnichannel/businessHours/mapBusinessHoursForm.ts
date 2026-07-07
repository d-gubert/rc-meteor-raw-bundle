function module(a,d,e){e.export({DAYS_OF_WEEK:()=>u,defaultWorkHours:()=>n},!0);let u=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],t=["Saturday","Sunday"],n=(a=!1)=>u.map(d=>({day:d,start:{time:"08:00"},finish:{time:"18:00"},open:!!a||!t.includes(d)}))}

