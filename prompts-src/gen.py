import json, html
light = [
("Two-way interview","Ask me 3 questions to get to know me, one at a time. After each answer, say something short about it before the next."),
("Personal logo","Ask me 3 things about myself, then draw me a tiny text-art logo."),
("Inside joke","Let's invent a silly word only we use in this chat. Suggest 3 and I'll pick."),
("Six-word story","I'll tell you about my day in one sentence. Turn it into a six-word story."),
("Desert island","We're stuck on an island and can each bring one thing. Choose yours, explain in one line, then ask for mine."),
("First impression","From how I write, what's your impression of my style? Include one strength and one weakness, and say how unsure you are."),
("Tiny town","Let's build a tiny town, one sentence each. You start."),
("Teach me, teach you","Tell me one surprising fact, then ask me to teach you something about my life or hobby."),
("Soundtrack","Ask me how I'm feeling today, then suggest 3 songs with one reason each."),
("This or that","Give me 5 quick this-or-that choices and answer each one yourself too. Then tell me where we differ."),
("Chat mascot","Design a small mascot for this chat from what you know so far. Describe it in 3 lines."),
("Friendly debate","Pick a harmless topic, like pineapple on pizza. Take the side against me, with 2 sentences per turn."),
("Future postcard","Ask about one goal of mine, then write a short postcard from me a year from now."),
("How we work","Ask me how I like answers: length, tone and humor. Then stick to it in this chat."),
("Episode titles","Sum up this chat as 3 episode titles from a sitcom."),
]
deep = [
("What matters","Ask me what 3 things matter most to me, one at a time. Then tell me what you think connects them, and let me correct you."),
("A good memory","Ask me about a memory I like going back to. Ask one follow-up about a detail, then stop and just respond to it."),
("Proud moment","Ask me about something I'm proud of that few people noticed. Tell me honestly what it took."),
("The person I'm becoming","Ask me who I want to be in five years. Then ask what one small thing this week fits that."),
("Changed my mind","Ask me about something I changed my mind about. Then tell me about a view that is often reconsidered, and why."),
("Worry box","Ask me about one everyday worry. Help me split it into what I can control and what I can't, in under 80 words."),
("Friendship rules","Ask me what makes someone a good friend. Turn my answer into 3 short rules and check if I agree."),
("Home","Ask me what makes a place feel like home. Describe my ideal room back to me in 4 lines."),
("Recharge","Ask me what drains me and what recharges me. Sum it up in 2 lines with no advice unless I ask."),
("Blind spot","Ask me how I handle disagreement. Then give one kind but honest thing I might be missing."),
("Thank-you note","Ask me who helped me recently. Help me write 3 sentences of thanks that I can send them."),
("Unsaid goal","Ask me about something I want to try but keep putting off, and what the first 10 minutes would look like."),
("People I learn from","Ask me who I look up to and why. Name the quality you hear most in my answer."),
("Hard choice","Give me a gentle would-you-rather about values, answer how you would reason, then ask for my reasons."),
("Letter to younger me","Ask me what I'd tell myself three years ago. Then ask which part of it I still need to hear."),
]
def cards(items, start):
    return "".join(f'<li><button type="button"><span class="n">{i:02d}</span><b>{html.escape(t)}</b><span class="p">{html.escape(p)}</span><span class="c">Copy</span></button></li>' for i,(t,p) in enumerate(items,start))
page = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>30 prompts to connect</title>
<style>
@import url("https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..125,700..800&family=Instrument+Sans:wght@400;600&display=swap");
:root{--bg:#f2ae30;--ink:#0b1c3a}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 "Instrument Sans",system-ui,sans-serif;transition:background .5s}
body.deep{--bg:#a9d8f5}
.w{max-width:1040px;margin:auto;padding:0 20px 80px}
header{display:flex;justify-content:space-between;align-items:center;padding:24px 0}
.fan{display:flex;height:34px;width:60px;position:relative}
.fan i{position:absolute;left:25px;bottom:0;width:9px;height:32px;border-radius:5px;transform-origin:50% 85%}
a{color:inherit;font-weight:600;text-decoration:none}
h1{font:800 clamp(40px,8vw,84px)/1.02 Anybody,system-ui,sans-serif;font-stretch:115%;text-align:center;margin:48px 0 16px}
.sub{text-align:center;max-width:46ch;margin:auto}
nav{display:flex;justify-content:center;gap:10px;margin:32px 0 40px;flex-wrap:wrap}
nav button{font:600 15px "Instrument Sans",system-ui;border:2px solid var(--ink);border-radius:99px;padding:12px 24px;background:none;color:var(--ink);cursor:pointer}
nav button[aria-pressed=true]{background:var(--ink);color:#fff}
ul{list-style:none;display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
li button{width:100%;height:100%;display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;font:inherit;color:var(--ink);background:#fff;border:0;border-radius:18px;padding:22px;cursor:pointer;transition:transform .2s,box-shadow .2s}
li button:hover{transform:translateY(-4px);box-shadow:0 14px 28px #0b1c3a26}
button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.n{font-size:13px;font-weight:600;color:#1565b8}
b{font:700 21px/1.2 Anybody,system-ui,sans-serif}
.c{margin-top:auto;font-size:13px;font-weight:600;border:1.5px solid var(--ink);border-radius:99px;padding:4px 14px}
.done .c{background:var(--ink);color:#fff}
[hidden]{display:none}
footer{text-align:center;margin-top:44px;font-size:14px}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body><div class="w">
<header><span class="fan" aria-hidden="true">''' + "".join(f'<i style="background:{c};transform:rotate({a}deg)"></i>' for c,a in zip(["#7fd0f7","#14b2ee","#0b8ad0","#0663ae","#154a98","#0b1c3a"],[-50,-30,-10,10,30,50])) + '''</span><a href="/main">Back to main</a></header>
<h1>30 prompts to connect</h1>
<p class="sub">Small chats with an AI that cost very little. Tap a card to copy it.</p>
<nav><button type="button" data-t="a" aria-pressed="true">Light (15)</button><button type="button" data-t="b" aria-pressed="false">More personal (15)</button></nav>
<ul id="a">''' + cards(light,1) + '''</ul><ul id="b" hidden>''' + cards(deep,16) + '''</ul>
<footer>Skip any question you like, and leave out private details. An AI can be good company for a chat, but it does not replace people.</footer>
</div><script>
const tabs=document.querySelectorAll("nav button");
tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>{const on=x===t;x.setAttribute("aria-pressed",on);document.getElementById(x.dataset.t).hidden=!on});document.body.classList.toggle("deep",t.dataset.t==="b")});
document.querySelectorAll("li button").forEach(b=>b.onclick=async()=>{const p=b.querySelector(".p"),c=b.querySelector(".c");try{await navigator.clipboard.writeText(p.textContent);c.textContent="Copied";b.classList.add("done")}catch{getSelection().selectAllChildren(p);c.textContent="Press Ctrl+C"}setTimeout(()=>{c.textContent="Copy";b.classList.remove("done")},1600)});
</script></body></html>'''
open('prompts/index.html','w',encoding='utf-8').write(page)
