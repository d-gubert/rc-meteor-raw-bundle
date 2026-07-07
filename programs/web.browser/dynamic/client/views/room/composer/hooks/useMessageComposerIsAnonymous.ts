function module(o,e,s){let n,t;s.export({useMessageComposerIsAnonymous:()=>u},!0),s.link("@rocket.chat/ui-contexts",{useSetting(o){n=o},useUserId(o){t=o}},0);let u=()=>{let o=n("Accounts_AllowAnonymousRead"),e=n("Accounts_AllowAnonymousWrite"),s=t();if(!s&&!o&&!e)throw Error("Anonymous access is disabled");return!s}}

