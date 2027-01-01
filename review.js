// The review card: a small card at the bottom of the page that asks for a star rating and then offers Google Play.
// The same file runs on www.astroshrine.in (loaded by track.js) and in the web app (public/review.js).
//
// It asks at a calm moment, never on arrival, and never over the page:
//   buy   a payment went through in the web app (it sends "as-purchase"): a few seconds later
//   app   an hour or more after the visitor went to Google Play (or installed the web app)
//   read  half of a post was read in 25 active seconds
//   login signed in to the web app and on the second page or later
//   site  any other page: a third of it seen in 30 active seconds (20 from the second page on)
// One card a visit, and none on a page that opened a popup of its own (a payment is the exception to both).
// No rating yet: asked again after 2 days, and once more the same day on the fifth visit. A star waits 3 days.
// Google Play waits 5 days, and from then on the card asks for stars only: Google takes one review from a person.
// Every rating is offered the same two links (Google does not allow asking only happy people for a review).
// The stars are counted as clicks by track.js ("5/5 ★"). To see the card: add ?review=read (or app, login, site, buy).
(() => {
    if (window.asReview) return;
    window.asReview = 1;
    const APP = location.hostname === "app.astroshrine.in" || !!document.querySelector("script[src*='/_next/']");
    const force = (new URLSearchParams(location.search).get("review") || "").match(/^(read|app|login|site|buy)$/)?.[0];
    const ua = navigator.userAgent || "";
    if (!force && (navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview/i.test(ua))) return;

    const PLAY = "https://play.google.com/store/apps/details?id=com.astroshrine&referrer=utm_source%3Dreviewcard%26utm_medium%3D" + (APP ? "webapp" : "website");
    // pages where people are busy or reading rules
    const BUSY = /\/(login|wallet|call|chat|live|bookings|astrologer|store|ai-astrologers|go)(\/|$)|policy|terms|support|delete-account|onboarding|payout|refund/;

    // 0 read, 1 site, 2 app, 3 hint, 4 thanks, 5 Google Play line, 6 Google Play button, 7 improve, 8 not now, 9 close
    const T = {
        en: ["Did this article help you?", "How do you like AstroShrine?", "How is the AstroShrine app?", "Tap a star. It takes two seconds.", "Thank you!", "Do you use our app? A short review on Google Play helps other people find it.", "Review on Google Play", "Tell us what to improve", "Not now", "Close"],
        hi: ["क्या यह लेख आपके काम आया?", "AstroShrine आपको कैसा लगा?", "AstroShrine ऐप कैसा लग रहा है?", "एक तारा दबाइए, बस दो सेकंड।", "धन्यवाद!", "क्या आप हमारा ऐप चलाते हैं? Google Play पर आपकी छोटी सी राय दूसरों की मदद करती है।", "Google Play पर राय दें", "क्या सुधारें, बताइए", "अभी नहीं", "बंद करें"],
        mr: ["हा लेख तुमच्या उपयोगी पडला का?", "तुम्हाला AstroShrine कसे वाटले?", "AstroShrine ॲप कसे वाटत आहे?", "एक तारा दाबा, फक्त दोन सेकंद.", "धन्यवाद!", "तुम्ही आमचे ॲप वापरता का? Google Play वरील तुमचे छोटे मत इतरांना मदत करते.", "Google Play वर मत द्या", "काय सुधारावे ते सांगा", "आत्ता नको", "बंद करा"],
        gu: ["શું આ લેખ તમને ઉપયોગી થયો?", "તમને AstroShrine કેવું લાગ્યું?", "AstroShrine ઍપ કેવી લાગે છે?", "એક તારો દબાવો, ફક્ત બે સેકન્ડ.", "આભાર!", "શું તમે અમારી ઍપ વાપરો છો? Google Play પર તમારો ટૂંકો અભિપ્રાય બીજાને મદદ કરે છે.", "Google Play પર અભિપ્રાય આપો", "શું સુધારવું તે જણાવો", "હમણાં નહીં", "બંધ કરો"],
        bn: ["লেখাটি কি আপনার কাজে লাগল?", "AstroShrine আপনার কেমন লাগল?", "AstroShrine অ্যাপ কেমন লাগছে?", "একটি তারায় চাপ দিন, মাত্র দুই সেকেন্ড।", "ধন্যবাদ!", "আপনি কি আমাদের অ্যাপ ব্যবহার করেন? Google Play-তে আপনার ছোট মতামত অন্যদের সাহায্য করে।", "Google Play-তে মতামত দিন", "কী ভালো করা যায়, জানান", "এখন নয়", "বন্ধ করুন"],
        pa: ["ਕੀ ਇਹ ਲੇਖ ਤੁਹਾਡੇ ਕੰਮ ਆਇਆ?", "ਤੁਹਾਨੂੰ AstroShrine ਕਿਵੇਂ ਲੱਗਿਆ?", "AstroShrine ਐਪ ਕਿਵੇਂ ਲੱਗ ਰਹੀ ਹੈ?", "ਇੱਕ ਤਾਰਾ ਦਬਾਓ, ਸਿਰਫ਼ ਦੋ ਸਕਿੰਟ।", "ਧੰਨਵਾਦ!", "ਕੀ ਤੁਸੀਂ ਸਾਡੀ ਐਪ ਵਰਤਦੇ ਹੋ? Google Play 'ਤੇ ਤੁਹਾਡੀ ਛੋਟੀ ਰਾਏ ਦੂਜਿਆਂ ਦੀ ਮਦਦ ਕਰਦੀ ਹੈ।", "Google Play 'ਤੇ ਰਾਏ ਦਿਓ", "ਕੀ ਸੁਧਾਰੀਏ, ਦੱਸੋ", "ਹੁਣੇ ਨਹੀਂ", "ਬੰਦ ਕਰੋ"],
        or: ["ଏହି ଲେଖା ଆପଣଙ୍କ କାମରେ ଆସିଲା କି?", "AstroShrine ଆପଣଙ୍କୁ କେମିତି ଲାଗିଲା?", "AstroShrine ଆପ୍ କେମିତି ଲାଗୁଛି?", "ଗୋଟିଏ ତାରା ଦବାନ୍ତୁ, ମାତ୍ର ଦୁଇ ସେକେଣ୍ଡ।", "ଧନ୍ୟବାଦ!", "ଆପଣ ଆମ ଆପ୍ ବ୍ୟବହାର କରନ୍ତି କି? Google Play ରେ ଆପଣଙ୍କ ଛୋଟ ମତାମତ ଅନ୍ୟମାନଙ୍କୁ ସାହାଯ୍ୟ କରେ।", "Google Play ରେ ମତାମତ ଦିଅନ୍ତୁ", "କ'ଣ ସୁଧାରିବା, କୁହନ୍ତୁ", "ଏବେ ନୁହେଁ", "ବନ୍ଦ କରନ୍ତୁ"],
        as: ["এই লেখাটো আপোনাৰ কামত আহিলনে?", "AstroShrine আপোনাৰ কেনে লাগিল?", "AstroShrine এপটো কেনে লাগিছে?", "এটা তৰাত টিপক, মাত্ৰ দুই ছেকেণ্ড।", "ধন্যবাদ!", "আপুনি আমাৰ এপ ব্যৱহাৰ কৰেনে? Google Play-ত আপোনাৰ চুটি মতামতে আনক সহায় কৰে।", "Google Play-ত মতামত দিয়ক", "কি উন্নত কৰিব লাগে, জনাওক", "এতিয়া নহয়", "বন্ধ কৰক"],
        ta: ["இந்தக் கட்டுரை உங்களுக்கு உதவியதா?", "AstroShrine உங்களுக்கு எப்படி இருந்தது?", "AstroShrine ஆப் எப்படி இருக்கிறது?", "ஒரு நட்சத்திரத்தைத் தட்டுங்கள், இரண்டே நொடிகள்.", "நன்றி!", "எங்கள் ஆப்பைப் பயன்படுத்துகிறீர்களா? Google Play-இல் உங்கள் சிறு கருத்து மற்றவர்களுக்கு உதவும்.", "Google Play-இல் கருத்து எழுதுங்கள்", "எதை மேம்படுத்தலாம், சொல்லுங்கள்", "இப்போது வேண்டாம்", "மூடு"],
        te: ["ఈ వ్యాసం మీకు ఉపయోగపడిందా?", "AstroShrine మీకు ఎలా అనిపించింది?", "AstroShrine యాప్ ఎలా ఉంది?", "ఒక నక్షత్రాన్ని నొక్కండి, రెండు సెకన్లే.", "ధన్యవాదాలు!", "మీరు మా యాప్ వాడుతున్నారా? Google Play లో మీ చిన్న అభిప్రాయం ఇతరులకు సహాయపడుతుంది.", "Google Play లో అభిప్రాయం రాయండి", "ఏమి మెరుగుపరచాలో చెప్పండి", "ఇప్పుడు వద్దు", "మూసివేయండి"],
        kn: ["ಈ ಲೇಖನ ನಿಮಗೆ ಉಪಯೋಗವಾಯಿತೇ?", "AstroShrine ನಿಮಗೆ ಹೇಗನಿಸಿತು?", "AstroShrine ಆ್ಯಪ್ ಹೇಗಿದೆ?", "ಒಂದು ನಕ್ಷತ್ರ ಒತ್ತಿ, ಎರಡೇ ಸೆಕೆಂಡು.", "ಧನ್ಯವಾದಗಳು!", "ನೀವು ನಮ್ಮ ಆ್ಯಪ್ ಬಳಸುತ್ತೀರಾ? Google Play ನಲ್ಲಿ ನಿಮ್ಮ ಚಿಕ್ಕ ಅಭಿಪ್ರಾಯ ಇತರರಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.", "Google Play ನಲ್ಲಿ ಅಭಿಪ್ರಾಯ ಬರೆಯಿರಿ", "ಏನು ಸುಧಾರಿಸಬೇಕು, ತಿಳಿಸಿ", "ಈಗ ಬೇಡ", "ಮುಚ್ಚಿ"],
        ml: ["ഈ ലേഖനം നിങ്ങൾക്ക് ഉപകാരപ്പെട്ടോ?", "AstroShrine നിങ്ങൾക്ക് എങ്ങനെ തോന്നി?", "AstroShrine ആപ്പ് എങ്ങനെയുണ്ട്?", "ഒരു നക്ഷത്രത്തിൽ തൊടൂ, രണ്ടു സെക്കൻഡ് മതി.", "നന്ദി!", "നിങ്ങൾ ഞങ്ങളുടെ ആപ്പ് ഉപയോഗിക്കുന്നുണ്ടോ? Google Play-ലെ നിങ്ങളുടെ ചെറിയ അഭിപ്രായം മറ്റുള്ളവർക്ക് സഹായമാകും.", "Google Play-ൽ അഭിപ്രായം എഴുതൂ", "എന്ത് മെച്ചപ്പെടുത്തണം, പറയൂ", "ഇപ്പോൾ വേണ്ട", "അടയ്ക്കുക"]
    };
    const lang = () => {
        let l = "";
        try { if (!APP) l = localStorage.getItem("as-lang") || ""; } catch (e) {}
        l = (l || document.documentElement.lang || "en").slice(0, 2);
        return T[l] ? l : "en";
    };

    // ---------- what is remembered: one small cookie for the website and the web app together ----------
    // n: cards shown, next: not before this time, dl: when the visitor went to Google Play, done: went to review,
    // buy: when a payment went through, day and v: today and its visits, again: the day of the fifth-visit card,
    // star: rated today
    const DAY = 864e5, today = () => new Date().toDateString();
    const read = () => { try { return JSON.parse(decodeURIComponent((document.cookie.match(/(?:^|; )as_review=([^;]*)/) || [])[1] || "{}")); } catch (e) { return {}; } };
    const save = o => {
        const site = /(^|\.)astroshrine\.in$/.test(location.hostname) ? "; domain=.astroshrine.in; secure" : "";
        document.cookie = `as_review=${encodeURIComponent(JSON.stringify({ ...read(), ...o }))}; path=/; max-age=31536000; samesite=lax${site}`;
    };
    // this visit (it ends when the tab is closed or after 30 quiet minutes): pages opened, and whether the card was shown
    const visit = o => {
        try {
            const v = JSON.parse(sessionStorage.getItem("as-review-visit") || "{}");
            if (o) sessionStorage.setItem("as-review-visit", JSON.stringify({ ...v, ...o }));
            return o ? { ...v, ...o } : v;
        } catch (e) { return { shown: 1 }; } // storage is blocked: the card could repeat, so it stays away
    };
    const signedIn = () => { try { return APP && Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch (e) { return false; } };

    addEventListener("click", e => {
        const a = e.target.closest && e.target.closest("a[href]");
        if (a && !a.closest(".asr") && /play\.google\.com\/store\/apps\/details\?id=com\.astroshrine(&|$)/.test(a.href) && !read().dl) save({ dl: Date.now() });
    }, true);
    addEventListener("as-purchase", () => save({ buy: Date.now() }));
    addEventListener("appinstalled", () => { if (!read().dl) save({ dl: Date.now() }); });

    // ---------- when to ask ----------
    let path = "", active = 0, seen = 0, touched = Date.now(), scrolled = 0, card = null, other = false;
    const newPage = () => {
        if (location.pathname === path) return;
        path = location.pathname;
        active = seen = 0;
        other = false;
        let v = visit();
        if (!v.at || Date.now() - v.at > 18e5) {
            const s = read();
            save(s.day === today() ? { v: (s.v || 0) + 1 } : { day: today(), v: 1 });
            v = visit({ pages: 0, inside: 0, shown: 0 });
        }
        visit({ at: Date.now(), pages: (v.pages || 0) + 1, inside: signedIn() ? (v.inside || 0) + 1 : 0 });
        if (card && !force) card.close();
    };
    const article = () => {
        const a = document.querySelector("main.b-post article, main article");
        return a && a.offsetHeight > innerHeight * 2 ? a : null;
    };
    const measure = () => {
        const a = article(), r = a && a.getBoundingClientRect();
        const now = a ? (innerHeight - r.top) / r.height : (scrollY + innerHeight) / document.documentElement.scrollHeight;
        seen = Math.max(seen, Math.min(now, 1));
    };
    const moment = () => {
        const s = read(), v = visit();
        // a payment comes first; it waits while the visitor is in a chat or call, for up to 3 days
        if (s.buy && Date.now() - s.buy > 6e3 && Date.now() - s.buy < 3 * DAY && !/\/(login|call|chat|live)(\/|$)/.test(path)) return "buy";
        const fifth = s.day === today() && s.v >= 5 && s.again !== today() && !s.star && !s.done;
        if (other || v.shown || (Date.now() < (s.next || 0) && !fifth) || BUSY.test(path)) return "";
        if (s.dl && !s.done && Date.now() - s.dl > 36e5 && active >= 10) return "app";
        if (article()) return (seen >= .5 && active >= 25) || (seen >= .9 && active >= 15) ? "read" : "";
        if (v.inside >= 2 && active >= 10) return "login";
        return seen >= .33 && active >= (v.pages >= 2 ? 20 : 30) ? "site" : "";
    };
    // something else needs the visitor: typing, an open menu, selected text, or another card at the bottom
    const visible = sel => [...document.querySelectorAll(sel)].some(el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : el.offsetHeight);
    const POPUP = "dialog[open],[role=dialog]:not(.asr),[role=alertdialog],[aria-modal=true],.razorpay-container";
    const occupied = () => {
        if (visible(POPUP)) return true;
        const f = document.activeElement;
        if (f && f.matches("input,textarea,select,[contenteditable]")) return true;
        if (visible("header button[aria-expanded=true],nav button[aria-expanded=true]")) return true;
        if (String(getSelection()).length) return true;
        if ([...document.querySelectorAll("video,audio")].some(m => !m.paused && !m.muted)) return true;
        for (let el = document.elementFromPoint(innerWidth / 2, innerHeight - 40); el && el !== document.body; el = el.parentElement)
            if (getComputedStyle(el).position === "fixed" && !el.matches(".bp-pill") && el.offsetHeight < innerHeight * .8) return true;
        return false;
    };
    const tick = () => {
        newPage();
        if (document.hidden) return;
        // a page that opens a popup of its own (the homepage has one) is not asked for a review as well
        if (!other && visible(POPUP)) {
            other = true;
            if (card && !force) card.close();
        }
        if (card) return;
        if (Date.now() - touched < 3e4) active++;
        // the visitor has stopped scrolling for a moment
        if (Date.now() - scrolled < 1500) return;
        measure();
        const why = moment();
        if (why && !occupied()) open(why);
    };
    ["pointerdown", "pointermove", "keydown", "scroll", "touchmove"].forEach(n => addEventListener(n, () => { touched = Date.now(); if (n === "scroll") { scrolled = touched; if (!card) measure(); } }, { passive: true }));

    // ---------- the card ----------
    const STAR = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z";
    const CSS = `
.asr{--g:#FF6200;--e:cubic-bezier(.22,1,.36,1);position:fixed;z-index:70;right:24px;bottom:24px;width:min(380px,calc(100vw - 24px));color:#fff;font-size:16px;line-height:1.5;text-align:center;
 animation:asrIn .9s var(--e) both;touch-action:pan-x;will-change:transform}
.asr *{box-sizing:border-box;margin:0}
.asr.out{animation:asrOut .35s ease-in both;pointer-events:none}
.asr-c{position:relative;overflow:hidden;border-radius:24px;background:#FF6200;border:1px solid rgba(255,255,255,.4);box-shadow:0 24px 60px -16px rgba(6,16,36,.65),0 4px 14px rgba(6,16,36,.25)}
.asr-in{position:relative;padding:54px 22px 16px}
.asr-sky{position:absolute;inset:0;pointer-events:none}
.asr-sky i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:.2;animation:asrTw 3.2s ease-in-out infinite}
.asr-sky i:nth-child(3n){background:var(--g);width:4px;height:4px}
.asr-orb{position:absolute;left:50%;top:-38px;width:76px;height:76px;margin-left:-38px;z-index:1;animation:asrPop .8s cubic-bezier(.34,1.5,.5,1) .3s both}
.asr-orb svg{position:absolute;inset:-14px;width:104px;height:104px;animation:asrSpin 26s linear infinite}
.asr-orb img{position:relative;width:76px;height:76px;border-radius:50%;display:block;border:3px solid #FF6200;box-shadow:0 0 0 2px var(--g),0 0 34px rgba(255,255,255,.5)}
.asr-h{font-size:20px;line-height:1.35;font-weight:700;color:#fff;text-wrap:balance}
.asr-p{margin-top:6px;font-size:15px;color:rgba(255,255,255,.8);text-wrap:pretty}
.asr-n{font-size:14px;color:#FF6200}
.asr-s{display:flex;justify-content:center;gap:2px;margin:12px 0 6px}
.asr-s button{width:54px;height:54px;padding:0;border:0;background:none;cursor:pointer;border-radius:14px;-webkit-tap-highlight-color:transparent;animation:asrStar .7s cubic-bezier(.34,1.56,.5,1) both;animation-delay:calc(.45s + var(--i)*80ms)}
.asr-s svg{width:40px;height:40px;display:block;margin:auto;overflow:visible;transition:transform .35s cubic-bezier(.34,1.56,.5,1)}
.asr-s path{fill:rgba(255,255,255,.1);stroke:var(--g);stroke-width:1.4;stroke-linejoin:round;transition:fill .25s,filter .25s;transition-delay:calc(var(--i)*25ms)}
.asr-s .on path{fill:var(--g);filter:drop-shadow(0 0 7px rgba(255,255,255,.65))}
.asr-s .on svg{transform:scale(1.12) rotate(-6deg)}
.asr-s button:active svg{transform:scale(.86)}
.asr-s .hit svg{animation:asrHit .6s cubic-bezier(.34,1.56,.5,1)}
.asr-b{display:inline-flex;align-items:center;justify-content:center;gap:10px;position:relative;overflow:hidden;width:100%;min-height:50px;margin-top:16px;padding:10px 18px;border-radius:999px;background:var(--g);color:#000000;font-weight:700;font-size:16px;line-height:1.25;text-decoration:none;transition:transform .3s var(--e)}
.asr-b:hover{transform:translateY(-2px)}.asr-b:active{transform:scale(.98)}
.asr-b::after{content:"";position:absolute;top:0;bottom:0;left:0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);transform:translateX(-120%);animation:asrShine 3.4s ease-in-out 1s infinite}
.asr-b svg{flex:none}
.asr-l{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:6px 14px;border:0;background:none;color:rgba(255,255,255,.8);font:inherit;font-size:15px;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35);text-underline-offset:4px}
.asr-l:hover{color:#fff}
.asr-x{position:absolute;right:8px;top:8px;z-index:2;width:44px;height:44px;border:0;border-radius:50%;background:none;color:rgba(255,255,255,.75);cursor:pointer;display:grid;place-items:center}
.asr-x:hover{background:rgba(255,255,255,.1);color:#fff}
.asr :focus-visible{outline:3px solid #fff;outline-offset:2px}
.asr-row{display:flex;flex-wrap:wrap;justify-content:center}
.asr-step>*{animation:asrUp .55s var(--e) both;animation-delay:calc(var(--d,0)*80ms)}
.asr-bit{position:absolute;left:0;top:0;pointer-events:none;z-index:3;width:10px;height:10px}
@keyframes asrIn{from{transform:translateY(calc(100% + 80px)) scale(.94)}60%{transform:translateY(-8px)}to{transform:none}}
@keyframes asrOut{to{transform:translateY(calc(100% + 80px));opacity:.4}}
@keyframes asrPop{from{transform:scale(0) rotate(-90deg)}to{transform:none}}
@keyframes asrSpin{to{transform:rotate(1turn)}}
@keyframes asrStar{from{opacity:0;transform:translateY(22px) scale(.2) rotate(-60deg)}to{opacity:1;transform:none}}
@keyframes asrHit{40%{transform:scale(1.55) rotate(12deg)}}
@keyframes asrUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes asrTw{50%{opacity:.9;transform:scale(1.4)}}
@keyframes asrShine{45%,100%{transform:translateX(320%)}}
@media (max-width:600px){.asr{right:12px;bottom:calc(12px + env(safe-area-inset-bottom))}.asr-in{padding:50px 16px 10px}}
@media (max-width:340px){.asr-s button{width:46px}}
@media (prefers-reduced-motion:reduce){.asr,.asr *,.asr *::after{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}.asr-b::after{display:none}}
@media print{.asr{display:none}}`;

    const rays = `<svg viewBox="0 0 104 104" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<path d="M52 ${i % 2 ? 5 : 1}l2.6 ${i % 2 ? 6 : 9}h-5.2z" fill="#FF6200" opacity="${i % 2 ? .55 : .95}" transform="rotate(${i * 22.5} 52 52)"/>`).join("")}</svg>`;
    const sky = `<div class="asr-sky" aria-hidden="true">${[[8, 22], [16, 64], [27, 14], [38, 82], [61, 12], [72, 78], [83, 38], [92, 66], [89, 14], [5, 88]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${i * -.47}s"></i>`).join("")}</div>`;

    function open(why) {
        const l = lang(), t = T[l], still = matchMedia("(prefers-reduced-motion:reduce)").matches;
        if (!document.getElementById("asr-css")) {
            const st = document.createElement("style");
            st.id = "asr-css";
            st.textContent = CSS;
            document.head.append(st);
        }
        const el = document.createElement("section");
        el.className = "asr notranslate";
        el.setAttribute("translate", "no");
        el.setAttribute("role", "dialog");
        el.setAttribute("aria-labelledby", "asr-h");
        el.lang = l;
        const title = t[why === "read" ? 0 : why === "app" ? 2 : 1];
        el.innerHTML = `<div class="asr-orb" aria-hidden="true">${rays}<img src="https://www.astroshrine.in/assets/logo-sun.jpg" alt="" width="76" height="76"></div>
<div class="asr-c">${sky}<button type="button" class="asr-x" aria-label="${t[9]}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<div class="asr-in" aria-live="polite"><div class="asr-step"><p class="asr-h" id="asr-h">${title}</p><p class="asr-p" style="--d:1">${t[3]}</p>${likes ? `<p class="asr-p asr-n" style="--d:2">♥ ${likedText(l)}</p>` : ""}</div>
<div class="asr-s" role="group" aria-label="${title}">${[1, 2, 3, 4, 5].map(n => `<button type="button" style="--i:${n - 1}" data-n="${n}" aria-label="${n}/5 ★"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg></button>`).join("")}</div>
<div class="asr-foot"><button type="button" class="asr-l" data-no>${t[8]}</button></div></div></div>`;
        document.body.append(el);

        const box = el.querySelector(".asr-c"), stars = [...el.querySelectorAll(".asr-s button")];
        let rated = 0, gone = false;
        const past = read();
        if (!force) {
            visit({ shown: 1 });
            save({ n: (past.n || 0) + 1, buy: 0, star: 0, next: Math.max(past.next || 0, Date.now() + 2 * DAY), again: past.v >= 5 ? today() : past.again });
        }
        const paint = k => stars.forEach((b, i) => b.classList.toggle("on", i < k));
        const close = () => {
            if (gone) return;
            gone = true;
            removeEventListener("keydown", key);
            el.classList.add("out");
            setTimeout(() => { el.remove(); card = null; }, still ? 0 : 340);
        };
        const key = e => { if (e.key === "Escape") close(); };
        addEventListener("keydown", key);
        card = { close };

        // little gold stars fly out of the star that was tapped
        const burst = from => {
            if (still || !el.animate) return;
            const a = from.getBoundingClientRect(), b = el.getBoundingClientRect();
            const x = a.left - b.left + a.width / 2, y = a.top - b.top + a.height / 2;
            for (let i = 0; i < 22; i++) {
                const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                s.setAttribute("viewBox", "0 0 24 24");
                s.setAttribute("class", "asr-bit");
                s.innerHTML = `<path d="${STAR}" fill="${["#FF6200", "#FF9A3C", "#FFC72C"][i % 3]}"/>`;
                el.append(s);
                const turn = i / 22 * 2 * Math.PI, far = 60 + Math.random() * 90, dx = Math.cos(turn) * far, dy = Math.sin(turn) * far - 40;
                s.animate([
                    { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 1 },
                    { transform: `translate(${x + dx}px,${y + dy}px) scale(${.7 + Math.random()}) rotate(${turn * 90}deg)`, opacity: 1, offset: .55 },
                    { transform: `translate(${x + dx * 1.15}px,${y + dy + 70}px) scale(.3) rotate(${turn * 160}deg)`, opacity: 0 }
                ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.15,.8,.4,1)", fill: "both" }).onfinish = () => s.remove();
            }
        };
        const thanks = () => {
            const was = box.offsetHeight;
            el.querySelector(".asr-step").innerHTML = `<p class="asr-h" id="asr-h">${t[4]}</p>${past.done ? "" : `<p class="asr-p" style="--d:1">${t[5]}</p>`}`;
            el.querySelector(".asr-foot").innerHTML = `<div class="asr-step">${past.done ? "" : `<a class="asr-b" style="--d:2" href="${PLAY}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 3.4v17.2c0 .7.8 1.1 1.4.7l13.2-8.5c.6-.4.6-1.2 0-1.6L6.4 2.7C5.8 2.3 5 2.7 5 3.4z" fill="currentColor"/></svg><span>${t[6]}</span></a>`}<div class="asr-row" style="--d:3"><a class="asr-l" href="https://www.astroshrine.in/support" target="_blank" rel="noopener">${t[7]}</a><button type="button" class="asr-l" data-no>${t[past.done ? 9 : 8]}</button></div></div>`;
            const now = box.offsetHeight;
            if (!still && box.animate) box.animate([{ height: `${was}px` }, { height: `${now}px` }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
        };
        stars.forEach((b, i) => {
            b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !rated) paint(i + 1); });
            b.addEventListener("focus", () => { if (!rated && b.matches(":focus-visible")) paint(i + 1); });
            b.addEventListener("click", () => {
                const first = !rated;
                rated = i + 1;
                paint(rated);
                b.classList.remove("hit");
                void b.offsetWidth;
                b.classList.add("hit");
                burst(b);
                if (!first) return;
                if (!force) save({ star: 1, next: Date.now() + (past.done ? 5 : 3) * DAY });
                setTimeout(() => { if (!gone) thanks(); }, still ? 0 : 520);
            });
        });
        el.querySelector(".asr-s").addEventListener("pointerleave", () => { if (!rated) paint(0); });
        el.addEventListener("click", e => {
            if (e.target.closest(".asr-x,[data-no]")) close();
            else if (e.target.closest(".asr-b")) { if (!force) save({ done: 1, next: Date.now() + 5 * DAY }); setTimeout(close, 400); }
            else if (e.target.closest("a.asr-l")) setTimeout(close, 400);
        });
        // on a phone the card can be swiped down
        let y0 = null;
        el.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
        el.addEventListener("touchmove", e => { if (y0 !== null) { el.style.animation = "none"; el.style.transform = `translateY(${Math.max(0, e.touches[0].clientY - y0)}px)`; } }, { passive: true });
        el.addEventListener("touchend", e => {
            if (y0 === null) return;
            const d = e.changedTouches[0].clientY - y0;
            y0 = null;
            if (d > 70) { gone = true; removeEventListener("keydown", key); el.style.transition = "transform .3s ease-in"; el.style.transform = "translateY(calc(100% + 80px))"; setTimeout(() => { el.remove(); card = null; }, 300); }
            else { el.style.transition = "transform .3s"; el.style.transform = "none"; }
        });
    }

    // ---------- how many people liked it ----------
    // The number of people whose latest rating is 4 or 5 stars (rating_likes in Supabase). It is shown as that number,
    // never as an average, because lower ratings are not in it. Under LIKES_MIN people nothing is shown.
    const LIKES_MIN = 10, LIKES_API = "https://enyjwovvnsctgsxfigyo.supabase.co/rest/v1/rpc/rating_likes", LIKES_KEY = "sb_publishable_MlzpVxucvIBMmjY3eW9ssw_1KO9F_CZ";
    const LIKED = {
        en: "{n} people gave AstroShrine 4 or 5 stars", hi: "{n} लोगों ने AstroShrine को 4 या 5 स्टार दिए", mr: "{n} लोकांनी AstroShrine ला 4 किंवा 5 स्टार दिले",
        gu: "{n} લોકોએ AstroShrine ને 4 કે 5 સ્ટાર આપ્યા", bn: "{n} জন AstroShrine-কে 4 বা 5 স্টার দিয়েছেন", pa: "{n} ਲੋਕਾਂ ਨੇ AstroShrine ਨੂੰ 4 ਜਾਂ 5 ਸਟਾਰ ਦਿੱਤੇ",
        or: "{n} ଜଣ AstroShrine କୁ 4 କିମ୍ବା 5 ଷ୍ଟାର ଦେଇଛନ୍ତି", as: "{n} জনে AstroShrine-ক 4 বা 5 ষ্টাৰ দিছে", ta: "{n} பேர் AstroShrine-க்கு 4 அல்லது 5 நட்சத்திரம் கொடுத்துள்ளனர்",
        te: "{n} మంది AstroShrine కు 4 లేదా 5 స్టార్లు ఇచ్చారు", kn: "{n} ಜನರು AstroShrine ಗೆ 4 ಅಥವಾ 5 ಸ್ಟಾರ್ ನೀಡಿದ್ದಾರೆ", ml: "{n} പേർ AstroShrine-ന് 4 അല്ലെങ്കിൽ 5 സ്റ്റാർ നൽകി",
    };
    let likes = 0;
    const likedText = l => LIKED[l].replace("{n}", likes.toLocaleString("en-IN"));
    const loadLikes = async () => {
        // a sample number, only on a developer's own computer
        if (location.hostname === "localhost") return +(new URLSearchParams(location.search).get("likes") || 0);
        try {
            const kept = JSON.parse(localStorage.getItem("as-likes") || "null");
            if (kept && Date.now() - kept.at < 6 * 36e5) return kept.n;
        } catch (e) {}
        const r = await fetch(LIKES_API, { method: "POST", headers: { apikey: LIKES_KEY, Authorization: `Bearer ${LIKES_KEY}`, "Content-Type": "application/json" }, body: "{}" });
        if (!r.ok) return 0;
        const n = +(await r.json()) || 0;
        try { localStorage.setItem("as-likes", JSON.stringify({ n, at: Date.now() })); } catch (e) {}
        return n;
    };
    const showLikes = () => {
        const home = document.querySelector(".testimonials .center-head"), related = document.querySelector("main.b-post .b-related, article .b-related");
        if (APP || !(home || related)) return;
        const st = document.createElement("style");
        st.textContent = `.asl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 12px;width:fit-content;max-width:100%;box-sizing:border-box;margin:24px auto;padding:12px 24px;border-radius:24px;background:#FF6200;color:#fff;font-size:16px;line-height:1.5;font-weight:600;text-align:center;text-wrap:balance}.asl span{display:inline-flex;gap:2px}.asl svg{width:20px;height:20px;fill:#FF6200}.center-head .asl{margin-bottom:0}@media (prefers-reduced-motion:no-preference){.asl.go svg{animation:aslPop .6s cubic-bezier(.34,1.56,.5,1) both;animation-delay:calc(var(--i)*90ms)}}@keyframes aslPop{from{opacity:0;transform:scale(.2) rotate(-60deg)}to{opacity:1;transform:none}}`;
        document.head.append(st);
        const el = document.createElement("p"), text = document.createElement("b");
        el.className = "asl notranslate";
        el.setAttribute("translate", "no");
        el.innerHTML = `<span aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<svg viewBox="0 0 24 24" style="--i:${i}"><path d="${STAR}"/></svg>`).join("")}</span>`;
        text.style.fontWeight = "inherit";
        el.append(text);
        const write = () => { const l = lang(); el.lang = l; text.textContent = likedText(l); };
        write();
        // the language can be changed on the page
        new MutationObserver(write).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
        if (home) home.append(el); else related.before(el);
        new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { el.classList.add("go"); o.disconnect(); } }, { threshold: .6 }).observe(el);
    };
    loadLikes().then(n => { if (n >= LIKES_MIN) { likes = n; showLikes(); } }).catch(() => {});

    newPage();
    if (force) setTimeout(() => open(force), 900);
    setInterval(tick, 1000);
})();
