// The inline script injected before first paint: reads the theme cookie,
// resolves 'system' against prefers-color-scheme, and sets data-theme on
// <html> so the page never flashes the wrong mode. Kept as a string because
// it must run before any bundle loads.
import { THEME_COOKIE } from './theme';

export const THEME_BOOT_SCRIPT = `!function(){try{var v=null,k=document.cookie.split(";");for(var i=0;i<k.length;i++){var p=k[i].trim();if(p.indexOf("${THEME_COOKIE}=")===0){v=p.slice(${THEME_COOKIE.length + 1});break}}var c=v==="light"||v==="dark"?v:"system";var t=c==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):c;document.documentElement.setAttribute("data-theme",t)}catch(e){}}();`;
