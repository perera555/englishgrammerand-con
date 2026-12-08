export const PREF_KEYS = { lang: "em-lang", theme: "em-theme" } as const;

/**
 * Runs in <head> before paint so the saved language/theme shows with no flash.
 * `?lang=si` / `?theme=dark` in the URL override and save the choice (handy for sharing a Sinhala link).
 */
export const PREFS_SCRIPT = `try{var d=document.documentElement,s=localStorage,q=new URLSearchParams(location.search),L="${PREF_KEYS.lang}",T="${PREF_KEYS.theme}";if(q.get("lang"))s.setItem(L,q.get("lang"));if(q.get("theme"))s.setItem(T,q.get("theme"));var l=s.getItem(L),t=s.getItem(T);d.dataset.lang=l==="si"?"si":"en";d.dataset.theme=t==="dark"?"dark":"light";d.lang=d.dataset.lang}catch(e){}`;
