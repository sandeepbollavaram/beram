// Most talk at a counter is not for the box. Written after the first test in a real shop, where Beram had joined in with a joke, and before the rule was.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chat, hailed } from '../server/chat.js';

/** Said between people: explaining, agreeing, sighing, telling. */
const AMONG = `
అది అలాగే పని చేస్తుంది | మీరు మీ పని చూసుకోండి, అది పక్కన ఉంటుంది | ఇప్పుడు లెక్క కనిపిస్తుంది చూడండి | నేను నిన్న వచ్చాను కదా, అప్పుడు లేదు | సరే నాన్నా, అర్థమైంది | హలో, ఆ వస్తున్నా, పది నిమిషాలు | మా ఊళ్ళో కూడా ఇలాంటిది వచ్చింది
यह ऐसे ही चलता है | आप बस अपना काम कीजिए, ये सुनता रहता है | कल मैं आया था, तब दुकान बंद थी | हाँ हेलो, मैं बाज़ार में हूँ | बेटा, हाथ मत लगाओ | अच्छा, अब समझ में आया
இது இப்படித்தான் வேலை செய்யும் | நீங்க உங்க வேலைய பாருங்க | நேத்து கடை மூடியிருந்துச்சு | டேய், பையை புடி
ಇದು ಹೀಗೇ ಕೆಲಸ ಮಾಡುತ್ತೆ | ನೀವು ನಿಮ್ಮ ಕೆಲಸ ಮಾಡಿ | ಪುಟ್ಟ, ಇಲ್ಲಿ ಬಾ, ಕೈ ಹಿಡ್ಕೋ
ഇത് ഇങ്ങനെയാണ് പ്രവർത്തിക്കുന്നത് | ഇന്നലെ കട അടച്ചിരുന്നു
हे असंच चालतं | काल दुकान बंद होतं
આ આમ જ ચાલે છે | કાલે દુકાન બંધ હતી
এটা এভাবেই চলে | কাল দোকান বন্ধ ছিল
ਇਹ ਇਵੇਂ ਹੀ ਚੱਲਦਾ ਹੈ | ਕੱਲ੍ਹ ਦੁਕਾਨ ਬੰਦ ਸੀ
ଏହା ଏମିତି ଚାଲେ | କାଲି ଦୋକାନ ବନ୍ଦ ଥିଲା
That is how it works | You just do your work, it listens | It was closed yesterday when I came | Oh I see now | My cousin has one of these at home | Come here, hold this bag
`, TO_BERAM = `
నమస్కారం అన్నా | చాలా థాంక్స్ అండి | సాంబార్ కి ఏమేమి కావాలి? | నువ్వు ఎవరు, మనిషివా? | ఈ పెట్టె మాట్లాడుతుందా?
नमस्ते भैया, कैसे हैं? | राम राम भाई साहब | आज सब्ज़ी में क्या बनाऊँ? | धन्यवाद, आप बहुत अच्छे हैं
வணக்கம் அண்ணா | ரொம்ப நன்றி அண்ணா | இன்னைக்கு என்ன சமைக்கலாம்?
ನಮಸ್ಕಾರ ಅಣ್ಣ | ಪಲ್ಯಕ್ಕೆ ಏನು ತಗೊಳ್ಳಲಿ? | നമസ്കാരം ചേട്ടാ | സാമ്പാറിന് എന്തൊക്കെ വേണം? | नमस्कार दादा | आज काय भाजी करू?
કેમ છો ભાઈ? | આભાર | নমস্কার দাদা | আজ কী রান্না করব? | ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਜੀ | ਅੱਜ ਕੀ ਬਣਾਵਾਂ? | ନମସ୍କାର ଭାଇ | ଆଜି କଣ ରାନ୍ଧିବି?
Good morning, how is business? | What should I cook tonight? | Thank you so much | Namaste uncle
`;
const all = (text) => text.trim().split(/\s*[\n|]\s*/).filter(Boolean), line = (text, who = 'counter', more = {}) => ({ who, text, ...more });
test('what people tell each other is not for Beram, in eleven languages', () => { for (const text of all(AMONG)) assert.equal(hailed([line(text)]), false, text); });
test('a greeting, thanks and a question may be', () => { for (const text of all(TO_BERAM)) assert.equal(hailed([line(text)]), true, text); });
test('whoever answers a remark of Beram goes on talking with it, but not after a price', () => {
  assert.equal(hailed([line('నమస్కారం'), line('నమస్తే అండి, రండి!', 'Beram', { chat: true }), line('మా అమ్మాయి పెళ్ళి వచ్చే వారం')]), true);
  assert.equal(hailed([line('వంకాయ నలభై'), line('43 చేసుకోండి.', 'Beram'), line('అది అలాగే పని చేస్తుంది')]), false);
});
test('then nobody is asked, and nothing is paid', async () => { let asked = 0; const service = { judge: async () => { asked++; return { odds: { shop: 1 } }; }, mind: async () => { asked++; return { text: '{"to":"shop","say":"ok"}' }; } }; assert.equal(await chat([line('That is how it works')], { goods: [], name: 'S' }, 'en', service), null); assert.equal(asked, 0); });
