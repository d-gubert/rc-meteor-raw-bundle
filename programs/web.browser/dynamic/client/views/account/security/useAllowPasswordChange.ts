function module(s,e,t){let o,r;t.export({useAllowPasswordChange:()=>l},!0),t.link("@rocket.chat/ui-contexts",{useSetting(s){o=s},useUser(s){r=s}},0);let l=()=>{let s=r(),e=o("Accounts_AllowPasswordChange"),t=o("Accounts_AllowPasswordChangeForOAuthUsers"),l=!!s?.services?.password?.exists;return e&&!t&&(e=l),{allowPasswordChange:e,hasLocalPassword:l}}}

