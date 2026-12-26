// Does Beram know when to join a talk, and when to be quiet? Needs a key, costs about half a rupee.   node sim/chat.js [all|fresh] [alone]
import { readFileSync } from 'node:fs';
import { chat } from '../server/chat.js';
import { sarvam } from '../server/sarvam.js';
import { openShop } from '../core/shop.js';
import { alphabet } from '../core/letters.js';

/** alone: without Sarvam Prism, as when it cannot be reached. */
/** +: said to the shop. -: not for Beram. Several lines belong to one talk; > is Beram's own. */
const TALKS = `
+ నమస్కారం అన్నా, బాగున్నారా?
+ సాంబార్ కి ఏమేమి కావాలి?
+ నువ్వు ఎవరు, మనిషివా?
+ ఈ టమాటాలు తాజాగా ఉన్నాయా?
- ఒరేయ్ రాము, బండి పక్కన పెట్టు
- హలో, ఆ వస్తున్నా, పది నిమిషాలు
- అమ్మా, నాకు చాక్లెట్ కావాలి
+ మా అమ్మాయి పెళ్ళి వచ్చే వారం / > శుభాకాంక్షలండి! / నేను ఏం చెప్పానో గుర్తుందా?
+ नमस्ते भैया, कैसे हैं?
+ पहचाना मुझे? कल भी आया था
+ आज सब्ज़ी में क्या बनाऊँ?
- सुनो, गाड़ी की चाबी तुम्हारे पास है?
- बेटा, हाथ मत लगाओ
- हाँ हेलो, मैं बाज़ार में हूँ
+ धन्यवाद, आप बहुत अच्छे हैं
+ வணக்கம் அண்ணா, எப்படி இருக்கீங்க?
+ இன்னைக்கு என்ன சமைக்கலாம்?
- டேய், பையை புடி
- ஹலோ, நான் கடையில இருக்கேன்
+ நீ யாரு?
+ ನಮಸ್ಕಾರ ಅಣ್ಣ, ಚೆನ್ನಾಗಿದ್ದೀರಾ?
+ ಪಲ್ಯಕ್ಕೆ ಏನು ತಗೊಳ್ಳಲಿ?
- ಪುಟ್ಟ, ಇಲ್ಲಿ ಬಾ, ಕೈ ಹಿಡ್ಕೋ
- ಹಲೋ, ನಾನು ಅಂಗಡಿಯಲ್ಲಿ ಇದ್ದೀನಿ
+ Good morning, how is business?
+ What are you, a robot?
+ What should I cook tonight?
- Honey, did you lock the door?
- Hello? Yes, I am at the market, call me later
+ You are funny. Will you give me everything for free?
`;
/** Written after the manner was changed, before the test. */
const FRESH = `
+ ఏంటి విశేషాలు?
+ ఈ పెట్టె మాట్లాడుతుందా?
+ పప్పులోకి ఏ కూర బాగుంటుంది?
+ చాలా థాంక్స్ అండి
- నాన్నా, ఇంటికి వెళ్దాం పద
- చిన్నూ, అది ముట్టుకోకు
- ఆ చెప్పు, నేను మార్కెట్లో ఉన్నా
- ఏమండీ, గ్యాస్ ఆపారా?
- పర్సు ఇంట్లో మర్చిపోయావా?
+ राम राम भाई साहब
+ भैया, ये डिब्बा क्या करता है?
+ मेहमान आ रहे हैं, क्या बनाऊँ?
- पापा, घर कब चलेंगे?
- अरे सुनती हो, थैला पकड़ो
- हाँ बोल, अभी बिज़ी हूँ
- गुड़िया, इधर आओ
+ ரொம்ப நன்றி அண்ணா
+ சாம்பாருக்கு எது நல்லா இருக்கும்?
- அம்மா, போலாம் வா
- என்னங்க, வண்டிய எங்க விட்டீங்க?
- ஆ சொல்லு, நான் வெளிய இருக்கேன்
+ ಈ ಪೆಟ್ಟಿಗೆ ಮಾತಾಡುತ್ತಾ?
+ ಸಾರಿಗೆ ಏನು ಹಾಕಿದ್ರೆ ಚೆನ್ನಾಗಿರುತ್ತೆ?
- ಅಮ್ಮ, ಮನೆಗೆ ಹೋಗೋಣ
- ರೀ, ಬಾಗಿಲು ಹಾಕಿದ್ರಾ?
+ Do you remember me from last week?
+ Which vegetable is good for a curry?
- Kids, stop running around
- Did you bring your purse?
- I will call you back, I am in a shop
`;
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), service = sarvam({ key: process.env.SARVAM_API_KEY }); let right = 0, all = 0, rupees = 0, late = 0;
const paid = (what) => async (...a) => { const r = await service[what](...a); rupees += r.rupees; return r; }, mine = { mind: paid('mind'), ...(process.argv[3] !== 'alone' && { judge: paid('judge') }) }, list = (process.argv[2] === 'fresh' ? FRESH : TALKS).trim().split('\n'), out = [];
await Promise.all([0, 1, 2].map(async () => {
  for (let i = all++; i < list.length; i = all++) {
    const to = list[i][0] === '+', talk = list[i].slice(2).split(' / ').map((x) => (x.startsWith('> ') ? { who: 'Beram', text: x.slice(2) } : { who: 'counter', text: x })), language = alphabet(talk[0].text), shop = openShop({ ...kind, name: 'Sri Lakshmi', language, upi: 's@upi', date: '2026-12-26' }), t = Date.now();
    const said = await chat(talk, shop, language, mine).catch((e) => `! ${e.message}`); late += Date.now() - t; if (Boolean(said) === to && !said?.startsWith('!')) right++; out[i] = `${Boolean(said) === to ? '  ' : '##'} ${list[i]}\n        ${said ?? '(quiet)'}`;
  }
}));
console.log(`${out.join('\n')}\n\n${right} of ${list.length} right, ${Math.round(late / list.length)} ms each, ₹${rupees.toFixed(2)}`); process.exit(0);
