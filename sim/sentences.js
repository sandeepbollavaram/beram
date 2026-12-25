// Sentences as people say them, not as a program would like them. Each stands in a moment of a sale and has one right
// meaning. sim/talk.js asks what Beram makes of them; sim/voices.js lets computer voices speak them.

/** The moments. bill: what is on it, talk: prices that were named (the shop first), then other facts. */
export const MOMENT = {
  empty: [], asked: [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }],
  offered: [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }, { do: 'price', good: 'tomato', rupees: 35, by: 'customer' }],
  buying: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }], paying: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }, { do: 'code' }],
  whose: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'book' }],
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
buying | కాకరకాయ ఉందా అన్నా? | -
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
const read = (text) => text.trim().split('\n').map((l) => { const [where, text, ...right] = l.split('|').map((x) => x.trim()); return { where, text, right }; });
/** [{ where, text, right }] */
export const LISTS = { first: read(TALK), second: read(FRESH), third: read(THIRD), fourth: read(FOURTH) };
