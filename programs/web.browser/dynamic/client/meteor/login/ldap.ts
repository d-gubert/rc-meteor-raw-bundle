function module(o,e,t){let l,n,i;t.link("meteor/meteor",{Meteor(o){l=o}},0),t.link("../../lib/2fa/overrideLoginMethod",{callLoginMethod(o){n=o},handleLogin(o){i=o}},1),l.loginWithLDAP=i((o,e)=>n({methodArguments:[{ldap:!0,username:o,ldapPass:e,ldapOptions:{}}]}),(o,e,t)=>n({methodArguments:[{totp:{login:{ldap:!0,username:o,ldapPass:e,ldapOptions:{}},code:t}}]}))}

