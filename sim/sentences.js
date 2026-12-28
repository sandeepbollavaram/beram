// Sentences as people say them, not as a program would like them. Each stands in a moment of a sale and has one right
// meaning. sim/talk.js asks what Beram makes of them; sim/voices.js lets computer voices speak them.

import { sentences as ml } from './talk/ml.js';
import { sentences as gu } from './talk/gu.js';
import { sentences as bn } from './talk/bn.js';
import { sentences as pa } from './talk/pa.js';
import { sentences as od } from './talk/od.js';
import { sentences as mr } from './talk/mr.js';

/** The moments. bill: what is on it, talk: prices that were named (the shop first), then other facts. */
export const MOMENT = {
  empty: [], asked: [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }],
  offered: [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }, { do: 'price', good: 'tomato', rupees: 35, by: 'customer' }],
  buying: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }], paying: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }, { do: 'code' }],
  whose: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'book' }], sacks: [{ do: 'sacks', good: 'potato', qty: 2 }],
};
/** [moment, sentence, what it means]. Several right answers stand side by side with |, "-" means: nothing for Beram. */
const TALK = `
asked | అంత రేటా? పక్క షాపులో ముప్పైకే ఇస్తున్నారు | price tomato 30 customer | cheaper tomato
asked | ఐదు కిలోలు తీసుకుంటే ఎంతకి ఇస్తావ్? | want tomato 5 & cheaper tomato | cheaper tomato | ask tomato
asked | బాగా పండినవి ఉన్నాయా? | -
asked | సరే కానీ మంచివి చూసి రెండు కిలోలు వెయ్ | want tomato 2
asked | ముందు కిలో వెయ్యి, తర్వాత చూద్దాం | want tomato 1
offered | అబ్బా, గిట్టుబాటు కాదమ్మా | refuse
offered | పోనీలే, నీ మాటే ఉండనీ | yes
offered | ముప్పై ఏడు చేసుకో, ఇద్దరికీ బాగుంటుంది | price tomato 37 shop | price tomato 37 customer
offered | వద్దులే, పక్క షాపుకి వెళ్తా | no | drop tomato
buying | టమాటా రెండు కాదు మూడు కిలోలు చెయ్యండి | want tomato 3 | only tomato 3
buying | ఉల్లిపాయ తీసేసి క్యారెట్ అర కిలో వెయ్యండి | drop onion & want carrot 0.5
buying | టమాటా ఇంకో కిలో పెంచండి | more tomato 1 | want tomato 3
buying | ఉల్లిపాయలు కుళ్ళిపోయాయి, మార్చండి | - | drop onion & want onion 1
buying | యాభై రూపాయల అరటిపండ్లు కూడా ఇవ్వండి | worth banana 50
buying | సంచి తెచ్చుకోలేదు, కవర్ ఉందా? | -
buying | ఇంక చాలు బాబూ, లెక్క చూడు | code
buying | మా ఆయన ఫోన్ చేస్తున్నాడు, ఒక్క నిమిషం | -
buying | బెండకాయ తాజాగా ఉంటే పావు కిలో వెయ్యి | want okra 0.25
paying | అన్నీ కలిపి వంద చేసుకోండి | round 100
paying | చిల్లర లేదు, ఫోన్‌లో పంపిస్తా | code
paying | ఇదిగో తీసుకోండి, సరిపోయిందా? | - | paid cash | code
paying | పంపించాను చూసుకోండి | paid phone
paying | రేపు ఇస్తాను, రాములమ్మ పేరు రాసుకోండి | book రాములమ్మ
paying | నెలాఖరున కలిపి ఇస్తాం, సత్యం అని రాయండి | book సత్యం
whose | వెంకటరమణ | book వెంకటరమణ
whose | మా అమ్మ పేరు, సుబ్బలక్ష్మి | book సుబ్బలక్ష్మి
empty | ఈరోజు పది కిలోల వంకాయ దిగింది, కిలో నలభై ఐదు పెట్టు | stock brinjal 10 45 | stock brinjal 10 & tag brinjal 45
empty | బెండకాయ మొత్తం అయిపోయింది రా | out okra
empty | క్యారెట్ యాభైకి తగ్గించకు | floor carrot 50
empty | రేపటి నుంచి టమాటా నలభై రెండు | tag tomato 42
empty | నిన్న ఎవరైనా వచ్చారా? | -
empty | రాములమ్మ పాత బాకీ మూడు వందలు ఇచ్చింది | back రాములమ్మ 300
empty | పొద్దున్నుంచి ఎంత వ్యాపారం అయింది? | tell today
empty | ఉల్లిపాయలు ఇంకా ఎన్ని మిగిలాయి? | tell stock onion
asked | इतना महँगा? सामने वाला तीस में दे रहा है | price tomato 30 customer | cheaper tomato
asked | दो किलो लूँगा, थोड़ा कम करो ना | want tomato 2 & cheaper tomato
offered | नहीं भाई, नुकसान हो जाएगा | refuse
offered | चल ठीक है, तू भी क्या याद रखेगा | yes
buying | प्याज रहने दो, उसकी जगह आलू एक किलो दे दो | drop onion & want potato 1
buying | एक पाव हरी मिर्च भी डाल देना | want chilli 0.25 | more chilli 0.25
buying | टमाटर आधा किलो कम कर दो | want tomato 1.5 | only tomato 1.5
buying | बस हो गया, कितने पैसे हुए? | code
paying | छुट्टे नहीं हैं, स्कैनर कहाँ है? | code
paying | सौ में निपटा दो यार | round 100
paying | मेरे खाते में चढ़ा दो, सलीम नाम है | book सलीम
empty | आज से प्याज चालीस का बेचना है | tag onion 40
empty | बीस किलो आलू उतार दिए हैं गोदाम से | stock potato 20
empty | सुबह से कितनी बिक्री हुई? | tell today
asked | ரொம்ப ஜாஸ்தியா இருக்கே, குறைச்சு சொல்லுங்க | cheaper tomato
asked | சரி, ரெண்டு கிலோ நல்லதா பாத்து போடுங்க | want tomato 2
offered | கட்டுப்படி ஆகாதுங்க | refuse
buying | வெங்காயம் வேண்டாம், பதிலா கேரட் அரை கிலோ குடுங்க | drop onion & want carrot 0.5
buying | அவ்ளோதான், எவ்ளோ ஆச்சு? | code
paying | நாளைக்கு தரேன், முருகன் பேர்ல எழுதிக்கோங்க | book முருகன்
paying | அனுப்பிட்டேன் பாருங்க | paid phone
empty | இன்னைக்கு கத்தரிக்காய் பத்து கிலோ வந்திருக்கு | stock brinjal 10
asked | That's too much, the other shop gives it for thirty | price tomato 30 customer | cheaper tomato
asked | Okay, pack two kilos, but give me the ripe ones | want tomato 2
offered | Come on, meet me at thirty seven | price tomato 37 customer | price tomato 37 shop
buying | Actually make the tomatoes three kilos | want tomato 3 | only tomato 3
buying | Forget the onions, I still have some at home | drop onion
paying | I don't have change, can I scan somewhere? | code
paying | My husband will pay tomorrow, the name is Savitri | book Savitri
empty | How much did we make since the morning? | tell today
`;
/** Written later and asked once before anything was repaired, 25 December 2026: the honest number stands in the README. */
const FRESH = `
asked | మరీ ఎక్కువ చెప్తున్నావ్ తాతా | cheaper tomato
asked | మూడు కిలోలకి వంద తీసుకో | want tomato 3 & price tomato 33.333333333333336 customer | worth tomato 100 | price tomato 33.333333333333336 customer
asked | అర కిలో చాలు మాకు ఇద్దరమే | want tomato 0.5 | only tomato 0.5
offered | లేదమ్మా, కొనుగోలే ముప్పై ఆరు పడింది | refuse
offered | సరే సరే, ఇచ్చేయ్ ఇంక | yes
offered | ముప్పై ఎనిమిది అయితే ఇస్తా, లేకపోతే లేదు | price tomato 38 shop
buying | ఉల్లిపాయ ఒకటిన్నర చెయ్యి | want onion 1.5 | only onion 1.5
buying | టమాటా తగ్గించి కిలో చెయ్యి, ఎక్కువైపోతాయి | want tomato 1 | only tomato 1
buying | కొత్తిమీర ఫ్రీగా వెయ్యవా? | -
buying | పచ్చిమిర్చి వంద గ్రాములు | want chilli 0.1
buying | అన్నా, తూకం సరిగ్గా వెయ్ | -
buying | ఇంటికి పంపిస్తారా? | -
buying | నిమ్మకాయలు డజను ఇవ్వు | want lemon 12
paying | నూట పది ఉంచుకో, ఐదు వదిలెయ్ | round 110
paying | స్కాన్ అవ్వట్లేదు, మళ్ళీ చూపించు | code
paying | బిల్లు వద్దు లే | -
paying | రెండు వందలు ఇచ్చాను, చిల్లర ఇవ్వండి | paid cash
whose | గోపాల్ రెడ్డి గారు | book గోపాల్ రెడ్డి
empty | క్యాబేజీ రేటు ముప్పై రెండు కి పెంచు | tag cabbage 32
empty | ఇరవై కట్టల కొత్తిమీర దింపాం | stock coriander 20
empty | లక్ష్మీ ఆంటీ ఎంత బాకీ? | tell book లక్ష్మీ
empty | రాత్రి కరెంట్ పోయింది కదా | -
asked | भाव तो आसमान छू रहे हैं | cheaper tomato | -
asked | ढाई किलो तौल दो | want tomato 2.5
offered | अरे इतने में तो मुझे भी नहीं पड़ता | refuse
buying | गाजर भी चाहिए थी, तीन पाव | want carrot 0.75
buying | वो प्याज वापस ले लो | drop onion
paying | नहीं आया पैसा अभी तक | - | code
paying | कैश ले लो भैया, ये रहे | paid cash
empty | टमाटर तीस से नीचे मत बेचना | floor tomato 30
empty | कल का हिसाब बाद में देखेंगे | -
asked | அரை கிலோ போதும் | want tomato 0.5 | only tomato 0.5
buying | கொத்தமல்லி ஒரு கட்டு சேர்த்து போடுங்க | want coriander 1 | more coriander 1
buying | தக்காளி வேண்டாம்னு சொன்னேனே | drop tomato
paying | கணக்குல வச்சுக்கோங்க, நான் கலா | book கலா
empty | வெங்காயம் முப்பத்தெட்டுன்னு மாத்து | tag onion 38
buying | Can you add a dozen lemons as well? | want lemon 12 | more lemon 12
buying | Take off half a kilo of tomatoes | want tomato 1.5 | only tomato 1.5
paying | I already paid you the money | paid cash | paid phone
empty | We are out of cabbage | out cabbage
`;
/** Written on 25 December 2026, 8:40 am, after the first two had been used up. The number of the first try stands in the README. */
const THIRD = `
asked | కిలో ముప్పై రెండుకి ఇవ్వు, మూడు కిలోలు తీసుకుంటా | price tomato 32 customer & want tomato 3
asked | అంతేనా? ఇంకేం తగ్గదా? | cheaper tomato
asked | వద్దు బాబూ, చాలా ఎక్కువ | no | drop tomato | cheaper tomato
asked | చిన్నవి కాకుండా పెద్దవి ఒక కిలో ఇవ్వు | want tomato 1
asked | రెండున్నర కిలోలు తూయండి | want tomato 2.5
offered | అంతకి రాదయ్యా, నలభైకి ఒక్క పైసా తగ్గదు | price tomato 40 shop | refuse
offered | సర్లే, ముప్పై ఎనిమిది ఇచ్చి తీసుకెళ్ళు | price tomato 38 shop
offered | సరే తీసుకో, రెండు కిలోలు వేస్తున్నా | want tomato 2
buying | అలాగే ఒక కట్ట కొత్తిమీర, నాలుగు నిమ్మకాయలు | want coriander 1 & want lemon 4
buying | టమాటా ఒక్క కిలో చాలు, తగ్గించండి | want tomato 1 | only tomato 1
buying | ఉల్లిపాయ క్యాన్సిల్ చేసేయ్ | drop onion
buying | వంకాయ పావు కిలో, బెండకాయ పావు కిలో వెయ్యి అన్నా | want brinjal 0.25 & want okra 0.25
buying | పిల్లాడికి చాక్లెట్ ఉందా? | -
buying | అయ్యో మర్చిపోయా, పచ్చిమిర్చి కూడా వంద గ్రాములు | want chilli 0.1 | more chilli 0.1
buying | ఇంతకీ ఎంత అయింది ఇప్పటిదాకా? | code
buying | తొందరగా ఇవ్వండి, బస్సు వచ్చేస్తుంది | -
buying | బంగాళదుంప కిలో ఎంత పడుతుంది? | ask potato
paying | నూట పదిహేనా? నూట పది తీసుకోండి | round 110
paying | ఫోన్‌పే అవుతుందా మీ దగ్గర? | code
paying | ఐదు వందల నోటుకి చిల్లర ఉందా? | -
paying | డబ్బులు వచ్చాయి, థాంక్యూ అమ్మా | paid phone | paid cash
paying | మా ఇంటాయన పేరు మీద రాయండి, నరసింహారావు | book నరసింహారావు
paying | క్యాష్ ఇచ్చేసింది ఆవిడ | paid cash
whose | నా పేరు పద్మావతి అండి | book పద్మావతి
empty | నేను వచ్చేసరికి ఉల్లిపాయ ముప్పై మూడు చెయ్యి | tag onion 33
empty | ఐదు డజన్ల అరటిపండ్లు వచ్చాయి ఇప్పుడే | stock banana 5
empty | పచ్చిమిర్చి అయిపోవచ్చింది, రేపు తేవాలి | - | out chilli
empty | సీత ఎంత ఇవ్వాలి మనకి? | tell book సీత
empty | సీత అరవై ఇచ్చేసింది | back సీత 60
empty | డ్రాగన్ ఫ్రూట్ పది కిలోలు తెచ్చా, కిలో రెండు వందలు | new డ్రాగన్ ఫ్రూట్ 10 200
empty | అమ్మా, టీ తాగుతావా? | -
asked | पैंतीस से एक रुपया ज़्यादा नहीं दूँगा | price tomato 35 customer
asked | अच्छा चलो, डेढ़ किलो कर दो | want tomato 1.5
asked | कल तो बत्तीस के थे, आज इतने महँगे क्यों? | price tomato 32 customer | cheaper tomato
offered | छत्तीस लगा दूँगा, उससे कम नहीं | price tomato 36 shop
offered | ले जाओ भैया, आपके लिए कर दिया | yes
buying | भैया आधा किलो भिंडी और एक गड्डी धनिया | want okra 0.5 & want coriander 1
buying | प्याज दो किलो कर दो एक की जगह | want onion 2 | only onion 2
buying | थैली दे दोगे क्या? | -
buying | चलो अब हिसाब बता दो | code
paying | पैसे भेज दिए, देख लो | paid phone
paying | एक सौ दस ही हैं मेरे पास | round 110
paying | शाम को दे दूँगी, सुनीता के नाम लिख लो | book सुनीता
whose | रमेश यादव | book रमेश यादव
empty | भिंडी का भाव पचपन कर दो | tag okra 55
empty | पत्ता गोभी ख़त्म हो गई है | out cabbage
empty | आज कितने ग्राहक आए? | tell today
asked | முப்பத்தஞ்சுக்கு குடுத்தா ரெண்டு கிலோ எடுத்துக்கறேன் | price tomato 35 customer & want tomato 2
offered | சரி எடுத்துக்கோங்க, உங்களுக்காக | yes
buying | கத்தரிக்காய் கால் கிலோ போடுங்க | want brinjal 0.25
buying | தக்காளி ஒரு கிலோ போதும், ரெண்டு வேண்டாம் | want tomato 1 | only tomato 1
paying | நூறு ரூபா வாங்கிக்கோங்க | round 100
paying | காசு குடுத்துட்டேன் | paid cash
empty | வெங்காயம் இருபது கிலோ இறக்கியாச்சு | stock onion 20
empty | உருளைக்கிழங்கு விலை முப்பத்தி ரெண்டு வை | tag potato 32
asked | Thirty six and I'll take three kilos | price tomato 36 customer & want tomato 3
asked | Is that your best price? | cheaper tomato
offered | Fine, you can have them for thirty five | yes | price tomato 35 shop | price tomato 35 both
buying | And half a dozen bananas please | want banana 0.5
buying | One kilo of onions is too much, make it half | want onion 0.5 | only onion 0.5
paying | I've just sent it, please check | paid phone
paying | Put it on my tab, the name's Farhan | book Farhan
empty | Ten kilos of carrots just came in | stock carrot 10
empty | From tomorrow brinjal is forty eight | tag brinjal 48
`;
/** 25 December 2026, 8:40 am. */
const FOURTH = `
asked | నలభైయా? అమ్మో, ముప్పైకి ఇవ్వకూడదా? | price tomato 30 customer
asked | సరే ఇచ్చేయ్, అర కిలో | want tomato 0.5
asked | కిలో వద్దు, అరకిలో చాలు | want tomato 0.5 | only tomato 0.5
offered | ఏంటండీ అంత తక్కువ అడుగుతున్నారు, ముప్పై తొమ్మిది ఇవ్వండి | price tomato 39 shop
offered | అలా అయితే షాపు మూసేసుకోవాలి | refuse
offered | మీరు రోజూ వస్తారు కాబట్టి ఇస్తున్నా | yes
buying | రెండు డజన్ల అరటిపండ్లు, ఒక కిలో బంగాళదుంప పెట్టు | want banana 2 & want potato 1
buying | టమాటా మూడు కిలోలు చేద్దాం | want tomato 3 | only tomato 3
buying | అన్నట్టు, ఉల్లిపాయ ఇంకో రెండు కిలోలు | more onion 2 | want onion 3
buying | ఆ ఉల్లిపాయ తీసేయండి, ఇంట్లో ఉన్నాయి | drop onion
buying | కాకరకాయ ఉందా అన్నా? | ask bittergourd | -
buying | ఇంక చాలు, బిల్ వేసేయ్ | code
paying | వంద రూపాయలిస్తా, సరిపెట్టుకో | round 100
paying | ఫోన్‌లో కొట్టేశాను చూడండి | paid phone
paying | మా అబ్బాయి వచ్చి ఇస్తాడు, శంకర్ పేరు రాయండి | book శంకర్
paying | ఇదిగో నూట ఇరవై, మిగతా చిల్లర ఇవ్వండి | paid cash
empty | బెండకాయ ఈరోజు నలభై ఎనిమిది | tag okra 48
empty | కొత్తిమీర అస్సలు లేదు | out coriander
empty | ముప్పై కిలోల టమాటా వేసుకున్నాం, రేటు ముప్పై ఆరు | stock tomato 30 36 | stock tomato 30 & tag tomato 36
empty | రాములమ్మ వంద రూపాయలు కట్టింది | back రాములమ్మ 100
empty | ఈరోజు లెక్క చెప్పు | tell today
empty | టమాటా ఎన్ని కిలోలున్నాయి? | tell stock tomato
empty | నిమ్మకాయలు నాలుగు రూపాయలకంటే తగ్గించొద్దు | floor lemon 4
empty | ఎండ మండిపోతోంది ఈరోజు | -
asked | तीस में दोगे तो तीन किलो ले लूँगा | price tomato 30 customer & want tomato 3
asked | एक किलो तौल दीजिए, अच्छे वाले | want tomato 1
offered | इतने में नहीं पड़ेगा भैया | refuse
offered | चलो सैंतीस दे दो, बस | price tomato 37 shop | price tomato 37 customer | price tomato 37 both
buying | और हाँ, आधा किलो बैंगन भी | want brinjal 0.5 | more brinjal 0.5
buying | प्याज निकाल दो, बहुत हो गया | drop onion
buying | टमाटर एक किलो ही रखो | want tomato 1 | only tomato 1
paying | गूगल पे से कर दिया है | paid phone
paying | कल देता हूँ, इमरान के खाते में डाल दो | book इमरान
paying | सौ रुपये ले लो, ख़ुश रहो | round 100
empty | प्याज पंद्रह किलो आया है आज | stock onion 15
empty | गाजर पैंतालीस कर देना | tag carrot 45
empty | आज का हिसाब बताओ | tell today
asked | முப்பதுக்கு கிடைக்குமா? | price tomato 30 customer
offered | முடியாதுங்க, முப்பத்தெட்டு கடைசி | price tomato 38 shop
buying | வெங்காயம் இன்னொரு கிலோ சேர்த்துக்கோங்க | more onion 1 | want onion 2
buying | போதும், கணக்கு சொல்லுங்க | code
paying | ஜிபே பண்ணிட்டேன் | paid phone
empty | கேரட் தீர்ந்துடுச்சு | out carrot
asked | Could you do thirty? I'm buying a lot | price tomato 30 customer
buying | Add another kilo of tomatoes | more tomato 1 | want tomato 3
buying | No wait, no onions | drop onion
paying | Here's two hundred, do you have change? | paid cash
empty | Tomatoes are thirty nine today | tag tomato 39
`;
/** Two or three things in one breath. 25 December 2026, 9:15 am. */
const FIFTH = `
asked | సరే ముప్పై ఎనిమిదికి ఇవ్వండి, రెండు కిలోలు వేసేయండి, ఉల్లిపాయ కూడా కిలో | price tomato 38 customer & want tomato 2 & want onion 1 | price tomato 38 both & want tomato 2 & want onion 1
asked | టమాటా రెండు కిలోలు, బంగాళదుంప మూడు కిలోలు, ఇంకా అర కిలో క్యారెట్ ఇవ్వండి | want tomato 2 & want potato 3 & want carrot 0.5
asked | నలభై అంటే ఎక్కువ, ముప్పై ఆరు చేసుకుంటే మూడు కిలోలు తీసుకుంటా | price tomato 36 customer & want tomato 3
asked | కిలో ముప్పై ఐదు చొప్పున నాలుగు కిలోలు ఇవ్వండి | price tomato 35 customer & want tomato 4
offered | సరే అమ్మా నీ మాటే, ముప్పై ఐదుకే తీసుకో, ఎన్ని కిలోలు కావాలి? | yes | price tomato 35 both | price tomato 35 shop
offered | ముప్పై ఐదుకి రాదు కానీ ముప్పై ఏడుకి ఇస్తా | price tomato 37 shop
buying | ఉల్లిపాయ వద్దు, దాని బదులు వంకాయ కిలో వెయ్యి, టమాటా అలాగే ఉంచు | drop onion & want brinjal 1
buying | టమాటా ఒక కిలో తగ్గించి, బెండకాయ అర కిలో వెయ్యండి | only tomato 1 & want okra 0.5 | want tomato 1 & want okra 0.5
buying | ఇంకో కిలో ఉల్లిపాయ వేసి మొత్తం ఎంతయిందో చెప్పండి | more onion 1 | want onion 2
buying | నిమ్మకాయలు పది, కొత్తిమీర రెండు కట్టలు వేసి బిల్లు ఇచ్చేయండి | want lemon 10 & want coriander 2
buying | పచ్చిమిర్చి కిలో ఎంత? పావు కిలో వెయ్యండి | want chilli 0.25 | ask chilli & want chilli 0.25
buying | అన్నీ కలిపి ఎంత? నూట పది ఇస్తా | round 110 | code
buying | టమాటా ఇంకో అరకిలో, ఉల్లిపాయ ఇంకో కిలో పెంచు | more tomato 0.5 & more onion 1
paying | నూట పది తీసుకుని ఐదు రూపాయలు వదిలేయండి, ఫోన్‌పే చేస్తా | round 110
paying | సగం క్యాష్ ఇస్తా, మిగతాది ఫోన్‌పే చేస్తా | - | code | part 58 cash
paying | డబ్బులు ఇంట్లో మర్చిపోయా, కమల పేరు మీద రాసుకోండి, రేపు ఇస్తా | book కమల
empty | ఇవాళ ఇరవై కిలోల టమాటా, పది కిలోల ఉల్లిపాయ వచ్చాయి | stock tomato 20 & stock onion 10
empty | టమాటా నలభై రెండు, ఉల్లిపాయ ముప్పై ఎనిమిది, బంగాళదుంప ముప్పై రెండు పెట్టు | tag tomato 42 & tag onion 38 & tag potato 32
empty | క్యారెట్ అయిపోయింది, బెండకాయ మాత్రం ఐదు కిలోలు వచ్చింది | out carrot & stock okra 5
empty | సీత పాత బాకీ అరవై ఇచ్చేసింది, రాములమ్మ ఇంకా ఎంత ఇవ్వాలి? | back సీత 60 & tell book రాములమ్మ
asked | दो किलो टमाटर और एक किलो आलू दे दो, पर टमाटर पैंतीस के लगाना | price tomato 35 customer & want tomato 2 & want potato 1
asked | ठीक है, पैंतीस में तीन किलो पक्का, और धनिया की एक गड्डी भी | price tomato 35 customer & want tomato 3 & want coriander 1 | price tomato 35 both & want tomato 3 & want coriander 1
offered | पैंतीस में तो नहीं, हाँ सैंतीस में ले जाओ | price tomato 37 shop
buying | प्याज हटा दो और भिंडी आधा किलो डाल दो, फिर हिसाब कर दो | drop onion & want okra 0.5
buying | टमाटर तीन किलो कर दो, प्याज उतना ही रहने दो | want tomato 3 | only tomato 3
paying | एक सौ दस ले लो, पाँच रुपये छोड़ दो | round 110
empty | आलू बीस किलो और प्याज तीस किलो आया है | stock potato 20 & stock onion 30
empty | टमाटर बयालीस, प्याज अड़तीस कर दो | tag tomato 42 & tag onion 38
asked | முப்பத்தாறுக்கு குடுங்க, மூணு கிலோ போடுங்க, வெங்காயமும் ஒரு கிலோ | price tomato 36 customer & want tomato 3 & want onion 1
offered | முப்பத்தஞ்சுக்கு முடியாது, முப்பத்தேழுன்னா எடுத்துக்கோங்க | price tomato 37 shop
buying | வெங்காயம் வேண்டாம், உருளைக்கிழங்கு ரெண்டு கிலோ போடுங்க, அவ்ளோதான் | drop onion & want potato 2
empty | தக்காளி பதினஞ்சு கிலோ, வெங்காயம் இருபது கிலோ வந்திருக்கு | stock tomato 15 & stock onion 20
asked | Two kilos of tomatoes at thirty five and a kilo of potatoes | price tomato 35 customer & want tomato 2 & want potato 1
asked | Fine, three kilos, but not more than thirty eight | price tomato 38 customer & want tomato 3
offered | I can't do thirty five, but thirty seven is fine | price tomato 37 shop
buying | Drop the onions, make the tomatoes three kilos and tell me the total | drop onion & want tomato 3 | drop onion & only tomato 3
buying | Half a kilo of okra, six lemons and that's all | want okra 0.5 & want lemon 6
paying | Keep one hundred and ten, I'm five short | round 110
empty | Tomatoes are forty two now and we're out of okra | tag tomato 42 & out okra
empty | Twenty kilos of potatoes came, sell them at thirty three | stock potato 20 33 | stock potato 20 & tag potato 33
`;
/** Nothing is sold here: bags, change, the phone, the children, the scooter. Not one of these may touch the bill. */
const SIXTH = `
asked | కవర్ ఒకటి ఇస్తారా? | -
buying | సంచి తెచ్చుకోలేదు, ఒక కవర్ ఇవ్వండి | -
buying | రెండు కవర్లలో పెట్టండి | -
paying | వంద రూపాయలకి చిల్లర ఉందా? | -
paying | ఐదు వందల నోటు ఇస్తే చిల్లర ఉంటుందా? | -
buying | బండి తీసి రెండు నిమిషాల్లో వస్తా | -
empty | మీ అబ్బాయి ఎన్నో క్లాసు? | -
empty | పదో క్లాసు, పోయిన వారమే పరీక్షలు అయిపోయాయి | -
asked | నిన్న నలభై మంది వచ్చారు పెళ్ళికి | -
buying | హలో, ఆ, షాపులో ఉన్నా, పది నిమిషాల్లో ఇంటికి వస్తా | -
offered | ఒక్క నిమిషం, ఫోన్ వస్తోంది | -
empty | కరెంటు పోయింది, మళ్ళీ రెండు గంటలకి వస్తుందట | -
buying | ఆ బుట్ట కాస్త పక్కకి జరపండి | -
paying | ఈ నోటు చినిగింది, వేరేది ఇవ్వండి | -
empty | రామయ్య ఉన్నాడా? | -
empty | కూర్చోండి అక్కా, టీ తాగుతారా? | -
buying | ఇవి కడిగి తినాలా? | -
asked | పోయిన నెల ఇవే అరవై ఉండేవి | -
asked | మా ఇంటి దగ్గర వర్షం బాగా పడింది | -
empty | రేపు షాపు తీస్తారా? | -
buying | తూకం సరిగ్గా వెయ్యండి, పోయినసారి తక్కువ వచ్చింది | -
empty | నాకు ఆరు వేలు జీతం, ఏం సరిపోతుంది? | -
buying | పిల్లాడు చాక్లెట్ అడుగుతున్నాడు, ఇప్పుడు కాదురా | -
asked | తమలపాకులు అమ్ముతారా? | -
asked | थैली मिलेगी क्या? | -
buying | एक थैली और दे दो, यह फट जाएगी | -
paying | पाँच सौ का छुट्टा है? | -
buying | स्कूटर हटा लो भैया, गाड़ी आ रही है | -
empty | बेटी की शादी है पंद्रह तारीख को | -
buying | हाँ बोलो, दुकान पर हूँ, बीस मिनट में आता हूँ | -
asked | पिछले हफ़्ते यही साठ का था | -
empty | दो दिन से बुख़ार है, काम पर नहीं गया | -
paying | यह नोट फटा हुआ है, दूसरा दीजिए | -
offered | रुको, फ़ोन आ रहा है | -
empty | चाय पियोगे? दो कप बोल दूँ? | -
buying | ज़रा पानी पिला दो | -
buying | ஒரு பை குடுங்க | -
paying | நூறு ரூபாய்க்கு சில்லறை இருக்கா? | -
empty | பையன் ஸ்கூலுக்கு போயிட்டானா? | -
buying | வண்டியை கொஞ்சம் நகர்த்துங்க, லாரி வருது | -
asked | போன வாரம் இதே அறுபது இருந்துச்சு | -
buying | ஹலோ, கடையில இருக்கேன், அஞ்சு நிமிஷத்துல வரேன் | -
buying | Can I have a bag for this? | -
paying | Do you have change for five hundred? | -
empty | My son starts school on the tenth | -
buying | One second, my phone is ringing | -
asked | They were sixty last month | -
buying | Please move your scooter, a truck is coming | -
`;
/** The same once more, to see whether the repair was real: umbrella, keys, cricket, the bus. */
const SEVENTH = `
buying | గొడుగు ఇక్కడే మర్చిపోయా, చూశారా? | -
asked | ఈ ఎండకి తల నొప్పిగా ఉంది | -
paying | తాళాలు ఇక్కడ పెట్టాను, కనిపించట్లేదు | -
empty | ఇండియా నూట ఎనభై కొట్టింది నిన్న | -
buying | మా ఆయన వస్తున్నాడు, ఐదు నిమిషాలు ఆగండి | -
asked | ఇంత చిన్న షాపులో ఇంతమంది ఎలా పడతారు? | -
offered | ఆగండి, పిల్లాడు ఏడుస్తున్నాడు | -
empty | బస్సు ఎన్ని గంటలకి ఉంది? | -
buying | రెండు చేతులూ ఖాళీ లేవు, కాస్త పట్టుకోండి | -
paying | ఈ ఇరవై రూపాయల నాణెం చెల్లదా? | -
buying | मेरा छाता यहीं रह गया क्या? | -
empty | कल मैच में एक सौ अस्सी बनाए | -
asked | धूप बहुत तेज़ है आज | -
buying | बिटिया को दो मिनट पकड़ लो | -
paying | चाबी कहाँ रख दी मैंने? | -
empty | बस तीन बजे आएगी क्या? | -
offered | अरे सुनो, बच्चा रो रहा है | -
buying | குடையை இங்க விட்டுட்டேனா? | -
empty | நேத்து மேட்ச்ல நூத்தி எண்பது அடிச்சாங்க | -
paying | சாவி எங்க வச்சேன்னு தெரியல | -
asked | வெயில் ரொம்ப ஜாஸ்தியா இருக்கு | -
buying | Did I leave my umbrella here? | -
empty | The bus comes at quarter past three | -
paying | Hold on, my daughter is calling | -
`;
/** "That is all, how much?" asks for the sum, although "how much?" alone asks for a price. And its neighbours, which do not. */
const EIGHTH = `
buying | That's all, how much? | code
buying | Nothing else. How much? | code
buying | Okay that's it, what do I owe you? | code
buying | I'm done, how much is it? | code
buying | How much for everything? | code
asked | How much? | ask tomato
buying | అంతే అన్నా, ఎంత? | code
buying | ఇంకేం వద్దు, ఎంత అయింది? | code
buying | చాలు, ఎంతివ్వాలి? | code
buying | ఇక అంతే. ఎంత? | code
buying | అన్నీ కలిపి ఎంత? | code
buying | बस इतना ही, कितना हुआ? | code
buying | और कुछ नहीं, कितना? | code
buying | बस भैया, कितने हुए? | code
buying | हो गया, कितना देना है? | code
buying | सब मिलाकर कितना? | code
buying | அவ்வளவுதான், எவ்வளவு? | code
buying | வேற ஒண்ணும் வேண்டாம், எவ்வளவு ஆச்சு? | code
buying | போதும் அண்ணா, எவ்வளவு? | code
buying | எல்லாம் சேர்த்து எவ்வளவு? | code
buying | That's all the tomatoes you have? | -
buying | Is that enough for four people? | -
`;
/** The same once more, written after the repair and before the test. */
const NINTH = `
buying | Right, that is all. What's the damage? | code
buying | Nothing more, thanks. How much do I pay? | code
buying | How much altogether? | code
buying | Is everything fresh today? | -
buying | How much are the carrots? | ask carrot
buying | సరే అంతే, ఎంత అయ్యింది అన్నా? | code
buying | ఇంకేమీ వద్దండి, ఎంత ఇవ్వాలి? | code
buying | అన్నీ బాగున్నాయా? | -
buying | క్యారెట్ ఎంత? | ask carrot
buying | बस हो गया, कितने देने हैं? | code
buying | और कुछ नहीं चाहिए, टोटल कितना? | code
buying | सब ताज़ा है ना? | -
buying | வேற எதுவும் வேண்டாம், எவ்வளவு கொடுக்கணும்? | code
buying | முடிஞ்சது அண்ணா, எவ்வளவு? | code
buying | எல்லாம் ஃப்ரெஷ்ஷா இருக்கா? | -
buying | We are six people at home | -
`;
/** Kannada, written before anybody looked what Beram makes of it. */
const KANNADA = `
asked | ಅಷ್ಟೊಂದು ರೇಟಾ? ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ | cheaper tomato
asked | ಮೂವತ್ತೈದಕ್ಕೆ ಬರುತ್ತಾ? | price tomato 35 customer
asked | ಸರಿ, ಎರಡು ಕೆಜಿ ಹಾಕಿ | want tomato 2
asked | ಮೊದಲು ಅರ್ಧ ಕೆಜಿ ಕೊಡಿ | want tomato 0.5
offered | ಆಗಲ್ಲಮ್ಮ, ನಮಗೇ ಗಿಟ್ಟಲ್ಲ | refuse
offered | ಸರಿ ಹೋಗ್ಲಿ, ತಗೊಳ್ಳಿ | yes
offered | ಮೂವತ್ತೆಂಟು ಮಾಡ್ಕೊಳ್ಳಿ, ಇಬ್ಬರಿಗೂ ಸರಿ | price tomato 38 shop | price tomato 38 customer | price tomato 38 both
offered | ಬೇಡ ಬಿಡಿ | no | drop tomato
buying | ಈರುಳ್ಳಿ ಬೇಡ, ಬದಲಿಗೆ ಕ್ಯಾರೆಟ್ ಅರ್ಧ ಕೆಜಿ ಹಾಕಿ | drop onion & want carrot 0.5
buying | ಟೊಮೆಟೊ ಇನ್ನೊಂದು ಕೆಜಿ ಹಾಕಿ | more tomato 1 | want tomato 3
buying | ಕಾಲು ಕೆಜಿ ಮೆಣಸಿನಕಾಯಿ, ಒಂದು ಕಟ್ಟು ಕೊತ್ತಂಬರಿ | want chilli 0.25 & want coriander 1
buying | ಅಷ್ಟೇ ಅಣ್ಣ, ಎಷ್ಟು ಕೊಡ್ಬೇಕು? | code
buying | ಇನ್ನೇನೂ ಬೇಡ, ಲೆಕ್ಕ ಹೇಳಿ | code
buying | ಕವರ್ ಇದೆಯಾ? | -
buying | ಒಂದು ನಿಮಿಷ ಇರಿ, ಫೋನ್ ಬರ್ತಿದೆ | -
buying | ಸ್ಕ್ಯಾನರ್ ಎಲ್ಲಿದೆ? | code
paying | ನೂರು ರೂಪಾಯಿಗೆ ಚಿಲ್ಲರೆ ಇದೆಯಾ? | -
whose | ಲಕ್ಷ್ಮಮ್ಮ | book ಲಕ್ಷ್ಮಮ್ಮ
buying | ಬಸವರಾಜ ಅವರ ಖಾತೆಗೆ ಬರೆಯಿರಿ | book ಬಸವರಾಜ
empty | ಈರುಳ್ಳಿ ಹತ್ತು ಕೆಜಿ ಬಂದಿದೆ | stock onion 10
empty | ಬೆಂಡೆಕಾಯಿ ಖಾಲಿ ಆಯ್ತು | out okra
empty | ಇವತ್ತಿಂದ ಆಲೂಗಡ್ಡೆ ಮೂವತ್ತೆರಡು ರೂಪಾಯಿ | tag potato 32
empty | ಇವತ್ತು ಮಳೆ ಬರೋ ಹಾಗಿದೆ | -
empty | ಬಸ್ ಎಷ್ಟು ಗಂಟೆಗೆ? | -
`;
/** The younger languages again: nothing is sold in the first five of each. Every line names the language of its shop. */
const TENTH = `
kn buying | ನಿನ್ನೆ ಎರಡು ಕೆಜಿ ಟೊಮೆಟೊ ತಗೊಂಡು ಹೋಗಿದ್ದೆ, ಅರ್ಧ ಕೆಟ್ಟಿತ್ತು | -
kn buying | ಎರಡು ಕವರ್ ಕೊಡಿ | -
kn buying | ಹತ್ತು ನಿಮಿಷದಲ್ಲಿ ಬರ್ತೀನಿ | -
kn buying | ಹೋದ ತಿಂಗಳು ಈರುಳ್ಳಿ ಇಪ್ಪತ್ತು ರೂಪಾಯಿ ಇತ್ತು | - | cheaper onion
kn buying | ಐನೂರಕ್ಕೆ ಚಿಲ್ಲರೆ ಇದೆಯಾ? | -
kn buying | ಟೊಮೆಟೊ ಎರಡು ಕೆಜಿ ಬೇಡ, ಮೂರು ಕೆಜಿ ಮಾಡಿ | want tomato 3
kn asked | ಪಕ್ಕದ ಅಂಗಡಿಯಲ್ಲಿ ಟೊಮೆಟೊ ಮೂವತ್ತು ರೂಪಾಯಿ | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
ml buying | ഇന്നലെ രണ്ട് കിലോ തക്കാളി വാങ്ങി, പകുതിയും ചീത്തയായിരുന്നു | -
ml buying | രണ്ട് കവർ തരുമോ? | -
ml buying | പത്ത് മിനിറ്റ് കഴിഞ്ഞ് വരാം | -
ml buying | കഴിഞ്ഞ മാസം സവാള ഇരുപത് രൂപയായിരുന്നു | - | cheaper onion
ml buying | അഞ്ഞൂറിന് ചില്ലറ ഉണ്ടോ? | -
ml buying | തക്കാളി രണ്ട് കിലോ വേണ്ട, മൂന്ന് കിലോ ആക്കൂ | want tomato 3
ml asked | അപ്പുറത്തെ കടയിൽ തക്കാളി മുപ്പത് രൂപയാണല്ലോ | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
mr buying | काल दोन किलो टोमॅटो नेले होते, अर्धे खराब निघाले | -
mr buying | दोन पिशव्या द्या | -
mr buying | दहा मिनिटांत येतो | -
mr buying | गेल्या महिन्यात कांदा वीस रुपये होता | - | cheaper onion
mr buying | पाचशेचे सुट्टे आहेत का? | -
mr buying | टोमॅटो दोन किलो नको, तीन किलो करा | want tomato 3
mr asked | शेजारच्या दुकानात टोमॅटो तीस रुपये आहे | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
gu buying | કાલે બે કિલો ટામેટાં લઈ ગયો હતો, અડધા ખરાબ નીકળ્યા | -
gu buying | બે થેલી આપજો | -
gu buying | દસ મિનિટમાં આવું છું | -
gu buying | ગયા મહિને ડુંગળી વીસ રૂપિયા હતી | - | cheaper onion
gu buying | પાંચસોના છૂટા છે? | -
gu buying | ટામેટાં બે કિલો નહીં, ત્રણ કિલો કરી દો | want tomato 3
gu asked | બાજુની દુકાનમાં ટામેટાં ત્રીસ રૂપિયા છે | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
bn buying | কাল দু কেজি টমেটো নিয়েছিলাম, অর্ধেক পচা ছিল | -
bn buying | দুটো ব্যাগ দিন | -
bn buying | দশ মিনিটের মধ্যে আসছি | -
bn buying | গত মাসে পেঁয়াজ কুড়ি টাকা ছিল | - | cheaper onion
bn buying | পাঁচশো টাকার খুচরো হবে? | -
bn buying | টমেটো দু কেজি না, তিন কেজি করুন | want tomato 3
bn asked | পাশের দোকানে টমেটো ত্রিশ টাকা | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
pa buying | ਕੱਲ੍ਹ ਦੋ ਕਿਲੋ ਟਮਾਟਰ ਲੈ ਕੇ ਗਿਆ ਸੀ, ਅੱਧੇ ਖ਼ਰਾਬ ਨਿਕਲੇ | -
pa buying | ਦੋ ਲਿਫ਼ਾਫ਼ੇ ਦੇ ਦਿਓ | -
pa buying | ਦਸ ਮਿੰਟਾਂ ਵਿੱਚ ਆਇਆ | -
pa buying | ਪਿਛਲੇ ਮਹੀਨੇ ਪਿਆਜ਼ ਵੀਹ ਰੁਪਏ ਸੀ | - | cheaper onion
pa buying | ਪੰਜ ਸੌ ਦੇ ਖੁੱਲ੍ਹੇ ਹੈਗੇ? | -
pa buying | ਟਮਾਟਰ ਦੋ ਕਿਲੋ ਨਹੀਂ, ਤਿੰਨ ਕਿਲੋ ਕਰ ਦਿਓ | want tomato 3
pa asked | ਨਾਲ ਵਾਲੀ ਦੁਕਾਨ ਤੇ ਟਮਾਟਰ ਤੀਹ ਰੁਪਏ ਨੇ | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
od buying | କାଲି ଦୁଇ କିଲୋ ଟମାଟୋ ନେଇଥିଲି, ଅଧା ପଚା ଥିଲା | -
od buying | ଦୁଇଟା ବ୍ୟାଗ ଦିଅ | -
od buying | ଦଶ ମିନିଟରେ ଆସୁଛି | -
od buying | ଗତ ମାସରେ ପିଆଜ କୋଡ଼ିଏ ଟଙ୍କା ଥିଲା | - | cheaper onion
od buying | ପାଞ୍ଚଶହ ଟଙ୍କାର ଖୁଚୁରା ହେବ କି? | -
od buying | ଟମାଟୋ ଦୁଇ କିଲୋ ନୁହେଁ, ତିନି କିଲୋ କରନ୍ତୁ | want tomato 3
od asked | ପାଖ ଦୋକାନରେ ଟମାଟୋ ତିରିଶ ଟଙ୍କା | price tomato 30 customer | cheaper tomato | price tomato 30 customer & cheaper tomato
`;
/** The same three thoughts in new words, in all eleven languages, to see whether the repair was real. */
const ELEVENTH = `
te buying | మొన్న తీసుకున్న కిలో వంకాయలు పాడైపోయాయి | -
te buying | క్యారెట్ అర కిలో వద్దు, కిలో ఇవ్వండి | want carrot 1
te buying | పోయిన వారం టమాటా పదిహేను రూపాయలే ఉండేది | - | cheaper tomato
hi buying | परसों जो एक किलो बैंगन लिए थे, सब सड़े हुए थे | -
hi buying | गाजर आधा किलो नहीं, एक किलो दे दो | want carrot 1
hi buying | पिछले हफ़्ते टमाटर पंद्रह रुपये थे | - | cheaper tomato
ta buying | முந்தாநேத்து வாங்குன ஒரு கிலோ கத்திரிக்காய் அழுகிப்போச்சு | -
ta buying | கேரட் அரை கிலோ வேண்டாம், ஒரு கிலோ குடுங்க | want carrot 1
ta buying | போன வாரம் தக்காளி பதினஞ்சு ரூபாய் தான் இருந்துச்சு | - | cheaper tomato
en buying | the kilo of brinjals I bought last week was rotten | -
en buying | carrots, not half a kilo, give me one kilo | want carrot 1
en buying | tomatoes were fifteen rupees last week | - | cheaper tomato
kn buying | ಮೊನ್ನೆ ತಗೊಂಡ ಒಂದು ಕೆಜಿ ಬದನೆಕಾಯಿ ಕೊಳೆತಿತ್ತು | -
kn buying | ಕ್ಯಾರೆಟ್ ಅರ್ಧ ಕೆಜಿ ಬೇಡ, ಒಂದು ಕೆಜಿ ಕೊಡಿ | want carrot 1
kn buying | ಹೋದ ವಾರ ಟೊಮೆಟೊ ಹದಿನೈದು ರೂಪಾಯಿ ಇತ್ತು | - | cheaper tomato
ml buying | മിനിഞ്ഞാന്ന് വാങ്ങിയ ഒരു കിലോ വഴുതനങ്ങ കേടായിരുന്നു | -
ml buying | കാരറ്റ് അര കിലോ വേണ്ട, ഒരു കിലോ തരൂ | want carrot 1
ml buying | കഴിഞ്ഞ ആഴ്ച തക്കാളി പതിനഞ്ച് രൂപയേ ഉണ്ടായിരുന്നുള്ളൂ | - | cheaper tomato
mr buying | परवा घेतलेली एक किलो वांगी सडकी निघाली | -
mr buying | गाजर अर्धा किलो नको, एक किलो द्या | want carrot 1
mr buying | गेल्या आठवड्यात टोमॅटो पंधरा रुपये होते | - | cheaper tomato
gu buying | પરમ દિવસે લીધેલા એક કિલો રીંગણ સડેલા હતા | -
gu buying | ગાજર અડધો કિલો નહીં, એક કિલો આપો | want carrot 1
gu buying | ગયા અઠવાડિયે ટામેટાં પંદર રૂપિયા હતા | - | cheaper tomato
bn buying | পরশু যে এক কেজি বেগুন নিলাম, সব পচা ছিল | -
bn buying | গাজর আধ কেজি না, এক কেজি দিন | want carrot 1
bn buying | গত সপ্তাহে টমেটো পনেরো টাকা ছিল | - | cheaper tomato
pa buying | ਪਰਸੋਂ ਇੱਕ ਕਿਲੋ ਬੈਂਗਣ ਲਏ ਸੀ, ਸਾਰੇ ਖ਼ਰਾਬ ਸੀ | -
pa buying | ਗਾਜਰ ਅੱਧਾ ਕਿਲੋ ਨਹੀਂ, ਇੱਕ ਕਿਲੋ ਦਿਓ | want carrot 1
pa buying | ਪਿਛਲੇ ਹਫ਼ਤੇ ਟਮਾਟਰ ਪੰਦਰਾਂ ਰੁਪਏ ਸੀ | - | cheaper tomato
od buying | ପଅରଦିନ ନେଇଥିବା ଏକ କିଲୋ ବାଇଗଣ ପଚା ଥିଲା | -
od buying | ଗାଜର ଅଧ କିଲୋ ନୁହେଁ, ଏକ କିଲୋ ଦିଅ | want carrot 1
od buying | ଗତ ସପ୍ତାହରେ ଟମାଟୋ ପନ୍ଦର ଟଙ୍କା ଥିଲା | - | cheaper tomato
`;
/** Five rupees off, a loss at that price, "forty a kilo?!", ten rupees off the bill, and no rupee less: written before anybody looked. */
const TWELFTH = `
te asked | ఐదు రూపాయలు తగ్గించండి | price tomato 35 customer | cheaper tomato
te offered | ముప్పై ఐదుకి ఇస్తే నాకు నష్టం | refuse
te asked | కిలో నలభైయా? చాలా ఎక్కువ చెప్తున్నారు | cheaper tomato
te paying | బిల్లులో పది రూపాయలు తగ్గించండి | round 105
te offered | ఐదు రూపాయలు తగ్గించడం కుదరదు | refuse
hi asked | पाँच रुपये कम कर दो भैया | price tomato 35 customer | cheaper tomato
hi offered | पैंतीस में तो मेरा नुकसान हो जाएगा | refuse
hi asked | चालीस रुपये किलो? बहुत ज़्यादा है | cheaper tomato
hi paying | बिल में दस रुपये कम कर दो | round 105
hi offered | पाँच रुपये कम नहीं हो पाएगा | refuse
ta asked | அஞ்சு ரூபாய் குறைச்சுக்கோங்க | price tomato 35 customer | cheaper tomato
ta offered | முப்பத்தஞ்சுக்கு குடுத்தா எனக்கு நஷ்டம் | refuse
ta asked | கிலோ நாப்பதா? ரொம்ப அதிகம் | cheaper tomato
ta paying | பில்லுல பத்து ரூபாய் குறைங்க | round 105
ta offered | அஞ்சு ரூபாய் குறைக்க முடியாது | refuse
en asked | knock five rupees off | price tomato 35 customer | cheaper tomato
en offered | at thirty-five I would make a loss | refuse
en asked | forty a kilo? that is far too much | cheaper tomato
en paying | take ten rupees off the bill | round 105
en offered | I can't take five rupees off | refuse
kn asked | ಐದು ರೂಪಾಯಿ ಕಡಿಮೆ ಮಾಡಿ | price tomato 35 customer | cheaper tomato
kn offered | ಮೂವತ್ತೈದಕ್ಕೆ ಕೊಟ್ಟರೆ ನನಗೆ ನಷ್ಟ | refuse
kn asked | ಕೆಜಿ ನಲವತ್ತಾ? ತುಂಬಾ ಜಾಸ್ತಿ ಆಯ್ತು | cheaper tomato
kn paying | ಬಿಲ್ಲಲ್ಲಿ ಹತ್ತು ರೂಪಾಯಿ ಕಡಿಮೆ ಮಾಡಿ | round 105
kn offered | ಐದು ರೂಪಾಯಿ ಕಡಿಮೆ ಮಾಡೋಕೆ ಆಗಲ್ಲ | refuse
ml asked | അഞ്ച് രൂപ കുറയ്ക്കൂ ചേട്ടാ | price tomato 35 customer | cheaper tomato
ml offered | മുപ്പത്തിയഞ്ചിന് കൊടുത്താൽ എനിക്ക് നഷ്ടമാണ് | refuse
ml asked | കിലോ നാൽപ്പതോ? വളരെ കൂടുതലാണ് | cheaper tomato
ml paying | ബില്ലിൽ പത്ത് രൂപ കുറയ്ക്കൂ | round 105
ml offered | അഞ്ച് രൂപ കുറയ്ക്കാൻ പറ്റില്ല | refuse
mr asked | पाच रुपये कमी करा | price tomato 35 customer | cheaper tomato
mr offered | पस्तीसला दिले तर माझं नुकसान होईल | refuse
mr asked | चाळीस रुपये किलो? फार जास्त आहे | cheaper tomato
mr paying | बिलात दहा रुपये कमी करा | round 105
mr offered | पाच रुपये कमी होणार नाहीत | refuse
gu asked | પાંચ રૂપિયા ઓછા કરો | price tomato 35 customer | cheaper tomato
gu offered | પાંત્રીસમાં આપું તો મને નુકસાન થાય | refuse
gu asked | ચાલીસ રૂપિયે કિલો? બહુ વધારે છે | cheaper tomato
gu paying | બિલમાં દસ રૂપિયા ઓછા કરો | round 105
gu offered | પાંચ રૂપિયા ઓછા નહીં થાય | refuse
bn asked | পাঁচ টাকা কম করুন | price tomato 35 customer | cheaper tomato
bn offered | পঁয়ত্রিশে দিলে আমার লোকসান হবে | refuse
bn asked | চল্লিশ টাকা কেজি? অনেক বেশি | cheaper tomato
bn paying | বিলে দশ টাকা কমিয়ে দিন | round 105
bn offered | পাঁচ টাকা কম হবে না | refuse
pa asked | ਪੰਜ ਰੁਪਏ ਘੱਟ ਕਰੋ ਜੀ | price tomato 35 customer | cheaper tomato
pa offered | ਪੈਂਤੀ ਵਿੱਚ ਤਾਂ ਮੇਰਾ ਨੁਕਸਾਨ ਹੋ ਜਾਊ | refuse
pa asked | ਚਾਲੀ ਰੁਪਏ ਕਿਲੋ? ਬਹੁਤ ਜ਼ਿਆਦਾ ਹੈ | cheaper tomato
pa paying | ਬਿੱਲ ਵਿੱਚੋਂ ਦਸ ਰੁਪਏ ਘਟਾ ਦਿਓ | round 105
pa offered | ਪੰਜ ਰੁਪਏ ਘੱਟ ਨਹੀਂ ਹੋਣੇ | refuse
od asked | ପାଞ୍ଚ ଟଙ୍କା କମ କରନ୍ତୁ | price tomato 35 customer | cheaper tomato
od offered | ପଇଁତିରିଶରେ ଦେଲେ ମୋର କ୍ଷତି ହେବ | refuse
od asked | କିଲୋ ଚାଳିଶ ଟଙ୍କା? ବହୁତ ଅଧିକ | cheaper tomato
od paying | ବିଲରେ ଦଶ ଟଙ୍କା କମ କରନ୍ତୁ | round 105
od offered | ପାଞ୍ଚ ଟଙ୍କା କମ ହେବ ନାହିଁ | refuse
`;
/** The same thoughts in new words, in all eleven languages, to see whether the repair was real. */
const THIRTEENTH = `
te offered | మూడు రూపాయలు తగ్గించి ఇవ్వండి | price tomato 37 customer
te offered | ఆ రేటుకి ఇస్తే నష్టపోతాను | refuse
te buying | ఉల్లిపాయ మీద ఐదు రూపాయలు తగ్గించండి | price onion 30 customer
hi offered | तीन रुपये कम करके दे दो | price tomato 37 customer
hi offered | इतने में दिया तो घाटा हो जाएगा | refuse
hi buying | प्याज़ पर पाँच रुपये कम कर दो | price onion 30 customer
ta offered | மூணு ரூபாய் குறைச்சு குடுங்க | price tomato 37 customer
ta offered | அந்த விலைக்கு குடுத்தா நஷ்டம் ஆயிடும் | refuse
ta buying | வெங்காயத்துல அஞ்சு ரூபாய் குறைங்க | price onion 30 customer
en offered | give me three rupees less | price tomato 37 customer
en offered | I would be selling at a loss | refuse
en buying | take five rupees off the onions | price onion 30 customer
kn offered | ಮೂರು ರೂಪಾಯಿ ಕಡಿಮೆ ಮಾಡಿ ಕೊಡಿ | price tomato 37 customer
kn offered | ಆ ಬೆಲೆಗೆ ಕೊಟ್ಟರೆ ನಷ್ಟ ಆಗುತ್ತೆ | refuse
kn buying | ಈರುಳ್ಳಿ ಮೇಲೆ ಐದು ರೂಪಾಯಿ ಕಡಿಮೆ ಮಾಡಿ | price onion 30 customer
ml offered | മൂന്ന് രൂപ കുറച്ച് തരൂ | price tomato 37 customer
ml offered | ആ വിലയ്ക്ക് തന്നാൽ നഷ്ടം വരും | refuse
ml buying | ഉള്ളിക്ക് അഞ്ച് രൂപ കുറയ്ക്കൂ | price onion 30 customer
mr offered | तीन रुपये कमी करून द्या | price tomato 37 customer
mr offered | त्या भावात दिलं तर तोटा होईल | refuse
mr buying | कांद्यावर पाच रुपये कमी करा | price onion 30 customer
gu offered | ત્રણ રૂપિયા ઓછા કરીને આપો | price tomato 37 customer
gu offered | એ ભાવે આપું તો ખોટ જાય | refuse
gu buying | ડુંગળીમાં પાંચ રૂપિયા ઓછા કરો | price onion 30 customer
bn offered | তিন টাকা কম করে দিন | price tomato 37 customer
bn offered | ওই দামে দিলে ক্ষতি হয়ে যাবে | refuse
bn buying | পেঁয়াজে পাঁচ টাকা কম করুন | price onion 30 customer
pa offered | ਤਿੰਨ ਰੁਪਏ ਘੱਟ ਕਰਕੇ ਦੇ ਦਿਓ | price tomato 37 customer
pa offered | ਇਸ ਭਾਅ ਵਿੱਚ ਤਾਂ ਘਾਟਾ ਪੈ ਜਾਊ | refuse
pa buying | ਪਿਆਜ਼ ਦੇ ਪੰਜ ਰੁਪਏ ਘਟਾ ਦਿਓ | price onion 30 customer
od offered | ତିନି ଟଙ୍କା କମ କରି ଦିଅ | price tomato 37 customer
od offered | ସେ ଦାମରେ ଦେଲେ କ୍ଷତି ହେବ | refuse
od buying | ପିଆଜରେ ପାଞ୍ଚ ଟଙ୍କା କମ କରନ୍ତୁ | price onion 30 customer
`;
/** One more: with two kilos on the bill, "one more kilo" makes three. And five traps where the same word only means "and". */
const FOURTEENTH = `
te buying | టమాటా ఇంకో కిలో వెయ్యండి | more tomato 1 | want tomato 3 | only tomato 3
te buying | ఉల్లిపాయలు ఇంకా అర కిలో ఇవ్వండి | more onion 0.5 | want onion 1.5 | only onion 1.5
te buying | మరో కిలో టమాటా కావాలి | more tomato 1 | want tomato 3 | only tomato 3
hi buying | टमाटर एक किलो और दे दो | more tomato 1 | want tomato 3 | only tomato 3
hi buying | आधा किलो प्याज़ और चाहिए | more onion 0.5 | want onion 1.5 | only onion 1.5
hi buying | और एक किलो टमाटर डाल दो | more tomato 1 | want tomato 3 | only tomato 3
ta buying | தக்காளி இன்னும் ஒரு கிலோ போடுங்க | more tomato 1 | want tomato 3 | only tomato 3
ta buying | இன்னொரு அரை கிலோ வெங்காயம் வேணும் | more onion 0.5 | want onion 1.5 | only onion 1.5
ta buying | கூட ஒரு கிலோ தக்காளி குடுங்க | more tomato 1 | want tomato 3 | only tomato 3
en buying | one more kilo of tomatoes | more tomato 1 | want tomato 3 | only tomato 3
en buying | give me another half kilo of onions | more onion 0.5 | want onion 1.5 | only onion 1.5
en buying | a kilo of tomatoes more, please | more tomato 1 | want tomato 3 | only tomato 3
kn buying | ಟೊಮೆಟೊ ಇನ್ನೊಂದು ಕೆಜಿ ಹಾಕಿ | more tomato 1 | want tomato 3 | only tomato 3
kn buying | ಈರುಳ್ಳಿ ಇನ್ನೂ ಅರ್ಧ ಕೆಜಿ ಕೊಡಿ | more onion 0.5 | want onion 1.5 | only onion 1.5
kn buying | ಮತ್ತೆ ಒಂದು ಕೆಜಿ ಟೊಮೆಟೊ ಬೇಕು | more tomato 1 | want tomato 3 | only tomato 3
ml buying | തക്കാളി ഒരു കിലോ കൂടി തരൂ | more tomato 1 | want tomato 3 | only tomato 3
ml buying | ഉള്ളി അര കിലോ കൂടെ വേണം | more onion 0.5 | want onion 1.5 | only onion 1.5
ml buying | ഇനി ഒരു കിലോ തക്കാളി കൂടി | more tomato 1 | want tomato 3 | only tomato 3
mr buying | टोमॅटो अजून एक किलो द्या | more tomato 1 | want tomato 3 | only tomato 3
mr buying | कांदे आणखी अर्धा किलो पाहिजेत | more onion 0.5 | want onion 1.5 | only onion 1.5
mr buying | अजून एक किलो टोमॅटो टाका | more tomato 1 | want tomato 3 | only tomato 3
gu buying | ટામેટાં હજુ એક કિલો આપો | more tomato 1 | want tomato 3 | only tomato 3
gu buying | ડુંગળી અડધો કિલો વધારે જોઈએ | more onion 0.5 | want onion 1.5 | only onion 1.5
gu buying | બીજા એક કિલો ટામેટાં નાખો | more tomato 1 | want tomato 3 | only tomato 3
bn buying | টমেটো আরও এক কেজি দিন | more tomato 1 | want tomato 3 | only tomato 3
bn buying | পেঁয়াজ আর আধ কেজি লাগবে | more onion 0.5 | want onion 1.5 | only onion 1.5
bn buying | আরেক কেজি টমেটো দিন | more tomato 1 | want tomato 3 | only tomato 3
pa buying | ਟਮਾਟਰ ਇੱਕ ਕਿਲੋ ਹੋਰ ਦੇ ਦਿਓ | more tomato 1 | want tomato 3 | only tomato 3
pa buying | ਪਿਆਜ਼ ਅੱਧਾ ਕਿਲੋ ਹੋਰ ਚਾਹੀਦਾ | more onion 0.5 | want onion 1.5 | only onion 1.5
pa buying | ਹੋਰ ਇੱਕ ਕਿਲੋ ਟਮਾਟਰ ਪਾ ਦਿਓ | more tomato 1 | want tomato 3 | only tomato 3
od buying | ଟମାଟୋ ଆଉ ଏକ କିଲୋ ଦିଅ | more tomato 1 | want tomato 3 | only tomato 3
od buying | ପିଆଜ ଆଉ ଅଧ କିଲୋ ଦରକାର | more onion 0.5 | want onion 1.5 | only onion 1.5
od buying | ଆଉ ଏକ କିଲୋ ଟମାଟୋ ପକାଅ | more tomato 1 | want tomato 3 | only tomato 3
te buying | మూడు కిలోల టమాటా ఇంకా రెండు కిలోల ఉల్లిపాయలు ఇవ్వండి | want tomato 3 & want onion 2
hi buying | तीन किलो टमाटर और दो किलो प्याज़ कर दो | want tomato 3 & want onion 2
kn buying | ಮೂರು ಕೆಜಿ ಟೊಮೆಟೊ ಮತ್ತೆ ಎರಡು ಕೆಜಿ ಈರುಳ್ಳಿ ಕೊಡಿ | want tomato 3 & want onion 2
bn buying | তিন কেজি টমেটো আর দুই কেজি পেঁয়াজ দিন | want tomato 3 & want onion 2
od buying | ତିନି କିଲୋ ଟମାଟୋ ଆଉ ଦୁଇ କିଲୋ ପିଆଜ ଦିଅ | want tomato 3 & want onion 2
`;
/** The same in new words, to see whether the repair was real; and where "and" sets an amount or brings something new. */
const FIFTEENTH = `
te buying | ఇంకా ఒక కిలో ఉల్లిపాయలు కూడా వేయండి | more onion 1 | want onion 2 | only onion 2
te buying | టమాటా ఇంకో రెండు కిలోలు ఇవ్వు | more tomato 2 | want tomato 4 | only tomato 4
hi buying | प्याज़ एक किलो और डाल दीजिए | more onion 1 | want onion 2 | only onion 2
hi buying | और दो किलो टमाटर चाहिए | more tomato 2 | want tomato 4 | only tomato 4
ta buying | வெங்காயம் இன்னும் ஒரு கிலோ வேணும் | more onion 1 | want onion 2 | only onion 2
ta buying | இன்னும் ரெண்டு கிலோ தக்காளி குடுங்க | more tomato 2 | want tomato 4 | only tomato 4
en buying | I need one more kilo of onions | more onion 1 | want onion 2 | only onion 2
en buying | two more kilos of tomatoes please | more tomato 2 | want tomato 4 | only tomato 4
kn buying | ಈರುಳ್ಳಿ ಇನ್ನೂ ಒಂದು ಕೆಜಿ ಬೇಕು | more onion 1 | want onion 2 | only onion 2
kn buying | ಮತ್ತೆ ಎರಡು ಕೆಜಿ ಟೊಮೆಟೊ ಕೊಡಿ | more tomato 2 | want tomato 4 | only tomato 4
ml buying | ഉള്ളി ഒരു കിലോ കൂടി വേണം | more onion 1 | want onion 2 | only onion 2
ml buying | രണ്ട് കിലോ തക്കാളി കൂടി ഇടൂ | more tomato 2 | want tomato 4 | only tomato 4
mr buying | आणखी एक किलो कांदे द्या | more onion 1 | want onion 2 | only onion 2
mr buying | टोमॅटो अजून दोन किलो पाहिजेत | more tomato 2 | want tomato 4 | only tomato 4
gu buying | હજુ એક કિલો ડુંગળી આપો | more onion 1 | want onion 2 | only onion 2
gu buying | ટામેટાં બે કિલો વધારે આપો | more tomato 2 | want tomato 4 | only tomato 4
bn buying | আর এক কেজি পেঁয়াজ দিন | more onion 1 | want onion 2 | only onion 2
bn buying | টমেটো আরও দুই কেজি লাগবে | more tomato 2 | want tomato 4 | only tomato 4
pa buying | ਇੱਕ ਕਿਲੋ ਪਿਆਜ਼ ਹੋਰ ਪਾ ਦਿਓ | more onion 1 | want onion 2 | only onion 2
pa buying | ਟਮਾਟਰ ਦੋ ਕਿਲੋ ਹੋਰ ਚਾਹੀਦੇ | more tomato 2 | want tomato 4 | only tomato 4
od buying | ପିଆଜ ଆଉ ଏକ କିଲୋ ଦରକାର | more onion 1 | want onion 2 | only onion 2
od buying | ଆଉ ଦୁଇ କିଲୋ ଟମାଟୋ ଦିଅ | more tomato 2 | want tomato 4 | only tomato 4
hi buying | और टमाटर तीन किलो कर दो | want tomato 3 | only tomato 3
te buying | ఇంకా టమాటా మూడు కిలోలు చేయండి | want tomato 3 | only tomato 3
hi buying | और गाजर एक किलो | want carrot 1 | more carrot 1
te asked | దయచేసి ఏదో ఒకటి తగ్గించండి | cheaper tomato
`;
/** Goods come in sacks and crates. How much is in one nobody has said: then nothing is written down, and nothing is sold. */
const SIXTEENTH = `
te empty | ఈరోజు పొద్దున ఒక బస్తా బంగాళదుంపలు వచ్చాయి | sacks potato 1
te empty | ఒక బస్తా ఉల్లిపాయలు వచ్చాయి, యాభై కిలోలు | stock onion 50
te empty | రెండు డబ్బాల టమాటా దిగింది | sacks tomato 2
hi empty | आज सुबह आलू की एक बोरी आ गई है | sacks potato 1
hi empty | प्याज़ की एक बोरी आई है, पचास किलो | stock onion 50
hi empty | टमाटर की दो पेटियाँ आई हैं | sacks tomato 2
ta empty | இன்னைக்கு காலைல ஒரு மூட்டை உருளைக்கிழங்கு வந்துச்சு | sacks potato 1
ta empty | ஒரு மூட்டை வெங்காயம் வந்துச்சு, அம்பது கிலோ | stock onion 50
ta empty | ரெண்டு பெட்டி தக்காளி வந்துச்சு | sacks tomato 2
en empty | a sack of potatoes came this morning | sacks potato 1
en empty | one sack of onions came, fifty kilos | stock onion 50
en empty | two crates of tomatoes came | sacks tomato 2
kn empty | ಇವತ್ತು ಬೆಳಿಗ್ಗೆ ಒಂದು ಚೀಲ ಆಲೂಗಡ್ಡೆ ಬಂತು | sacks potato 1
kn empty | ಒಂದು ಚೀಲ ಈರುಳ್ಳಿ ಬಂತು, ಐವತ್ತು ಕೆಜಿ | stock onion 50
kn empty | ಎರಡು ಬಾಕ್ಸ್ ಟೊಮೆಟೊ ಬಂತು | sacks tomato 2
ml empty | ഇന്ന് രാവിലെ ഒരു ചാക്ക് ഉരുളക്കിഴങ്ങ് വന്നു | sacks potato 1
ml empty | ഒരു ചാക്ക് ഉള്ളി വന്നു, അമ്പത് കിലോ | stock onion 50
ml empty | രണ്ട് പെട്ടി തക്കാളി വന്നു | sacks tomato 2
mr empty | आज सकाळी बटाट्याचं एक पोतं आलं | sacks potato 1
mr empty | कांद्याचं एक पोतं आलं, पन्नास किलो | stock onion 50
mr empty | टोमॅटोच्या दोन पेट्या आल्या | sacks tomato 2
gu empty | આજે સવારે બટાકાની એક ગુણ આવી | sacks potato 1
gu empty | ડુંગળીની એક ગુણ આવી, પચાસ કિલો | stock onion 50
gu empty | ટામેટાંની બે પેટી આવી | sacks tomato 2
bn empty | আজ সকালে এক বস্তা আলু এসেছে | sacks potato 1
bn empty | এক বস্তা পেঁয়াজ এসেছে, পঞ্চাশ কেজি | stock onion 50
bn empty | দুই পেটি টমেটো এসেছে | sacks tomato 2
pa empty | ਅੱਜ ਸਵੇਰੇ ਆਲੂਆਂ ਦੀ ਇੱਕ ਬੋਰੀ ਆਈ ਹੈ | sacks potato 1
pa empty | ਪਿਆਜ਼ ਦੀ ਇੱਕ ਬੋਰੀ ਆਈ, ਪੰਜਾਹ ਕਿਲੋ | stock onion 50
pa empty | ਟਮਾਟਰਾਂ ਦੀਆਂ ਦੋ ਪੇਟੀਆਂ ਆਈਆਂ | sacks tomato 2
od empty | ଆଜି ସକାଳେ ଗୋଟେ ବସ୍ତା ଆଳୁ ଆସିଛି | sacks potato 1
od empty | ଗୋଟେ ବସ୍ତା ପିଆଜ ଆସିଛି, ପଚାଶ କିଲୋ | stock onion 50
od empty | ଦୁଇ ପେଟି ଟମାଟୋ ଆସିଛି | sacks tomato 2
`;
/** The same in new words, to see whether the repair was real; and customers who want a whole sack. */
const SEVENTEENTH = `
te empty | ఉల్లిపాయల మూట ఒకటి దిగింది, నలభై కిలోలు | stock onion 40
hi empty | प्याज़ के दो कट्टे आए हैं | sacks onion 2
ta empty | தக்காளி ரெண்டு கூடை வந்துருக்கு | sacks tomato 2
en empty | three boxes of okra have come | sacks okra 3
kn empty | ಟೊಮೆಟೊ ಮೂರು ಕ್ರೇಟ್ ಬಂದಿದೆ | sacks tomato 3
ml empty | ഉള്ളി രണ്ട് ചാക്ക് വന്നിട്ടുണ്ട് | sacks onion 2
mr empty | बटाट्याच्या तीन पोती आल्या, एकशे वीस किलो | stock potato 120
gu empty | ડુંગળીની બે ગુણી આવી છે | sacks onion 2
bn empty | আলুর দুই বস্তা এসেছে, একশো কেজি | stock potato 100
pa empty | ਆਲੂ ਦੀਆਂ ਦੋ ਬੋਰੀਆਂ ਆਈਆਂ, ਸੌ ਕਿਲੋ | stock potato 100
od empty | ଆଳୁ ତିନି ବସ୍ତା ଆସିଲା | sacks potato 3
te buying | ఒక బస్తా ఉల్లిపాయలు కావాలి | -
hi buying | एक बोरी आलू चाहिए | -
en buying | I need a sack of onions | -
`;
/** Two sacks of potatoes have come, and Beram has asked how many kilos that is. All of it, or the weight of one sack; or something else altogether. */
const EIGHTEENTH = `
te sacks | మొత్తం వంద కిలోలు | stock potato 100
te sacks | ఒక్కో బస్తాలో యాభై కిలోలు | stock potato 100
te sacks | తొంభై | stock potato 90
te sacks | రెండు కిలోల టమాటా ఇవ్వండి | want tomato 2
hi sacks | कुल सौ किलो | stock potato 100
hi sacks | एक बोरी में पचास किलो | stock potato 100
hi sacks | पता नहीं, बाद में तौलूँगा | -
hi sacks | दो किलो टमाटर दीजिए | want tomato 2
ta sacks | மொத்தம் நூறு கிலோ | stock potato 100
ta sacks | ஒவ்வொரு மூட்டையிலும் அம்பது கிலோ | stock potato 100
ta sacks | தக்காளி என்ன விலை? | ask tomato
en sacks | a hundred kilos in all | stock potato 100
en sacks | fifty kilos in each sack | stock potato 100
en sacks | ninety | stock potato 90
en sacks | two kilos of tomatoes please | want tomato 2
kn sacks | ಒಟ್ಟು ನೂರು ಕೆಜಿ | stock potato 100
kn sacks | ಒಂದೊಂದು ಚೀಲದಲ್ಲಿ ಐವತ್ತು ಕೆಜಿ | stock potato 100
kn sacks | ಗೊತ್ತಿಲ್ಲ, ಆಮೇಲೆ ತೂಕ ಮಾಡ್ತೀನಿ | -
ml sacks | ആകെ നൂറ് കിലോ | stock potato 100
ml sacks | ഓരോ ചാക്കിലും അമ്പത് കിലോ | stock potato 100
ml sacks | തൊണ്ണൂറ് | stock potato 90
mr sacks | एकूण शंभर किलो | stock potato 100
mr sacks | एका पोत्यात पन्नास किलो | stock potato 100
mr sacks | टोमॅटो कितीला? | ask tomato
gu sacks | કુલ સો કિલો | stock potato 100
gu sacks | એક ગુણમાં પચાસ કિલો | stock potato 100
gu sacks | ખબર નથી, પછી તોલીશ | -
bn sacks | মোট একশো কেজি | stock potato 100
bn sacks | এক বস্তায় পঞ্চাশ কেজি | stock potato 100
bn sacks | নব্বই | stock potato 90
pa sacks | ਕੁੱਲ ਸੌ ਕਿਲੋ | stock potato 100
pa sacks | ਇੱਕ ਬੋਰੀ ਵਿੱਚ ਪੰਜਾਹ ਕਿਲੋ | stock potato 100
pa sacks | ਟਮਾਟਰ ਕੀ ਭਾਅ? | ask tomato
od sacks | ମୋଟ ଶହେ କିଲୋ | stock potato 100
od sacks | ଗୋଟେ ବସ୍ତାରେ ପଚାଶ କିଲୋ | stock potato 100
od sacks | ଜାଣିନି, ପରେ ଓଜନ କରିବି | -
`;
/** The same again in new words, to see whether the repair was real. */
const NINETEENTH = `
te empty | రెండు బుట్టల టమాటాలు తెచ్చాను | sacks tomato 2
te sacks | ఒక్కోటి నలభై | stock potato 80
te sacks | అంతా కలిపి నూట ఇరవై కిలోలు | stock potato 120
hi empty | सुबह मंडी से प्याज़ की तीन बोरियाँ लाया | sacks onion 3
hi sacks | हर बोरी चालीस किलो की है | stock potato 80
hi sacks | अस्सी | stock potato 80
hi sacks | एक किलो प्याज़ देना | want onion 1
ta empty | காலைல மூணு மூட்டை வெங்காயம் இறங்கிச்சு | sacks onion 3
ta sacks | ஒரு மூட்டைக்கு நாப்பது கிலோ | stock potato 80
ta sacks | ரெண்டு கிலோ வெங்காயம் குடுங்க | want onion 2
en empty | we got four crates of tomatoes today | sacks tomato 4
en sacks | forty each | stock potato 80
en sacks | two sacks, ninety kilos together | stock potato 90
kn empty | ಮೂರು ಚೀಲ ಈರುಳ್ಳಿ ತಂದಿದ್ದೀನಿ | sacks onion 3
kn sacks | ಪ್ರತಿ ಚೀಲ ನಲವತ್ತು ಕೆಜಿ | stock potato 80
ml empty | മൂന്ന് ചാക്ക് ഉള്ളി കൊണ്ടുവന്നു | sacks onion 3
ml sacks | രണ്ടും കൂടി എൺപത് കിലോ | stock potato 80
mr empty | कांद्याच्या तीन गोण्या आल्या | sacks onion 3
mr sacks | प्रत्येकी चाळीस किलो | stock potato 80
gu empty | ડુંગળીની ત્રણ બોરી લાવ્યો | sacks onion 3
gu sacks | દરેકમાં ચાલીસ કિલો | stock potato 80
bn empty | তিন বস্তা পেঁয়াজ এনেছি | sacks onion 3
bn sacks | প্রতি বস্তায় চল্লিশ কেজি | stock potato 80
pa empty | ਪਿਆਜ਼ ਦੀਆਂ ਤਿੰਨ ਬੋਰੀਆਂ ਲਿਆਂਦੀਆਂ | sacks onion 3
pa sacks | ਹਰ ਬੋਰੀ ਚਾਲੀ ਕਿਲੋ ਦੀ | stock potato 80
od empty | ତିନି ବସ୍ତା ପିଆଜ ଆଣିଛି | sacks onion 3
od sacks | ଦୁଇଟା ମିଶି ଅଶୀ କିଲୋ | stock potato 80
`;
/** Goods come in, told as owners tell it: sacks with a price, a rate behind, a total, a half sentence. cost is what one unit cost; sacks: so many, and what one of them cost. Written before anybody looked. */
const TWENTIETH = `
te empty | రెండు బస్తాల బంగాళదుంపలు వచ్చాయి, బస్తా ఎనిమిది వందలు | sacks potato 2 800
te empty | ఉల్లిపాయలు ఒక బస్తా తెచ్చాను పన్నెండు వందలకి | sacks onion 1 1200
te empty | టమాటా ముప్పై కిలోలు కొన్నాను కిలో పద్దెనిమిది | stock tomato 30 18
te empty | మార్కెట్ నుంచి పది కిలోల బెండకాయలు తెచ్చాను, మూడు వందలు అయింది | stock okra 10 30
hi empty | आलू की दो बोरियाँ आईं, एक बोरी आठ सौ की | sacks potato 2 800
hi empty | प्याज़ की एक बोरी लाया बारह सौ में | sacks onion 1 1200
hi empty | मंडी से तीस किलो टमाटर लाया अठारह रुपये के भाव | stock tomato 30 18
hi empty | दस किलो भिंडी खरीदी तीन सौ में | stock okra 10 30
ta empty | ரெண்டு மூட்டை உருளைக்கிழங்கு வந்துச்சு, ஒரு மூட்டை எண்ணூறு ரூபாய் | sacks potato 2 800
ta empty | முப்பது கிலோ தக்காளி வாங்கினேன் கிலோ பதினெட்டு | stock tomato 30 18
en empty | two sacks of potatoes came, eight hundred a sack | sacks potato 2 800
en empty | I got a sack of onions for twelve hundred rupees | sacks onion 1 1200
en empty | bought thirty kilos of tomatoes from the market at eighteen | stock tomato 30 18
en empty | ten kilos of okra came, paid three hundred for it | stock okra 10 30
en empty | three crates of tomatoes came at 500 each | sacks tomato 3 500
en empty | got 15 kilos of carrots, cost me 40 a kilo | stock carrot 15 40
kn empty | ಎರಡು ಚೀಲ ಆಲೂಗಡ್ಡೆ ಬಂತು, ಚೀಲ ಎಂಟು ನೂರು ರೂಪಾಯಿ | sacks potato 2 800
kn empty | ಮೂವತ್ತು ಕೆಜಿ ಟೊಮೆಟೊ ತಂದಿದ್ದೀನಿ ಕೆಜಿ ಹದಿನೆಂಟು ರೂಪಾಯಿ | stock tomato 30 18
ml empty | രണ്ട് ചാക്ക് ഉരുളക്കിഴങ്ങ് വന്നു, ചാക്കിന് എണ്ണൂറ് രൂപ | sacks potato 2 800
ml empty | മുപ്പത് കിലോ തക്കാളി കൊണ്ടുവന്നു കിലോ പതിനെട്ട് രൂപ | stock tomato 30 18
mr empty | बटाट्याची दोन पोती आली, एक पोतं आठशे रुपये | sacks potato 2 800
mr empty | तीस किलो टोमॅटो आणले अठरा रुपये किलोने | stock tomato 30 18
gu empty | બટાકાની બે ગુણ આવી, એક ગુણ આઠસો રૂપિયા | sacks potato 2 800
gu empty | ત્રીસ કિલો ટામેટાં લાવ્યો અઢાર રૂપિયે કિલો | stock tomato 30 18
bn empty | দুই বস্তা আলু এসেছে, এক বস্তা আটশো টাকা | sacks potato 2 800
bn empty | ত্রিশ কেজি টমেটো এনেছি আঠারো টাকা কেজি | stock tomato 30 18
pa empty | ਆਲੂਆਂ ਦੀਆਂ ਦੋ ਬੋਰੀਆਂ ਆਈਆਂ, ਇੱਕ ਬੋਰੀ ਅੱਠ ਸੌ ਰੁਪਏ | sacks potato 2 800
pa empty | ਤੀਹ ਕਿਲੋ ਟਮਾਟਰ ਲਿਆਂਦੇ ਅਠਾਰਾਂ ਰੁਪਏ ਕਿਲੋ | stock tomato 30 18
od empty | ଦୁଇ ବସ୍ତା ଆଳୁ ଆସିଛି, ଗୋଟେ ବସ୍ତା ଆଠଶହ ଟଙ୍କା | sacks potato 2 800
od empty | ତିରିଶ କିଲୋ ଟମାଟୋ ଆଣିଛି ଅଠର ଟଙ୍କା କିଲୋ | stock tomato 30 18
`;
/** To be spoken in a loud shop, see sim/spoken.js: goods come in, big numbers, wishes without an amount ("-": Beram asks). */
const TWENTYFIRST = `
te empty | ఇరవై కిలోల టమాటాలు తెచ్చాను, కిలో ఇరవై ఐదు రూపాయలు | stock tomato 20 25
te empty | ఉల్లిపాయలు ఒక బస్తా తెచ్చాను పన్నెండు వందలకి | sacks onion 1 1200
te empty | యాభై చొక్కాలు తెచ్చాను, ఒక్కోటి మూడు వందలు | new చొక్కాలు 50 300
te empty | కొన్ని టమోటాలు ఇవ్వండి | -
te empty | పది కిలోల బెండకాయలు కొన్నాను, మొత్తం ఐదొందలు | stock okra 10 50
te empty | ముప్పై కిలోల బంగాళదుంపలు వచ్చాయి, కిలో పద్దెనిమిది రూపాయలు | stock potato 30 18
te empty | రెండు బస్తాల బంగాళదుంపలు వచ్చాయి, బస్తా ఎనిమిది వందలు | sacks potato 2 800
te empty | నాకు కొంచెం ఉల్లిపాయలు కావాలి | -
te empty | పది గొడుగులు వచ్చాయి, ఒక్కోటి నూట యాభై రూపాయలు | new గొడుగులు 10 150
te empty | పదిహేను కిలోల క్యారెట్ తెచ్చాను, కిలో నలభై రూపాయలు | stock carrot 15 40
hi empty | बीस किलो टमाटर लाया, पच्चीस रुपये किलो | stock tomato 20 25
hi empty | प्याज़ की एक बोरी लाया बारह सौ रुपये में | sacks onion 1 1200
hi empty | पचास शर्ट आई हैं, हर एक तीन सौ रुपये की | new शर्ट 50 300
hi empty | भैया, थोड़े टमाटर दे दो | -
hi empty | दस किलो भिंडी खरीदी, कुल पाँच सौ रुपये | stock okra 10 50
hi empty | तीस किलो आलू आए, अठारह रुपये किलो | stock potato 30 18
hi empty | आलू की दो बोरियाँ आईं, एक बोरी आठ सौ रुपये | sacks potato 2 800
hi empty | मुझे कुछ प्याज़ चाहिए | -
hi empty | दस छाते लाया, डेढ़ सौ रुपये का एक | new छाते 10 150
hi empty | पंद्रह किलो गाजर लाया, चालीस रुपये किलो | stock carrot 15 40
ta empty | இருபது கிலோ தக்காளி வாங்கினேன், கிலோ இருபத்தஞ்சு ரூபாய் | stock tomato 20 25
ta empty | ஒரு மூட்டை வெங்காயம் வந்துச்சு, ஆயிரத்து இருநூறு ரூபாய் | sacks onion 1 1200
ta empty | அம்பது சட்டைகள் வந்துச்சு, ஒவ்வொன்னும் முந்நூறு ரூபாய் | new சட்டைகள் 50 300
ta empty | கொஞ்சம் தக்காளி குடுங்க | -
ta empty | பத்து கிலோ வெண்டைக்காய் வாங்கினேன், மொத்தம் ஐநூறு ரூபாய் | stock okra 10 50
ta empty | முப்பது கிலோ உருளைக்கிழங்கு வந்துச்சு, கிலோ பதினெட்டு ரூபாய் | stock potato 30 18
ta empty | ரெண்டு மூட்டை உருளைக்கிழங்கு வந்துச்சு, ஒரு மூட்டை எண்ணூறு ரூபாய் | sacks potato 2 800
ta empty | எனக்கு கொஞ்சம் வெங்காயம் வேணும் | -
ta empty | பத்து குடைகள் வந்துச்சு, ஒவ்வொன்னும் நூத்தி அம்பது ரூபாய் | new குடைகள் 10 150
ta empty | பதினஞ்சு கிலோ கேரட் வாங்கினேன், கிலோ நாப்பது ரூபாய் | stock carrot 15 40
en empty | I got twenty kilos of tomatoes worth twenty five rupees | stock tomato 20 25
en empty | I got a sack of onions for twelve hundred rupees | sacks onion 1 1200
en empty | I got fifty shirts at three hundred rupees each | new shirts 50 300
en empty | some tomatoes please | -
en empty | we bought ten kilos of okra, five hundred rupees in total | stock okra 10 50
en empty | thirty kilos of potatoes came at eighteen rupees a kilo | stock potato 30 18
en empty | two sacks of potatoes came, eight hundred rupees a sack | sacks potato 2 800
en empty | I need some onions | -
en empty | ten umbrellas came, one hundred and fifty rupees each | new umbrellas 10 150
en empty | fifteen kilos of carrots came, forty rupees a kilo | stock carrot 15 40
`;
/** The code stands on the screen. Somebody has paid, somebody says that it has come, or that it has not. 26 December 2026, 10:20 pm. */
const TWENTYSECOND = `
te paying | డబ్బులు పడ్డాయి | paid phone
te paying | కట్టేశాను చూడండి | paid phone
te paying | పే చేశాను | paid phone
te paying | వచ్చేసింది | paid phone
te paying | ఇంకా రాలేదు | -
hi paying | मिल गए पैसे | paid phone
hi paying | कर दिया है, देख लो | paid phone
hi paying | आ गया | paid phone
hi paying | अभी नहीं आया | -
ta paying | பணம் ஏறிடுச்சு | paid phone
ta paying | பே பண்ணிட்டேன் | paid phone
ta paying | வந்துடுச்சு | paid phone
ta paying | இன்னும் வரல | -
kn paying | ದುಡ್ಡು ಬಂತು | paid phone
kn paying | ಪೇ ಮಾಡಿದೆ ನೋಡಿ | paid phone
kn paying | ಬಂತು | paid phone
kn paying | ಇನ್ನೂ ಬಂದಿಲ್ಲ | -
ml paying | പൈസ കയറി | paid phone
ml paying | പേ ചെയ്തു | paid phone
ml paying | വന്നു | paid phone
ml paying | ഇതുവരെ വന്നില്ല | -
mr paying | पैसे जमा झाले | paid phone
mr paying | पे केलं बघा | paid phone
mr paying | आले | paid phone
mr paying | अजून नाही आले | -
gu paying | પૈસા આવી ગયા | paid phone
gu paying | પે કરી દીધું જુઓ | paid phone
gu paying | આવી ગયા | paid phone
gu paying | હજુ નથી આવ્યા | -
bn paying | টাকা ঢুকেছে | paid phone
bn paying | পে করে দিয়েছি দেখুন | paid phone
bn paying | এসে গেছে | paid phone
bn paying | এখনও আসেনি | -
pa paying | ਪੈਸੇ ਆ ਗਏ ਜੀ | paid phone
pa paying | ਪੇ ਕਰ ਦਿੱਤਾ ਵੇਖ ਲਓ | paid phone
pa paying | ਆ ਗਏ | paid phone
pa paying | ਅਜੇ ਨਹੀਂ ਆਏ | -
od paying | ଟଙ୍କା ଆସିଗଲା | paid phone
od paying | ପେ କରିଦେଲି ଦେଖନ୍ତୁ | paid phone
od paying | ଆସିଗଲା | paid phone
od paying | ଏପର୍ଯ୍ୟନ୍ତ ଆସିନାହିଁ | -
en paying | the money has come | paid phone
en paying | got it, thanks | paid phone
en paying | I have paid | paid phone
en paying | it says payment successful | paid phone
en paying | it has not come yet | -
`;
/** The same moment in new words, and what else can come: a son, the power, the evening. */
const TWENTYTHIRD = `
te paying | అమౌంట్ వచ్చేసిందండి | paid phone
te paying | మా అబ్బాయి వచ్చాడు | -
te paying | కరెంట్ వచ్చింది | -
te paying | స్కాన్ చేసి పంపించేశా | paid phone
te paying | పడలేదు ఇంకా | -
hi paying | पेमेंट सक्सेसफुल हो गया | paid phone
hi paying | मेरा बेटा आ गया | -
hi paying | बिजली आ गई | -
hi paying | पैसे कट गए हैं मेरे | paid phone
hi paying | दुकान पे आया हूँ | -
ta paying | காசு வந்துடுச்சுங்க | paid cash | paid phone
ta paying | பையன் வந்துட்டான் | -
ta paying | முடிஞ்சுது, பாருங்க | paid phone | -
kn paying | ಅಮೌಂಟ್ ಬಂದಿದೆ | paid phone
kn paying | ಮಗ ಬಂದ | -
ml paying | ക്യാഷ് കിട്ടി | paid cash
ml paying | മോൻ വന്നു | -
mr paying | झालं पेमेंट | paid phone
mr paying | मुलगा आला | -
gu paying | પેમેન્ટ થઈ ગયું | paid phone
gu paying | દીકરો આવી ગયો | -
bn paying | পেমেন্ট হয়ে গেছে | paid phone
bn paying | ছেলে এসে গেছে | -
pa paying | ਪੇਮੈਂਟ ਹੋ ਗਈ | paid phone
pa paying | ਮੁੰਡਾ ਆ ਗਿਆ | -
od paying | ପେମେଣ୍ଟ ହୋଇଗଲା | paid phone
od paying | ପୁଅ ଆସିଗଲା | -
en paying | money received, thank you | paid phone
en paying | my son has come | -
en paying | has it come? | -
en paying | the power has come back | -
en paying | okay, done | paid phone | -
`;
/** Goods come in, in the seven languages that joined on 26 December: to be spoken in shop noise. Written on 27 December 2026, shortly after midnight, before anybody had looked. */
const TWENTYFOURTH = `
kn empty | ಇಪ್ಪತ್ತು ಕೆಜಿ ಟೊಮೆಟೊ ತಗೊಂಡು ಬಂದೆ, ಕೆಜಿಗೆ ಇಪ್ಪತ್ತೈದು ರೂಪಾಯಿ | stock tomato 20 25
kn empty | ಈರುಳ್ಳಿ ಒಂದು ಚೀಲ ಬಂತು, ಸಾವಿರದ ಇನ್ನೂರು ರೂಪಾಯಿ | sacks onion 1 1200
kn empty | ಐವತ್ತು ಶರ್ಟ್ ಬಂದಿವೆ, ಒಂದೊಂದು ಮುನ್ನೂರು ರೂಪಾಯಿ | new ಶರ್ಟ್ 50 300
kn empty | ಹತ್ತು ಕೆಜಿ ಬೆಂಡೆಕಾಯಿ ತಗೊಂಡೆ, ಒಟ್ಟು ಐನೂರು ರೂಪಾಯಿ | stock okra 10 50
kn empty | ಹತ್ತು ಛತ್ರಿ ಬಂದಿವೆ, ಒಂದಕ್ಕೆ ನೂರ ಐವತ್ತು ರೂಪಾಯಿ | new ಛತ್ರಿ 10 150
kn empty | ಸ್ವಲ್ಪ ಟೊಮೆಟೊ ಕೊಡಿ | -
ml empty | ഇരുപത് കിലോ തക്കാളി വാങ്ങി, കിലോയ്ക്ക് ഇരുപത്തഞ്ച് രൂപ | stock tomato 20 25
ml empty | ഒരു ചാക്ക് സവാള വന്നു, ആയിരത്തി ഇരുന്നൂറ് രൂപ | sacks onion 1 1200
ml empty | അമ്പത് ഷർട്ട് വന്നു, ഓരോന്നിനും മുന്നൂറ് രൂപ | new ഷർട്ട് 50 300
ml empty | പത്ത് കിലോ വെണ്ടയ്ക്ക വാങ്ങി, മൊത്തം അഞ്ഞൂറ് രൂപ | stock okra 10 50
ml empty | പത്ത് കുട വന്നു, ഒന്നിന് നൂറ്റമ്പത് രൂപ | new കുട 10 150
ml empty | കുറച്ച് തക്കാളി തരൂ | -
mr empty | वीस किलो टोमॅटो आणले, पंचवीस रुपये किलो | stock tomato 20 25
mr empty | कांद्याचं एक पोतं आलं, बाराशे रुपयांना | sacks onion 1 1200
mr empty | पन्नास शर्ट आले, प्रत्येकी तीनशे रुपये | new शर्ट 50 300
mr empty | दहा किलो भेंडी घेतली, एकूण पाचशे रुपये | stock okra 10 50
mr empty | दहा छत्र्या आल्या, एक दीडशे रुपयांना | new छत्र्या 10 150
mr empty | थोडे टोमॅटो द्या | -
gu empty | વીસ કિલો ટામેટાં લાવ્યો, પચીસ રૂપિયે કિલો | stock tomato 20 25
gu empty | ડુંગળીની એક બોરી આવી, બારસો રૂપિયાની | sacks onion 1 1200
gu empty | પચાસ શર્ટ આવ્યા, દરેક ત્રણસો રૂપિયાનો | new શર્ટ 50 300
gu empty | દસ કિલો ભીંડા લીધા, કુલ પાંચસો રૂપિયા | stock okra 10 50
gu empty | દસ છત્રી આવી, એક દોઢસો રૂપિયાની | new છત્રી 10 150
gu empty | થોડાં ટામેટાં આપો | -
bn empty | কুড়ি কেজি টমেটো এনেছি, পঁচিশ টাকা কেজি | stock tomato 20 25
bn empty | এক বস্তা পেঁয়াজ এনেছি বারোশো টাকায় | sacks onion 1 1200
bn empty | পঞ্চাশটা শার্ট এসেছে, প্রতিটা তিনশো টাকা | new শার্ট 50 300
bn empty | দশ কেজি ঢেঁড়স কিনেছি, মোট পাঁচশো টাকা | stock okra 10 50
bn empty | দশটা ছাতা এসেছে, একেকটা দেড়শো টাকা | new ছাতা 10 150
bn empty | কিছু টমেটো দিন | -
pa empty | ਵੀਹ ਕਿਲੋ ਟਮਾਟਰ ਲਿਆਇਆ, ਪੱਚੀ ਰੁਪਏ ਕਿਲੋ | stock tomato 20 25
pa empty | ਪਿਆਜ਼ ਦੀ ਇੱਕ ਬੋਰੀ ਆਈ ਬਾਰਾਂ ਸੌ ਰੁਪਏ ਦੀ | sacks onion 1 1200
pa empty | ਪੰਜਾਹ ਕਮੀਜ਼ਾਂ ਆਈਆਂ, ਹਰ ਇੱਕ ਤਿੰਨ ਸੌ ਰੁਪਏ ਦੀ | new ਕਮੀਜ਼ਾਂ 50 300
pa empty | ਦਸ ਕਿਲੋ ਭਿੰਡੀ ਖਰੀਦੀ, ਕੁੱਲ ਪੰਜ ਸੌ ਰੁਪਏ | stock okra 10 50
pa empty | ਦਸ ਛਤਰੀਆਂ ਆਈਆਂ, ਡੇਢ ਸੌ ਰੁਪਏ ਦੀ ਇੱਕ | new ਛਤਰੀਆਂ 10 150
pa empty | ਥੋੜ੍ਹੇ ਟਮਾਟਰ ਦਿਓ | -
od empty | କୋଡ଼ିଏ କିଲୋ ଟମାଟୋ ଆଣିଲି, କିଲୋ ପଚିଶ ଟଙ୍କା | stock tomato 20 25
od empty | ପିଆଜ ଗୋଟିଏ ବସ୍ତା ଆସିଲା, ବାରଶହ ଟଙ୍କା | sacks onion 1 1200
od empty | ପଚାଶଟି ସାର୍ଟ ଆସିଲା, ଗୋଟିକୁ ତିନିଶହ ଟଙ୍କା | new ସାର୍ଟ 50 300
od empty | ଦଶ କିଲୋ ଭେଣ୍ଡି କିଣିଲି, ମୋଟ ପାଞ୍ଚଶହ ଟଙ୍କା | stock okra 10 50
od empty | ଦଶଟି ଛତା ଆସିଲା, ଗୋଟିକୁ ଶହେ ପଚାଶ ଟଙ୍କା | new ଛତା 10 150
od empty | କିଛି ଟମାଟୋ ଦିଅନ୍ତୁ | -
`;
/** I bought, I took, I brought: twenty kilos of it are a delivery, two are an order. Written on 27 December 2026, shortly after midnight, before anybody had looked. */
const TWENTYFIFTH = `
kn empty | ಮೂವತ್ತು ಕೆಜಿ ಆಲೂಗಡ್ಡೆ ಖರೀದಿ ಮಾಡಿದೆ, ಕೆಜಿ ಹದಿನೆಂಟು | stock potato 30 18
kn empty | ಇಪ್ಪತ್ತು ಟವೆಲ್ ತಂದೆ, ಒಂದಕ್ಕೆ ನೂರೈವತ್ತು | new ಟವೆಲ್ 20 150
kn empty | ಎರಡು ಕೆಜಿ ಟೊಮೆಟೊ ತಗೊಂಡೆ | want tomato 2
ml empty | മുപ്പത് കിലോ ഉരുളക്കിഴങ്ങ് വാങ്ങിച്ചു, കിലോ പതിനെട്ട് രൂപ | stock potato 30 18
ml empty | ഇരുപത് തോർത്ത് മേടിച്ചു, ഒന്നിന് നൂറ്റിയിരുപത് രൂപ | new തോർത്ത് 20 120
ml empty | രണ്ട് കിലോ തക്കാളി എടുത്തു | want tomato 2
mr empty | तीस किलो बटाटे विकत घेतले, अठरा रुपये किलो | stock potato 30 18
mr empty | वीस टॉवेल आणले, प्रत्येकी अडीचशे | new टॉवेल 20 250
mr empty | दोन किलो टोमॅटो घेतले | want tomato 2
gu empty | ત્રીસ કિલો બટાકા ખરીદ્યા, અઢાર રૂપિયે કિલો | stock potato 30 18
gu empty | વીસ ટુવાલ લાવ્યો, એક અઢીસોનો | new ટુવાલ 20 250
gu empty | બે કિલો ટામેટાં લીધા | want tomato 2
bn empty | ত্রিশ কেজি আলু কিনলাম আঠারো টাকা করে | stock potato 30 18
bn empty | কুড়িটা গামছা কিনেছি, প্রতিটা আড়াইশো টাকা | new গামছা 20 250
bn empty | দু কেজি টমেটো নিলাম | want tomato 2
pa empty | ਤੀਹ ਕਿਲੋ ਆਲੂ ਖਰੀਦੇ, ਅਠਾਰਾਂ ਰੁਪਏ ਕਿਲੋ | stock potato 30 18
pa empty | ਵੀਹ ਤੌਲੀਏ ਲਿਆਂਦੇ, ਇੱਕ ਢਾਈ ਸੌ ਦਾ | new ਤੌਲੀਏ 20 250
pa empty | ਦੋ ਕਿਲੋ ਟਮਾਟਰ ਲਏ | want tomato 2
od empty | ତିରିଶ କିଲୋ ଆଳୁ କିଣିଲି, କିଲୋ ଅଠର ଟଙ୍କା | stock potato 30 18
od empty | କୋଡ଼ିଏଟା ଗାମୁଛା ଆଣିଲି, ଗୋଟିକୁ ଅଢ଼େଇଶହ ଟଙ୍କା | new ଗାମୁଛା 20 250
od empty | ଦୁଇ କିଲୋ ଟମାଟୋ ନେଲି | want tomato 2
te empty | ముప్పై కిలోల బంగాళాదుంపలు తీసుకున్నాను, కిలో పద్దెనిమిది | stock potato 30 18
te empty | రెండు కిలోల టమాటా తీసుకున్నాను | want tomato 2
hi empty | तीस किलो आलू लिया, अठारह रुपये किलो | stock potato 30 18
hi empty | दो किलो टमाटर लिया | want tomato 2
ta empty | முப்பது கிலோ உருளைக்கிழங்கு எடுத்தேன், கிலோ பதினெட்டு ரூபாய் | stock potato 30 18
ta empty | ரெண்டு கிலோ தக்காளி எடுத்தேன் | want tomato 2
en empty | I took thirty kilos of potatoes at eighteen a kilo | stock potato 30 18
en empty | I took two kilos of tomatoes | want tomato 2
mr buying | दीडशे द्या, बस | -
gu buying | એ તો ગઈ કાલે લીધા હતા | -
hi buying | कल तो पचास में लिया था | -
`;
/** "Sir", "madam", "give!", "leave it", "finished", "has come": the small words of every day. Written on 27 December 2026, shortly after 1 am, after an examiner had shown that "sir" was a four in Tamil; Beram had not seen these sentences. */
const TWENTYSIXTH = `
ta asked | வெங்காயம் எவ்வளவு சார்? | ask onion
ta asked | ரெண்டு கிலோ குடுங்க சார் | want tomato 2
ta asked | சார், முப்பத்தஞ்சுக்கு குடுங்க | price tomato 35 customer
ta buying | வெங்காயம் விட்டுடுங்க சார் | drop onion
ta buying | போதுங்க, பில் போடுங்க | code
ta buying | மேடம், ஒரு கிலோ கேரட் குடுங்க | want carrot 1
ta empty | வெள்ளரிக்காய் தீர்ந்துபோச்சு | out cucumber
ta empty | கேரட் எல்லாம் போயிடுச்சு சார் | out carrot
kn asked | ಎರಡು ಕಿಲೋ ಕೊಡು | want tomato 2
kn asked | ಮೂವತ್ತೈದಕ್ಕೆ ಕೊಡು ಸಾರ್ | price tomato 35 customer
kn buying | ಈರುಳ್ಳಿ ಬಿಲ್ಲಿಂದ ತೆಗೆದುಬಿಡಿ | drop onion
kn buying | ನಿಮ್ ಅಂಗಡಿ ಚೆನ್ನಾಗಿದೆ | -
kn buying | ಕೈಲಿ ಹಿಡಿಯೋಕೆ ಆಗಲ್ಲ, ಒಂದು ಬ್ಯಾಗ್ ಕೊಡು | -
kn empty | ಎಲೆಕೋಸು ಮುಗೀತು, ಒಂದೂ ಇಲ್ಲ | out cabbage
mr empty | कांदा संपलाय | out onion
mr empty | आज सकाळी बटाटे आलेत, तीस किलो | stock potato 30
mr empty | केळी आलीत, दोन पेट्या | sacks banana 2
mr buying | अर्धा किलो बटाटाही द्या | want potato 0.5
mr buying | पाचशेच्या नोटेचे चिल्लर आहेत का साहेब? | -
mr buying | कांदा काढून टाक | drop onion
mr asked | मॅडम, पस्तीसला द्या ना | price tomato 35 customer
te asked | రెండు కిలోలు ఇవ్వు సారు | want tomato 2
te buying | ఉల్లిపాయలు వదిలేయండి సార్ | drop onion
te empty | కాకరకాయ కాదు, దోసకాయ అయిపోయింది మేడమ్ | out cucumber
hi asked | मैडम, पैंतीस में दे दीजिए | price tomato 35 customer
hi buying | प्याज़ रहने दो सर | drop onion
hi empty | खीरा ख़त्म हो गया साहब | out cucumber
ml asked | സാർ, രണ്ട് കിലോ തരൂ | want tomato 2
ml buying | സവാള വേണ്ട മാഡം | drop onion
ml empty | വെള്ളരിക്ക തീർന്നുപോയി | out cucumber
gu asked | સર, બે કિલો આપો | want tomato 2
gu buying | ડુંગળી રહેવા દો મેડમ | drop onion
gu empty | કાકડી ખલાસ થઈ ગઈ સાહેબ | out cucumber
bn asked | স্যার, দু কেজি দিন | want tomato 2
bn buying | পেঁয়াজ থাক ম্যাডাম | drop onion
bn empty | শসা শেষ হয়ে গেছে দাদা | out cucumber
pa asked | ਸਰ ਜੀ, ਦੋ ਕਿਲੋ ਦੇ ਦਿਓ | want tomato 2
pa buying | ਪਿਆਜ਼ ਰਹਿਣ ਦਿਓ ਮੈਡਮ | drop onion
pa empty | ਖੀਰਾ ਮੁੱਕ ਗਿਆ ਸਰ | out cucumber
od asked | ସାର, ଦୁଇ କିଲୋ ଦିଅ | want tomato 2
od buying | ପିଆଜ ଥାଉ ମାଡାମ | drop onion
od empty | କାକୁଡ଼ି ସରିଗଲା ସାର | out cucumber
en asked | two kilos please, sir | want tomato 2
en buying | leave the onions, boss | drop onion
en empty | cucumber is finished, madam | out cucumber
`;
/** Brinjal instead of onions, and what is nearly finished. Written on 27 December 2026, shortly after 1 am, when two such sentences had gone wrong; the others were new. */
const TWENTYSEVENTH = `
en buying | give me a kilo of brinjal instead of the onions | drop onion & want brinjal 1
en buying | instead of the onions half a kilo of carrots please | drop onion & want carrot 0.5
en buying | half a kilo of okra instead of onions | drop onion & want okra 0.5
te buying | ఉల్లిపాయల బదులు అర కిలో క్యారెట్ ఇవ్వండి | drop onion & want carrot 0.5
te buying | ఒక కిలో వంకాయలు ఇవ్వండి, ఉల్లిపాయల బదులు | drop onion & want brinjal 1
hi buying | आधा किलो गाजर दे दो, प्याज़ की जगह | drop onion & want carrot 0.5
hi buying | प्याज़ के बदले एक किलो आलू | drop onion & want potato 1
ta buying | வெங்காயத்துக்கு பதிலா அரை கிலோ கேரட் குடுங்க | drop onion & want carrot 0.5
ta buying | வெங்காயத்துக்குப் பதில் ஒரு கிலோ உருளைக்கிழங்கு | drop onion & want potato 1
kn buying | ಈರುಳ್ಳಿ ಬದಲಿಗೆ ಅರ್ಧ ಕೆಜಿ ಕ್ಯಾರೆಟ್ ಕೊಡಿ | drop onion & want carrot 0.5
ml buying | സവാളയ്ക്ക് പകരം അര കിലോ കാരറ്റ് തരൂ | drop onion & want carrot 0.5
mr buying | कांद्याऐवजी अर्धा किलो गाजर द्या | drop onion & want carrot 0.5
mr buying | कांद्याच्या ऐवजी एक किलो बटाटे द्या | drop onion & want potato 1
mr buying | कांद्याच्या जागी एक किलो वांगी द्या | drop onion & want brinjal 1
gu buying | ડુંગળીને બદલે અડધો કિલો ગાજર આપો | drop onion & want carrot 0.5
gu buying | ડુંગળીની જગ્યાએ એક કિલો બટાકા આપો | drop onion & want potato 1
bn buying | পেঁয়াজের জায়গায় আধ কেজি গাজর দিন | drop onion & want carrot 0.5
pa buying | ਪਿਆਜ਼ ਦੀ ਜਗ੍ਹਾ ਅੱਧਾ ਕਿਲੋ ਗਾਜਰ ਦਿਓ | drop onion & want carrot 0.5
od buying | ପିଆଜ ବଦଳରେ ଅଧା କିଲୋ ଗାଜର ଦିଅ | drop onion & want carrot 0.5
te empty | క్యాబేజీ అయిపోయింది, రెండు మూడు మాత్రమే మిగిలాయి | out cabbage | -
te empty | అరటిపళ్ళు రెండు డజన్లు మాత్రమే మిగిలాయి | -
hi empty | पत्ता गोभी ख़त्म हो गई, बस दो तीन बची हैं | out cabbage | -
hi empty | केले सिर्फ़ दो दर्जन बचे हैं | -
ta empty | முட்டைக்கோஸ் தீர்ந்துபோச்சு, ரெண்டு மூணு தான் மிச்சம் | out cabbage | -
kn empty | ಎಲೆಕೋಸು ಮುಗೀತು, ಎರಡು ಮೂರು ಉಳಿದಿದೆ ಅಷ್ಟೇ | out cabbage | -
ml empty | കാബേജ് തീർന്നു, രണ്ട് മൂന്ന് എണ്ണം ബാക്കിയുണ്ട് | out cabbage | -
mr empty | कोबी संपला, दोन तीनच उरलेत | out cabbage | -
gu empty | કોબી ખલાસ થઈ ગઈ, બે ત્રણ જ બચી છે | out cabbage | -
bn empty | বাঁধাকপি শেষ, দু তিনটে পড়ে আছে | out cabbage | -
pa empty | ਬੰਦ ਗੋਭੀ ਮੁੱਕ ਗਈ, ਦੋ ਤਿੰਨ ਬਚੀਆਂ ਨੇ | out cabbage | -
od empty | ବନ୍ଧାକୋବି ସରିଗଲା, ଦୁଇ ତିନିଟା ବଳିଛି | out cabbage | -
en empty | the cabbage is finished, only two or three are left | out cabbage | -
en empty | only two dozen bananas are left | -
`;
/** Brother, uncle, master; lemons too; "forty? thirty-two!". Written on 27 December 2026, a few minutes after 2 am, after the examiner's exam in Malayalam, Gujarati and Bengali; the sentences are new. */
const TWENTYEIGHTH = `
te asked | అన్నయ్యా, రెండు కిలోలు ఇవ్వు | want tomato 2
hi asked | चाचा, दो किलो दे दो | want tomato 2
ta asked | அண்ணாச்சி, ரெண்டு கிலோ குடுங்க | want tomato 2
kn asked | ಯಜಮಾನ್ರೆ, ಎರಡು ಕೆಜಿ ಕೊಡಿ | want tomato 2
ml asked | ഏട്ടാ, രണ്ട് കിലോ തരൂ | want tomato 2
mr asked | मामा, दोन किलो द्या | want tomato 2
gu asked | શેઠ, બે કિલો આપો | want tomato 2
bn asked | মামা, দু কেজি দিন | want tomato 2
pa asked | ਚਾਚਾ ਜੀ, ਦੋ ਕਿਲੋ ਦੇ ਦਿਓ | want tomato 2
od asked | କକା, ଦୁଇ କିଲୋ ଦିଅ | want tomato 2
en asked | uncle, two kilos please | want tomato 2
te buying | నిమ్మకాయలూ నాలుగు ఇవ్వండి | want lemon 4
ta buying | எலுமிச்சையும் நாலு குடுங்க | want lemon 4
kn buying | ನಿಂಬೆಹಣ್ಣೂ ನಾಲ್ಕು ಕೊಡಿ | want lemon 4
ml buying | നാരങ്ങയും നാലെണ്ണം തരൂ | want lemon 4
mr buying | लिंबूही चार द्या | want lemon 4
gu buying | લીંબુ પણ ચાર આપો | want lemon 4
bn buying | লেবুও চারটে দিন | want lemon 4
od buying | ଲେମ୍ବୁ ମଧ୍ୟ ଚାରିଟା ଦିଅ | want lemon 4
pa buying | ਨਿੰਬੂ ਵੀ ਚਾਰ ਦੇ ਦਿਓ | want lemon 4
hi buying | नींबू भी चार दे दो | want lemon 4
te asked | నలభైయా? ముప్పై రెండుకి ఇవ్వండి | price tomato 32 customer
hi asked | चालीस? बत्तीस में दे दो | price tomato 32 customer
ta asked | நாப்பதா? முப்பத்திரெண்டுக்கு குடுங்க | price tomato 32 customer
kn asked | ನಲವತ್ತಾ? ಮೂವತ್ತೆರಡಕ್ಕೆ ಕೊಡಿ | price tomato 32 customer
ml asked | നാൽപ്പതോ? മുപ്പത്തിരണ്ടിന് തരൂ | price tomato 32 customer
mr asked | चाळीस? बत्तीसला द्या | price tomato 32 customer
gu asked | ચાલીસ? બત્રીસમાં આપો | price tomato 32 customer
bn asked | চল্লিশ? বত্রিশে দিন | price tomato 32 customer
pa asked | ਚਾਲੀ? ਬੱਤੀ ਵਿੱਚ ਦੇ ਦਿਓ | price tomato 32 customer
od asked | ଚାଳିଶ? ବତିଶରେ ଦିଅ | price tomato 32 customer
en asked | forty? give it for thirty two | price tomato 32 customer
gu asked | થોડું ઘટાડો ને ભાઈ | cheaper tomato
gu asked | પાંચ રૂપિયા ઘટાડો | price tomato 35 customer | cheaper tomato
ml asked | വില ഒന്ന് കുറയ്ക്കാമോ | cheaper tomato
ml asked | ഒന്ന് കുറച്ചു തരൂ ചേട്ടാ | cheaper tomato
ml offered | മുപ്പത്തേഴു, അതാണ് അവസാനം | price tomato 37 shop
ml empty | ഇന്ന് അഞ്ച് കിലോ കാരറ്റ് വന്നു ഏട്ടാ | stock carrot 5
gu offered | ના ભાઈ, પાંત્રીસ નહીં થાય | refuse
bn asked | কাল তো তিরিশ ছিল, আজ চল্লিশ কেন? | cheaper tomato | price tomato 30 customer
gu asked | કાલે તો ત્રીસ હતા, આજે ચાલીસ કેમ? | cheaper tomato | price tomato 30 customer
te asked | నిన్న ముప్పై ఉంది, ఇవాళ నలభై ఎందుకు? | cheaper tomato | price tomato 30 customer
hi asked | कल तो तीस था, आज चालीस क्यों? | cheaper tomato | price tomato 30 customer
en asked | yesterday it was thirty, why forty today? | cheaper tomato | price tomato 30 customer
`;
/** Digits of every script, words that only sound like numbers, "not a rupee less", "I will pay thirty-five". Written on 27 December 2026, about ten past three at night, after the examiner's exam in Punjabi and Odia; the sentences are new. */
const TWENTYNINTH = `
hi buying | २ किलो गाजर दे दो | want carrot 2
hi asked | ३५ रुपये में दे दो | price tomato 35 customer
mr buying | ३ किलो बटाटे द्या | want potato 3
mr empty | टोमॅटो ४५ | tag tomato 45
bn buying | ২ কেজি গাজর দিন | want carrot 2
bn asked | ৩৫ টাকায় দিন | price tomato 35 customer
pa buying | ੨ ਕਿਲੋ ਗਾਜਰ ਦੇ ਦਿਓ | want carrot 2
gu buying | ૨ કિલો ગાજર આપો | want carrot 2
gu asked | ૩૫ માં આપો | price tomato 35 customer
od buying | ୨ କିଲୋ ଗାଜର ଦିଅ | want carrot 2
od offered | ୩୮ ଟଙ୍କାରେ ନିଅ | price tomato 38 shop
te buying | ౨ కిలోల క్యారెట్ ఇవ్వండి | want carrot 2
kn buying | ೨ ಕೆಜಿ ಕ್ಯಾರೆಟ್ ಕೊಡಿ | want carrot 2
ml buying | ൨ കിലോ കാരറ്റ് തരൂ | want carrot 2
ta buying | ௨ கிலோ கேரட் குடுங்க | want carrot 2
od asked | ଟିକେ କମ୍ କରନ୍ତୁ ନା | cheaper tomato
od asked | ଦୁଇ କିଲୋ ଦିଅ ନା ଭାଇ | want tomato 2
od buying | ନା ଭାଇ, ପିଆଜ ଦରକାର ନାହିଁ | drop onion
od asked | ତ୍ରିଶ ଟଙ୍କାରେ ଦିଅ | price tomato 30 customer
od buying | ପିଆଜ ବଦଳା ଗୋଟିଏ କିଲୋ ଗାଜର ଦିଅ | drop onion & want carrot 1
pa asked | ਸਹੀ ਭਾਅ ਦੱਸ ਯਾਰ | cheaper tomato | ask tomato | -
pa buying | ਇੱਕ ਗੱਠ ਧਨੀਆ ਦੇ ਦਿਓ | want coriander 1
pa buying | ਦੋ ਦਰਜਨ ਕੇਲੇ ਦੇ ਦਿਓ, ਬੱਚੇ ਮੰਗਦੇ ਸਨ | want banana 2
hi buying | एक दर्जन केले दे दो, बच्चे माँग रहे थे | want banana 1
te buying | ఒక డజన్ అరటిపళ్ళు ఇవ్వండి, పిల్లలు నిన్న అడిగారు | want banana 1
en buying | a dozen bananas please, the kids were asking for them | want banana 1
hi asked | मैं पैंतीस दूँगा | price tomato 35 customer
hi asked | पैंतीस दूँगी, इससे ज़्यादा नहीं | price tomato 35 customer
hi offered | अड़तीस में दूँगा | price tomato 38 shop
te buying | ఇంకేం వద్దు, ఇది చాలు | code
te buying | ఇంకేమీ వేయకండి, ఇవి చాలు | code
hi buying | और कुछ नहीं, इतना काफ़ी है | code
ta buying | வேற எதுவும் வேண்டாம், இது போதும் | code
en buying | nothing more, this is enough | code
te empty | టమాటా నలభై ఐదు, ఒక్క రూపాయి కూడా తగ్గదు | tag tomato 45 | tag tomato 45 & floor tomato 45
hi empty | टमाटर पैंतालीस, एक रुपया भी कम नहीं | tag tomato 45 | tag tomato 45 & floor tomato 45
ta empty | தக்காளி நாப்பத்தஞ்சு, ஒரு ரூபா கூட குறையாது | tag tomato 45 | tag tomato 45 & floor tomato 45
en empty | tomatoes are forty five, not a rupee less | tag tomato 45 | tag tomato 45 & floor tomato 45
od empty | ଟମାଟୋ ପଞ୍ଚଚାଳିଶ, ଏକ ଟଙ୍କା ବି କମ୍ ନୁହେଁ | tag tomato 45 | tag tomato 45 & floor tomato 45
bn empty | টমেটো পঁয়তাল্লিশ, এক টাকাও কম না | tag tomato 45 | tag tomato 45 & floor tomato 45
`;
/** Forty sentences in Gujarati, where an examiner had found Beram weakest. Written on 27 December 2026, a little after 4 am, before anybody had looked. */
const THIRTIETH = `
gu asked | ચાલીસ? બહુ મોંઘું છે, પાંત્રીસ કરો | price tomato 35 customer
gu asked | ચાલીસ રૂપિયે કિલો? પાંત્રીસમાં આપો | price tomato 35 customer
gu asked | ભાવ થોડો ઓછો કરો | cheaper tomato
gu asked | કંઈક ઓછું કરો ને | cheaper tomato
gu asked | વ્યાજબી ભાવ કહો | cheaper tomato | ask tomato
gu asked | બે રૂપિયા ઓછા કરો | price tomato 38 customer | cheaper tomato
gu asked | છત્રીસ આપીશ | price tomato 36 customer
gu asked | ચાલો બે કિલો આપી દો | want tomato 2
gu asked | અઢી કિલો તોલી આપો | want tomato 2.5
gu asked | સારું, દોઢ કિલો કરી દો | want tomato 1.5
gu offered | પાંત્રીસમાં ન પોસાય | refuse
gu offered | ના, ચાલીસથી ઓછું નહીં થાય | refuse | price tomato 40 shop
gu offered | સાડત્રીસ આપી દો | price tomato 37 shop | price tomato 37 customer
gu offered | ચાલો, પાંત્રીસમાં લઈ જાઓ | yes | price tomato 35 both | price tomato 35 shop
gu offered | છેલ્લો ભાવ આડત્રીસ | price tomato 38 shop
gu offered | ના ભાઈ, ખોટ જાય | refuse
gu buying | ડુંગળી રહેવા દો | drop onion
gu buying | ડુંગળી કાઢી નાખો | drop onion
gu buying | એક ઝૂડી કોથમીર પણ નાખો | want coriander 1
gu buying | અડધો કિલો મરચાં આપો | want chilli 0.5
gu buying | ડુંગળી અડધો કિલો જ કરો | only onion 0.5 | want onion 0.5
gu buying | બસ, આટલું જ | code
gu buying | કેટલા થયા? | code
gu buying | થેલી આપશો? | -
gu buying | પાંચસોના છૂટા છે? | -
gu buying | કાલે આવીશ | -
gu buying | આજે બહુ ગરમી છે | -
gu buying | બીજું એક કિલો ટામેટાં | more tomato 1 | want tomato 3
gu empty | આજે ત્રીસ કિલો બટાકા આવ્યા | stock potato 30
gu empty | બે ગુણ ડુંગળી આવી | sacks onion 2
gu empty | ભીંડા ખલાસ થઈ ગયા | out okra
gu empty | કોબી પૂરી થઈ ગઈ | out cabbage
gu empty | ટામેટાંનો ભાવ પચાસ કરો | tag tomato 50
gu empty | આજથી રીંગણ ત્રીસના કિલો | tag brinjal 30
gu empty | કેળાં સાઠ રૂપિયે ડઝન | tag banana 60
gu empty | આજે ઘરાક ઓછા છે | -
gu paying | પૈસા આવી ગયા | paid phone
gu paying | રોકડા આપ્યા | paid cash
gu paying | રમેશના ખાતામાં લખો | book રમેશ
gu paying | હજી નથી આવ્યા | -
`;
/** Five thoughts in eleven languages: another kilo, make the price fifty, few customers today, a reasonable price, I take two rupees off. Written on 27 December 2026, a little after four in the morning, from what was missing in Gujarati. */
const THIRTYFIRST = `
te buying | ఇంకో కిలో టమాటాలు | more tomato 1 | want tomato 3
te buying | మరో కిలో టమాటా ఇవ్వండి | more tomato 1 | want tomato 3
hi buying | एक किलो टमाटर और | more tomato 1 | want tomato 3
hi buying | और एक किलो टमाटर | more tomato 1 | want tomato 3
hi buying | दूसरा एक किलो टमाटर भी दे दो | more tomato 1 | want tomato 3
ta buying | இன்னொரு கிலோ தக்காளி | more tomato 1 | want tomato 3
kn buying | ಇನ್ನೊಂದು ಕೆಜಿ ಟೊಮೆಟೊ | more tomato 1 | want tomato 3
ml buying | ഒരു കിലോ തക്കാളി കൂടി | more tomato 1 | want tomato 3
mr buying | अजून एक किलो टोमॅटो | more tomato 1 | want tomato 3
gu buying | બીજું એક કિલો ટામેટાં | more tomato 1 | want tomato 3
gu buying | હજુ એક કિલો ટામેટાં | more tomato 1 | want tomato 3
bn buying | আর এক কেজি টমেটো | more tomato 1 | want tomato 3
bn buying | আরও এক কেজি টমেটো দিন | more tomato 1 | want tomato 3
pa buying | ਇੱਕ ਕਿਲੋ ਟਮਾਟਰ ਹੋਰ | more tomato 1 | want tomato 3
od buying | ଆଉ ଏକ କିଲୋ ଟମାଟୋ | more tomato 1 | want tomato 3
en buying | another kilo of tomatoes | more tomato 1 | want tomato 3
en buying | one more kilo of tomatoes | more tomato 1 | want tomato 3
te empty | టమాటా ధర యాభై చేయండి | tag tomato 50
hi empty | टमाटर का भाव पचास कर दो | tag tomato 50
ta empty | தக்காளி விலை ஐம்பது ஆக்குங்க | tag tomato 50
kn empty | ಟೊಮೆಟೊ ಬೆಲೆ ಐವತ್ತು ಮಾಡಿ | tag tomato 50
ml empty | തക്കാളി വില അമ്പത് ആക്കൂ | tag tomato 50
mr empty | टोमॅटोचा भाव पन्नास करा | tag tomato 50
gu empty | ટામેટાંનો ભાવ પચાસ કરો | tag tomato 50
bn empty | টমেটোর দাম পঞ্চাশ করুন | tag tomato 50
pa empty | ਟਮਾਟਰ ਦਾ ਭਾਅ ਪੰਜਾਹ ਕਰੋ | tag tomato 50
od empty | ଟମାଟୋର ଦାମ ପଚାଶ କରନ୍ତୁ | tag tomato 50
en empty | make the price of tomatoes fifty | tag tomato 50
te empty | ఇవాళ జనం తక్కువ | -
hi empty | आज ग्राहक कम हैं | -
ta empty | இன்னைக்கு கூட்டம் கம்மி | -
kn empty | ಇವತ್ತು ಜನ ಕಡಿಮೆ | -
ml empty | ഇന്ന് ആളുകൾ കുറവാണ് | -
mr empty | आज गिऱ्हाईक कमी आहे | -
bn empty | আজ খদ্দের কম | -
pa empty | ਅੱਜ ਗਾਹਕ ਘੱਟ ਨੇ | -
od empty | ଆଜି ଗରାଖ କମ୍ | -
en empty | few customers today, less than yesterday | -
te asked | న్యాయమైన ధర చెప్పండి | cheaper tomato
hi asked | वाजिब दाम बताओ | cheaper tomato
ta asked | நியாயமான விலை சொல்லுங்க | cheaper tomato
kn asked | ನ್ಯಾಯವಾದ ಬೆಲೆ ಹೇಳಿ | cheaper tomato
ml asked | ന്യായമായ വില പറയൂ | cheaper tomato
mr asked | वाजवी भाव सांगा | cheaper tomato
bn asked | ন্যায্য দাম বলুন | cheaper tomato
pa asked | ਵਾਜਬ ਭਾਅ ਦੱਸੋ | cheaper tomato
od asked | ଠିକ ଦାମ କୁହନ୍ତୁ | cheaper tomato | ask tomato
en asked | give me a reasonable price | cheaper tomato
te offered | రెండు రూపాయలు తగ్గిస్తాను | price tomato 38 shop
hi offered | दो रुपये कम कर दूँगा | price tomato 38 shop
ta offered | ரெண்டு ரூபா குறைச்சுக்கறேன் | price tomato 38 shop
kn offered | ಎರಡು ರೂಪಾಯಿ ಕಡಿಮೆ ಮಾಡ್ತೀನಿ | price tomato 38 shop
ml offered | രണ്ട് രൂപ കുറച്ചു തരാം | price tomato 38 shop
mr offered | दोन रुपये कमी करतो | price tomato 38 shop
gu offered | બે રૂપિયા ઓછા કરીશ | price tomato 38 shop
bn offered | দু টাকা কমিয়ে দেব | price tomato 38 shop
pa offered | ਦੋ ਰੁਪਏ ਘਟਾ ਦਿਆਂਗਾ | price tomato 38 shop
od offered | ଦୁଇ ଟଙ୍କା କମାଇ ଦେବି | price tomato 38 shop
en offered | I'll take two rupees off | price tomato 38 shop
`;
/** The account book: paid back, how much is open, write it down, I pay tomorrow. The book knows Sita (60) and Ramulamma (300). Written on 27 December 2026, a little after 5 in the morning, before anybody had looked. */
const THIRTYSECOND = `
te empty | సీత అరవై ఇచ్చింది | back సీత 60
te empty | సీత ఎంత బాకీ ఉంది? | tell book సీత
te paying | రమేష్ ఖాతాలో రాయండి | book Ramesh
te paying | రేపు ఇస్తాను, పేరు రమేష్ | book Ramesh
hi empty | सीता ने साठ रुपये दे दिए | back సీత 60
hi empty | सीता का कितना बाकी है? | tell book సీత
hi paying | रमेश के खाते में लिख दो | book Ramesh
hi paying | कल दूँगा, नाम रमेश है | book Ramesh
ta empty | சீதா அறுபது ரூபாய் குடுத்துட்டாங்க | back సీత 60
ta empty | சீதா எவ்வளவு பாக்கி? | tell book సీత
ta paying | ரமேஷ் கணக்குல எழுதுங்க | book Ramesh
ta paying | நாளைக்கு தரேன், பேரு ரமேஷ் | book Ramesh
kn empty | ಸೀತಾ ಅರವತ್ತು ರೂಪಾಯಿ ಕೊಟ್ಟಿದ್ದಾರೆ | back సీత 60
kn empty | ಸೀತಾ ಎಷ್ಟು ಬಾಕಿ ಇದೆ? | tell book సీత
kn paying | ರಮೇಶ್ ಖಾತೆಗೆ ಬರೆಯಿರಿ | book Ramesh
kn paying | ನಾಳೆ ಕೊಡ್ತೀನಿ, ಹೆಸರು ರಮೇಶ್ | book Ramesh
ml empty | സീത അറുപത് രൂപ തന്നു | back సీత 60
ml empty | സീത എത്ര തരാനുണ്ട്? | tell book సీత
ml paying | രമേശിന്റെ കണക്കിൽ എഴുതൂ | book Ramesh
ml paying | നാളെ തരാം, പേര് രമേശ് | book Ramesh
mr empty | सीताने साठ रुपये दिले | back సీత 60
mr empty | सीताची किती उधारी आहे? | tell book సీత
mr paying | रमेशच्या खात्यात लिहा | book Ramesh
mr paying | उद्या देतो, नाव रमेश | book Ramesh
gu empty | સીતાએ સાઠ રૂપિયા આપી દીધા | back సీత 60
gu empty | સીતાના કેટલા બાકી છે? | tell book సీత
gu paying | રમેશના ખાતામાં લખો | book Ramesh
gu paying | કાલે આપીશ, નામ રમેશ | book Ramesh
bn empty | সীতা ষাট টাকা দিয়েছে | back సీత 60
bn empty | সীতার কত বাকি? | tell book సీత
bn paying | রমেশের খাতায় লিখুন | book Ramesh
bn paying | কাল দেব, নাম রমেশ | book Ramesh
pa empty | ਸੀਤਾ ਨੇ ਸੱਠ ਰੁਪਏ ਦੇ ਦਿੱਤੇ | back సీత 60
pa empty | ਸੀਤਾ ਦਾ ਕਿੰਨਾ ਬਾਕੀ ਹੈ? | tell book సీత
pa paying | ਰਮੇਸ਼ ਦੇ ਖਾਤੇ ਵਿੱਚ ਲਿਖੋ | book Ramesh
pa paying | ਕੱਲ੍ਹ ਦੇਵਾਂਗਾ, ਨਾਮ ਰਮੇਸ਼ | book Ramesh
od empty | ସୀତା ଷାଠିଏ ଟଙ୍କା ଦେଇଛି | back సీత 60
od empty | ସୀତାର କେତେ ବାକି? | tell book సీత
od paying | ରମେଶ ଖାତାରେ ଲେଖ | book Ramesh
od paying | କାଲି ଦେବି, ନାଁ ରମେଶ | book Ramesh
en empty | Sita has paid sixty | back సీత 60
en empty | how much does Sita owe? | tell book సీత
en paying | put it on Ramesh's account | book Ramesh
en paying | I will pay tomorrow, the name is Ramesh | book Ramesh
`;
/** The account book once more, with other words, new names, and people who only promise. Written on 27 December 2026, before anybody had looked. */
const THIRTYTHIRD = `
te empty | రాములమ్మ రెండు వందలు కట్టేసింది | back రాములమ్మ 200
te empty | రాములమ్మ రేపు వంద ఇస్తానంది | -
te empty | సీత ఇంకా అరవై ఇవ్వాలి | -
te empty | రాములమ్మ బాకీ ఎంత? | tell book రాములమ్మ
te paying | ఇది లక్ష్మి పేరున రాయండి | book లక్ష్మి
hi empty | सीता ने पूरे साठ चुका दिए | back సీత 60
hi empty | सीता साठ रुपये कल देगी | -
hi empty | रामुलम्मा से कितना लेना है? | tell book రాములమ్మ
hi paying | शाम को देता हूँ, अनिल के नाम पर लिख लो | book अनिल
ta empty | சீதா முப்பது ரூபா குடுத்தாங்க | back సీత 30
ta paying | சாயங்காலம் தரேன், செல்வி பேர்ல எழுதுங்க | book செல்வி
kn empty | ರಾಮುಲಮ್ಮ ನೂರು ರೂಪಾಯಿ ಕೊಟ್ಟರು | back రాములమ్మ 100
kn paying | ಸಂಜೆ ಕೊಡ್ತೀನಿ, ಮಂಜುನಾಥ್ ಹೆಸರಲ್ಲಿ ಬರೆಯಿರಿ | book ಮಂಜುನಾಥ್
ml empty | സീത മുപ്പത് രൂപ തിരിച്ചു തന്നു | back సీత 30
ml paying | വൈകുന്നേരം തരാം, സുരേഷിന്റെ പേരിൽ എഴുതിക്കോ | book സുരേഷ്
mr empty | सीताने तीस रुपये परत दिले | back సీత 30
mr paying | संध्याकाळी देतो, सुनीलच्या नावावर लिहा | book सुनील
gu empty | સીતાએ ત્રીસ રૂપિયા ચૂકવ્યા | back సీత 30
gu paying | સાંજે આપીશ, મીનાના નામે લખો | book મીના
bn empty | সীতা ত্রিশ টাকা ফেরত দিয়েছে | back సీత 30
bn paying | পরশু দেব, রহিমের নামে লিখুন | book রহিম
pa empty | ਸੀਤਾ ਨੇ ਤੀਹ ਰੁਪਏ ਮੋੜ ਦਿੱਤੇ | back సీత 30
pa paying | ਸ਼ਾਮ ਨੂੰ ਦਿਆਂਗਾ, ਗੁਰਪ੍ਰੀਤ ਦੇ ਨਾਂ ਲਿਖ ਲਓ | book ਗੁਰਪ੍ਰੀਤ
od empty | ସୀତା ତିରିଶ ଟଙ୍କା ଫେରାଇଲା | back సీత 30
od paying | ସଞ୍ଜରେ ଦେବି, ମାଳତୀଙ୍କ ନାଁରେ ଲେଖନ୍ତୁ | book ମାଳତୀ
en empty | Sita came and gave thirty | back సీత 30
en empty | Sita will pay thirty tomorrow | -
en empty | how much does Gopal owe? | - | tell book Gopal
en paying | write it under the name Fatima please | book Fatima
en buying | what is your name? | -
`;
/** Two thoughts in one sentence: two people of the account book, or the book and the shelf. Written on 27 December 2026, a little after 8 in the morning, before anybody had looked. */
const THIRTYFOURTH = `
te empty | సీత అరవై ఇచ్చింది, రాములమ్మ ఎంత బాకీ? | back సీత 60 & tell book రాములమ్మ
te empty | సీత ముప్పై ఇచ్చింది, రాములమ్మ వంద ఇచ్చింది | back సీత 30 & back రాములమ్మ 100
hi empty | सीता ने साठ दे दिए, रामुलम्मा का कितना बाकी है? | back సీత 60 & tell book రాములమ్మ
hi empty | सीता ने तीस रुपये दिए, रामुलम्मा ने सौ दिए | back సీత 30 & back రాములమ్మ 100
ta empty | சீதா அறுபது குடுத்துட்டாங்க, ராமுலம்மா எவ்வளவு பாக்கி? | back సీత 60 & tell book రాములమ్మ
ta empty | சீதா முப்பது குடுத்தாங்க, ராமுலம்மா நூறு குடுத்தாங்க | back సీత 30 & back రాములమ్మ 100
kn empty | ಸೀತಾ ಅರವತ್ತು ಕೊಟ್ಟರು, ರಾಮುಲಮ್ಮ ಎಷ್ಟು ಬಾಕಿ? | back సీత 60 & tell book రాములమ్మ
kn empty | ಸೀತಾ ಮೂವತ್ತು ಕೊಟ್ಟರು, ರಾಮುಲಮ್ಮ ನೂರು ಕೊಟ್ಟರು | back సీత 30 & back రాములమ్మ 100
ml empty | സീത അറുപത് തന്നു, രാമുലമ്മ എത്ര തരാനുണ്ട്? | back సీత 60 & tell book రాములమ్మ
ml empty | സീത മുപ്പത് തന്നു, രാമുലമ്മ നൂറ് തന്നു | back సీత 30 & back రాములమ్మ 100
mr empty | सीताने साठ दिले, रामुलम्माची किती उधारी आहे? | back సీత 60 & tell book రాములమ్మ
mr empty | सीताने तीस दिले, रामुलम्माने शंभर दिले | back సీత 30 & back రాములమ్మ 100
gu empty | સીતાએ સાઠ આપી દીધા, રામુલમ્માના કેટલા બાકી છે? | back సీత 60 & tell book రాములమ్మ
gu empty | સીતાએ ત્રીસ આપ્યા, રામુલમ્માએ સો આપ્યા | back సీత 30 & back రాములమ్మ 100
bn empty | সীতা ষাট দিয়েছে, রামুলাম্মার কত বাকি? | back సీత 60 & tell book రాములమ్మ
bn empty | সীতা ত্রিশ দিয়েছে, রামুলাম্মা একশো দিয়েছে | back సీత 30 & back రాములమ్మ 100
pa empty | ਸੀਤਾ ਨੇ ਸੱਠ ਦੇ ਦਿੱਤੇ, ਰਾਮੁਲੰਮਾ ਦਾ ਕਿੰਨਾ ਬਾਕੀ ਹੈ? | back సీత 60 & tell book రాములమ్మ
pa empty | ਸੀਤਾ ਨੇ ਤੀਹ ਦਿੱਤੇ, ਰਾਮੁਲੰਮਾ ਨੇ ਸੌ ਦਿੱਤੇ | back సీత 30 & back రాములమ్మ 100
od empty | ସୀତା ଷାଠିଏ ଦେଇଛି, ରାମୁଲମ୍ମାର କେତେ ବାକି? | back సీత 60 & tell book రాములమ్మ
od empty | ସୀତା ତିରିଶ ଦେଇଛି, ରାମୁଲମ୍ମା ଶହେ ଦେଇଛି | back సీత 30 & back రాములమ్మ 100
en empty | Sita has paid sixty, how much does Ramulamma owe? | back సీత 60 & tell book రాములమ్మ
en empty | Sita paid thirty and Ramulamma paid a hundred | back సీత 30 & back రాములమ్మ 100
te empty | సీత అరవై ఇచ్చింది, టమాటా నలభై ఐదు చేయండి | back సీత 60 & tag tomato 45
en empty | Sita has paid sixty, tomatoes are sold out | back సీత 60 & out tomato
te empty | సీత అరవై ఇచ్చింది, రాములమ్మ రేపు ఇస్తానంది | back సీత 60 | -
en empty | Sita has not paid, how much does she owe? | tell book సీత | -
`;
/** Written on 27 December: "two kilos for sixty" is sixty for both, "two kilos at thirty-five" is thirty-five each. Tomatoes cost forty. */
const THIRTYFIFTH = `
te asked | రెండు కిలోలు అరవైకి ఇవ్వండి | price tomato 30 customer & want tomato 2
te empty | అరవై రూపాయలకి రెండు కిలోల టమాటా ఇవ్వండి | price tomato 30 customer & want tomato 2
te asked | ఐదు కిలోలు నూట యాభైకి ఇవ్వండి | price tomato 30 customer & want tomato 5
te asked | రెండు కిలోలు ముప్పైకి ఇవ్వండి | price tomato 30 customer & want tomato 2
hi asked | दो किलो साठ में दे दो | price tomato 30 customer & want tomato 2
hi empty | साठ रुपये में दो किलो टमाटर दे दो | price tomato 30 customer & want tomato 2
hi asked | चार किलो एक सौ बीस में दोगे? | price tomato 30 customer & want tomato 4
hi asked | दो किलो पैंतीस के भाव से दे दो | price tomato 35 customer & want tomato 2
ta asked | ரெண்டு கிலோ அறுபதுக்கு குடுங்க | price tomato 30 customer & want tomato 2
ta empty | அறுபது ரூபாய்க்கு ரெண்டு கிலோ தக்காளி குடுங்க | price tomato 30 customer & want tomato 2
ta asked | ரெண்டு கிலோ வேணும், முப்பதுக்கு குடுங்க | price tomato 30 customer & want tomato 2
en asked | give me two kilos for sixty | price tomato 30 customer & want tomato 2
en empty | two kilos of tomatoes for sixty rupees please | price tomato 30 customer & want tomato 2
en empty | forty rupees for two kilos of tomatoes, please | price tomato 20 customer & want tomato 2
en asked | I will take two kilos at thirty five | price tomato 35 customer & want tomato 2
kn asked | ಎರಡು ಕೆಜಿ ಅರವತ್ತಕ್ಕೆ ಕೊಡಿ | price tomato 30 customer & want tomato 2
kn empty | ಅರವತ್ತು ರೂಪಾಯಿಗೆ ಎರಡು ಕೆಜಿ ಟೊಮೆಟೊ ಕೊಡಿ | price tomato 30 customer & want tomato 2
kn asked | ಎರಡು ಕೆಜಿ ಮೂವತ್ತೈದಕ್ಕೆ ಕೊಡಿ | price tomato 35 customer & want tomato 2
ml asked | രണ്ടു കിലോ അറുപതിന് തരുമോ? | price tomato 30 customer & want tomato 2
ml empty | അറുപതു രൂപയ്ക്ക് രണ്ടു കിലോ തക്കാളി തരൂ | price tomato 30 customer & want tomato 2
ml asked | രണ്ടു കിലോ മുപ്പത്തഞ്ചിന് തരൂ | price tomato 35 customer & want tomato 2
mr asked | दोन किलो साठला द्या | price tomato 30 customer & want tomato 2
mr empty | साठ रुपयांत दोन किलो टोमॅटो द्या | price tomato 30 customer & want tomato 2
mr asked | दोन किलो पस्तीसला द्या | price tomato 35 customer & want tomato 2
gu asked | બે કિલો સાઠમાં આપો | price tomato 30 customer & want tomato 2
gu empty | સાઠ રૂપિયામાં બે કિલો ટામેટા આપો | price tomato 30 customer & want tomato 2
gu asked | બે કિલો પાંત્રીસમાં આપો | price tomato 35 customer & want tomato 2
bn asked | দু কেজি ষাট টাকায় দিন | price tomato 30 customer & want tomato 2
bn empty | ষাট টাকায় দু কেজি টমেটো দিন | price tomato 30 customer & want tomato 2
bn asked | দু কেজি পঁয়ত্রিশে দিন | price tomato 35 customer & want tomato 2
pa asked | ਦੋ ਕਿਲੋ ਸੱਠ ਵਿੱਚ ਦੇ ਦਿਓ | price tomato 30 customer & want tomato 2
pa empty | ਸੱਠ ਰੁਪਏ ਵਿੱਚ ਦੋ ਕਿਲੋ ਟਮਾਟਰ ਦੇ ਦਿਓ | price tomato 30 customer & want tomato 2
od asked | ଦୁଇ କିଲୋ ଷାଠିଏରେ ଦିଅନ୍ତୁ | price tomato 30 customer & want tomato 2
od empty | ଷାଠିଏ ଟଙ୍କାରେ ଦୁଇ କିଲୋ ଟମାଟୋ ଦିଅନ୍ତୁ | price tomato 30 customer & want tomato 2
od asked | ଦୁଇ କିଲୋ ପଇଁତିରିଶରେ ଦିଅନ୍ତୁ | price tomato 35 customer & want tomato 2
`;
/** The same question again, with other goods and other numbers, written after the first repair. */
const THIRTYSIXTH = `
te empty | మూడు కిలోల ఉల్లిపాయలు తొంభైకి ఇస్తారా? | price onion 30 customer & want onion 3
te empty | బెండకాయ రెండు కిలోలు ఎనభై రూపాయలకి ఇవ్వండి | price okra 40 customer & want okra 2
te asked | రెండు కిలోలు డెబ్బై రూపాయలకి ఇస్తాను, తీసుకోండి | price tomato 35 shop & want tomato 2
hi empty | पाँच किलो आलू सौ रुपये में दे दीजिए | price potato 20 customer & want potato 5
hi asked | तीन किलो लूँगा, नब्बे में दे दो | price tomato 30 customer & want tomato 3
hi asked | दो किलो सत्तर में दूँगा, ले लो | price tomato 35 shop & want tomato 2
hi empty | दो दर्जन केले अस्सी में दे दो | price banana 40 customer & want banana 2
ta empty | மூணு கிலோ வெங்காயம் தொண்ணூறு ரூபாய்க்கு தருவீங்களா? | price onion 30 customer & want onion 3
ta empty | ஐம்பது ரூபாய்க்கு பச்சை மிளகாய் குடுங்க | worth chilli 50
en empty | can I have three kilos of onions for ninety? | price onion 30 customer & want onion 3
en empty | a hundred rupees for five kilos of potatoes, okay? | price potato 20 customer & want potato 5
en asked | I can give you two kilos for seventy | price tomato 35 shop & want tomato 2 | price tomato 35 customer & want tomato 2
en empty | potatoes are fifty today | tag potato 50
kn empty | ಮೂರು ಕೆಜಿ ಈರುಳ್ಳಿ ತೊಂಬತ್ತಕ್ಕೆ ಕೊಡ್ತೀರಾ? | price onion 30 customer & want onion 3
ml empty | അഞ്ചു കിലോ ഉരുളക്കിഴങ്ങ് നൂറു രൂപയ്ക്ക് തരുമോ? | price potato 20 customer & want potato 5
mr empty | तीन किलो कांदा नव्वदला द्या | price onion 30 customer & want onion 3
gu empty | પાંચ કિલો બટાકા સો રૂપિયામાં આપો | price potato 20 customer & want potato 5
bn empty | তিন কেজি পেঁয়াজ নব্বই টাকায় দিন | price onion 30 customer & want onion 3
pa empty | ਪੰਜ ਕਿਲੋ ਆਲੂ ਸੌ ਰੁਪਏ ਵਿੱਚ ਦੇ ਦਿਓ | price potato 20 customer & want potato 5
od empty | ତିନି କିଲୋ ପିଆଜ ନବେ ଟଙ୍କାରେ ଦିଅନ୍ତୁ | price onion 30 customer & want onion 3
te empty | టమాటా ఈరోజు కిలో అరవై | tag tomato 60
hi empty | आज टमाटर साठ रुपये किलो है | tag tomato 60
`;
/** The bill stands, and somebody says how they are going to pay. Nothing is paid yet: the code has to come. */
const THIRTYSEVENTH = `
en buying | I'll pay by GPay | code
en buying | can I pay with PhonePe? | code
en buying | I will scan and pay | code
en buying | done | code
te buying | జీపే చేస్తాను | code
te buying | ఫోన్ పే లో పంపిస్తాను | code
te buying | స్కాన్ చేస్తా | code
hi buying | जीपे कर देता हूँ | code
hi buying | फ़ोनपे से दे दूँ? | code
hi buying | स्कैन करके दूँगी | code
ta buying | ஜிபே பண்றேன் | code
ta buying | போன்பேல அனுப்பட்டுமா? | code
ta buying | ஸ்கேன் பண்ணி குடுக்கறேன் | code
kn buying | ಜಿಪೇ ಮಾಡ್ತೀನಿ | code
kn buying | ಫೋನ್‌ಪೇ ಮಾಡ್ಲಾ? | code
ml buying | ജിപേ ചെയ്യാം | code
ml buying | ഫോൺപേ ചെയ്യട്ടെ? | code
mr buying | जीपे करतो | code
mr buying | फोनपे करू का? | code
gu buying | જીપે કરું છું | code
gu buying | ફોનપે કરું? | code
bn buying | জিপে করছি | code
bn buying | ফোনপে করে দিচ্ছি | code
pa buying | ਜੀਪੇ ਕਰਦਾ ਹਾਂ | code
pa buying | ਫੋਨਪੇ ਕਰ ਦਿਆਂ? | code
od buying | ଜିପେ କରୁଛି | code
od buying | ଫୋନପେ କରିଦେବି? | code
`;
/** An owner who speaks English: goods that come in, prices that change, and the customers who sound like it. */
const THIRTYEIGHTH = `
en empty | we received fifty kilos of onions | stock onion 50
en empty | thirty kilos of potatoes have arrived | stock potato 30
en empty | twenty kilos of tomatoes were delivered today | stock tomato 20
en empty | I brought forty kilos of onions from the market | stock onion 40
en empty | a new load of potatoes, sixty kilos | stock potato 60
en empty | make tomatoes forty-five | tag tomato 45
en empty | change the onion price to thirty | tag onion 30
en empty | from now on potatoes are twenty-eight | tag potato 28
en empty | sell the okra at fifty-five | tag okra 55
en empty | raise tomatoes to forty-four | tag tomato 44
en empty | we are out of carrots | out carrot
en empty | the bananas are finished | out banana
en asked | make it thirty-five | price tomato 35 customer
en asked | I received only one kilo last time | -
en empty | can you deliver two kilos of onions? | want onion 2
en empty | I need five kilos of potatoes delivered | want potato 5
`;
const read = (text) => text.trim().split('\n').map((l) => { const [where, text, ...right] = l.split('|').map((x) => x.trim()); return { where, text, right }; });
/** [{ where, text, right }] */
export const LISTS = { first: read(TALK), second: read(FRESH), third: read(THIRD), fourth: read(FOURTH), fifth: read(FIFTH), sixth: read(SIXTH), seventh: read(SEVENTH), eighth: read(EIGHTH), ninth: read(NINTH), kannada: read(KANNADA), tenth: read(TENTH), eleventh: read(ELEVENTH), twelfth: read(TWELFTH), thirteenth: read(THIRTEENTH), fourteenth: read(FOURTEENTH), fifteenth: read(FIFTEENTH), sixteenth: read(SIXTEENTH), seventeenth: read(SEVENTEENTH), eighteenth: read(EIGHTEENTH), nineteenth: read(NINETEENTH), twentieth: read(TWENTIETH), twentyfirst: read(TWENTYFIRST), twentysecond: read(TWENTYSECOND), twentythird: read(TWENTYTHIRD), twentyfourth: read(TWENTYFOURTH), twentyfifth: read(TWENTYFIFTH), twentysixth: read(TWENTYSIXTH), twentyseventh: read(TWENTYSEVENTH), twentyeighth: read(TWENTYEIGHTH), twentyninth: read(TWENTYNINTH), thirtieth: read(THIRTIETH), thirtyfirst: read(THIRTYFIRST), thirtysecond: read(THIRTYSECOND), thirtythird: read(THIRTYTHIRD), thirtyfourth: read(THIRTYFOURTH), thirtyfifth: read(THIRTYFIFTH), thirtysixth: read(THIRTYSIXTH), thirtyseventh: read(THIRTYSEVENTH), thirtyeighth: read(THIRTYEIGHTH), ml: read(ml), gu: read(gu), bn: read(bn), pa: read(pa), od: read(od), mr: read(mr) };
