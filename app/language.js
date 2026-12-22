'use strict'
// Display language, comparison text, glossary and numeric explanations.
const uiText={
 en:{
  all:'All',out:'Outside range',title:'Test results',limit:'Lab limit',range:'Lab range',none:'No results outside the supplied intervals.',
  labels:{Below:'↓ Below',Within:'✓ Within',Above:'↑ Above',Outside:'Outside'},
  noPrior:'No earlier report available.',noUnit:'No earlier result with this test and unit.',
  prior:'Previous',change:'Change',changed:'Interval changed',history:'Results over time',day:'Date',value:'Result',
  practice:'Did it make sense?',practiceHelp:'Check how to read the result and its printed limit. Answers stay in this window.',
  help:'Select a test for details. Different labs may use different methods. One result cannot tell you the cause.',
  follow:'Should I bring earlier reports or arrange follow-up tests?',different:'The printed limits changed. Can we compare the results?',
  coverage:'terms explained',unknown:'Other results show range comparisons only.',reference:'About this test',noVoice:'No local voice for this language · retry',stop:'Stop audio'
 },
 kn:{
  all:'ಎಲ್ಲಾ',out:'ಮಿತಿಯ ಹೊರಗೆ',title:'ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶಗಳು',limit:'ಮಿತಿ',range:'ಮಿತಿ',none:'ನೀಡಿದ ಮಿತಿಯ ಹೊರಗೆ ಯಾವುದೇ ಫಲಿತಾಂಶವಿಲ್ಲ.',
  labels:{Below:'↓ ಕಡಿಮೆ',Within:'✓ ಒಳಗೆ',Above:'↑ ಹೆಚ್ಚು',Outside:'ಹೊರಗೆ'},
  noPrior:'ಹಿಂದಿನ ವರದಿ ಲಭ್ಯವಿಲ್ಲ.',noUnit:'ಇದೇ ಪರೀಕ್ಷೆ ಮತ್ತು ಘಟಕದ ಹಿಂದಿನ ಫಲಿತಾಂಶವಿಲ್ಲ.',
  prior:'ಹಿಂದಿನ ಮೌಲ್ಯ',change:'ಬದಲಾವಣೆ',changed:'ಮಿತಿ ಬದಲಾಗಿದೆ',history:'ಹಿಂದಿನ ಫಲಿತಾಂಶಗಳು',day:'ದಿನಾಂಕ',value:'ಫಲಿತಾಂಶ',
  practice:'ಅರ್ಥವಾಯಿತೇ?',practiceHelp:'ಫಲಿತಾಂಶ ಮತ್ತು ಮಿತಿಯನ್ನು ಓದುವ ಅಭ್ಯಾಸ. ಉತ್ತರಗಳು ಈ ಪುಟದಲ್ಲೇ ಇರುತ್ತವೆ.',
  help:'ವಿವರಗಳಿಗೆ ಪರೀಕ್ಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಪ್ರಯೋಗಾಲಯಗಳ ವಿಧಾನಗಳು ಬೇರೆಯಾಗಿರಬಹುದು. ಒಂದು ಫಲಿತಾಂಶದಿಂದ ಮಾತ್ರ ಕಾರಣ ತಿಳಿಯುವುದಿಲ್ಲ.',
  follow:'ಹಿಂದಿನ ವರದಿಗಳನ್ನು ತರಬೇಕೇ ಅಥವಾ ಮತ್ತೆ ಪರೀಕ್ಷೆ ಮಾಡಿಸಬೇಕೇ?',different:'ಮಿತಿ ಬದಲಾಗಿದೆ. ಫಲಿತಾಂಶಗಳನ್ನು ಹೋಲಿಸಬಹುದೇ?',
  coverage:'ಪದಗಳ ವಿವರಣೆ ಲಭ್ಯ',unknown:'ಉಳಿದ ಫಲಿತಾಂಶಗಳಿಗೆ ಮಿತಿಯ ಹೋಲಿಕೆ ಮಾತ್ರ.',reference:'ಈ ಪರೀಕ್ಷೆಯ ಬಗ್ಗೆ',noVoice:'ಈ ಭಾಷೆಯ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ',stop:'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ'
 },
 hi:{
  all:'सभी',out:'सीमा से बाहर',title:'जाँच के नतीजे',limit:'सीमा',range:'सीमा',none:'कोई नतीजा दी गई सीमा के बाहर नहीं है।',
  labels:{Below:'↓ कम',Within:'✓ भीतर',Above:'↑ अधिक',Outside:'बाहर'},
  noPrior:'पुरानी रिपोर्ट उपलब्ध नहीं है।',noUnit:'इसी जाँच और इकाई का पुराना नतीजा नहीं मिला।',
  prior:'पिछला नतीजा',change:'बदलाव',changed:'सीमा बदल गई',history:'समय के साथ नतीजे',day:'तारीख',value:'नतीजा',
  practice:'क्या आप समझ पाए?',practiceHelp:'नतीजा और सीमा पढ़ने का अभ्यास करें। जवाब इसी स्क्रीन पर रहते हैं।',
  help:'विवरण के लिए जाँच चुनें। अलग लैब में तरीके अलग हो सकते हैं। एक नतीजे से कारण पता नहीं चलता।',
  follow:'क्या मुझे पुरानी रिपोर्ट लानी चाहिए या दोबारा जाँच करवानी चाहिए?',different:'सीमा बदल गई है। क्या हम नतीजों की तुलना कर सकते हैं?',
  coverage:'शब्दों की व्याख्या उपलब्ध',unknown:'बाकी के लिए सिर्फ़ सीमा से तुलना दी गई है।',reference:'इस जाँच के बारे में',noVoice:'इस भाषा की आवाज़ उपलब्ध नहीं है',stop:'आवाज़ रोकें'
 }
}
function comparison(r,prior,lang='en'){
 const t=uiText[lang]
 const old=prior?.rows.find(o=>key(o)===key(r))
 if(!old)return ''
 const d=+(r[1]-old[1]).toFixed(6)
 return t.prior+' '+old[1]+' '+old[2]+' ('+prior.date+') · '+t.change+' '+(d>0?'+':'')+d+' '+r[2]+(!sameReference(r,old)?' · '+t.changed:'')
}
const dictionary=new Map()
function term(names,en,kn,hi,group='cmp'){
 const [name,...other]=names.split('|')
 for(const alt of other)aliases.set(alt,name)
 dictionary.set(name,{en,kn,hi,group})
}
term('haemoglobin','This protein in red blood cells carries oxygen.','ಕೆಂಪು ರಕ್ತಕಣಗಳಲ್ಲಿರುವ ಈ ಪ್ರೋಟೀನ್ ಆಮ್ಲಜನಕವನ್ನು ಸಾಗಿಸುತ್ತದೆ.','लाल रक्त कोशिकाओं में यह प्रोटीन ऑक्सीजन पहुँचाता है।','cbc')
term('platelets|platelet count','Platelets help form clots to stop bleeding.','ರಕ್ತಸ್ರಾವ ನಿಲ್ಲಿಸಲು ಪ್ಲೇಟ್‌ಲೆಟ್‌ಗಳು ರಕ್ತ ಹೆಪ್ಪುಗಟ್ಟಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.','प्लेटलेट्स खून का थक्का बनाकर रक्तस्राव रोकने में मदद करते हैं।','cbc')
term('white blood cells|wbc count|white blood cell count','These cells help your body fight infections.','ಈ ಕಣಗಳು ಸೋಂಕಿನ ವಿರುದ್ಧ ಹೋರಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.','ये कोशिकाएँ संक्रमण से लड़ने में मदद करती हैं।','cbc')
term('red blood cells|rbc|rbc count|red blood cell count','These cells deliver oxygen around your body.','ಈ ಕಣಗಳು ದೇಹದ ಭಾಗಗಳಿಗೆ ಆಮ್ಲಜನಕ ತಲುಪಿಸುತ್ತವೆ.','ये कोशिकाएँ शरीर में ऑक्सीजन पहुँचाती हैं।','cbc')
term('haematocrit|hematocrit|hct','This is the share of your blood made up of red cells.','ರಕ್ತದಲ್ಲಿ ಕೆಂಪು ರಕ್ತಕಣಗಳ ಪಾಲು.','यह खून में लाल रक्त कोशिकाओं का अनुपात है।','cbc')
term('mean corpuscular volume|mcv','This describes the average size of your red blood cells.','ಕೆಂಪು ರಕ್ತಕಣಗಳ ಸರಾಸರಿ ಗಾತ್ರ.','यह लाल रक्त कोशिकाओं का औसत आकार है।','cbc')
term('glucose|blood glucose|blood sugar','Glucose is a sugar your body uses for energy.','ಗ್ಲೂಕೋಸ್ ದೇಹಕ್ಕೆ ಶಕ್ತಿ ನೀಡುವ ಸಕ್ಕರೆ.','ग्लूकोज़ वह शर्करा है जिससे शरीर को ऊर्जा मिलती है।')
term('fasting blood glucose|fasting glucose|fasting blood sugar|fbs','This measures blood sugar after fasting.','ಉಪವಾಸದ ನಂತರ ರಕ್ತದಲ್ಲಿನ ಸಕ್ಕರೆಯ ಪ್ರಮಾಣ.','यह खाली पेट खून में शर्करा की मात्रा है।')
term('albumin|serum albumin','Your liver makes this major blood protein.','ಯಕೃತ್ತು ಈ ಮುಖ್ಯ ರಕ್ತ ಪ್ರೋಟೀನ್ ತಯಾರಿಸುತ್ತದೆ.','यह खून का एक प्रमुख प्रोटीन है जो लिवर बनाता है।')
term('creatinine|serum creatinine','Your kidneys filter this waste product out of your blood.','ಮೂತ್ರಪಿಂಡಗಳು ಈ ತ್ಯಾಜ್ಯವನ್ನು ರಕ್ತದಿಂದ ಶೋಧಿಸುತ್ತವೆ.','गुर्दे इस अपशिष्ट को खून से छानते हैं।')
term('blood urea nitrogen|bun','This measures nitrogen in a waste product filtered by your kidneys.','ಮೂತ್ರಪಿಂಡಗಳು ಶೋಧಿಸುವ ಯೂರಿಯಾದಲ್ಲಿನ ನೈಟ್ರೋಜನ್ ಪ್ರಮಾಣ.','यह यूरिया में नाइट्रोजन की मात्रा है। गुर्दे यूरिया को छानते हैं।')
term('total bilirubin|bilirubin total','This substance forms as old red blood cells break down.','ಹಳೆಯ ಕೆಂಪು ರಕ್ತಕಣಗಳು ಒಡೆದಾಗ ಈ ವಸ್ತು ರೂಪುಗೊಳ್ಳುತ್ತದೆ.','पुरानी लाल रक्त कोशिकाएँ टूटने पर यह पदार्थ बनता है।')
term('total protein|serum total protein','This measures the combined amount of proteins in the blood.','ರಕ್ತದಲ್ಲಿನ ಒಟ್ಟು ಪ್ರೋಟೀನ್ ಪ್ರಮಾಣ.','यह खून में प्रोटीन की कुल मात्रा है।')
term('calcium|serum calcium','Your muscles and nerves use this mineral.','ಸ್ನಾಯುಗಳು ಮತ್ತು ನರಗಳಿಗೆ ಈ ಖನಿಜ ಬೇಕು.','मांसपेशियों और नसों को इस खनिज की ज़रूरत होती है।')
for(const name of ['chloride','bicarbonate'])term(name+'|serum '+name,'This mineral helps regulate fluid balance.','ಈ ಖನಿಜ ದೇಹದ ದ್ರವದ ಸಮತೋಲನಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.','यह खनिज शरीर में तरल का संतुलन बनाए रखने में मदद करता है।')
for(const name of ['alt|alanine aminotransferase|sgpt','ast|aspartate aminotransferase|sgot','alp|alkaline phosphatase'])term(name,'This enzyme helps chemical reactions in the body. It is often included in liver tests.','ಈ ಕಿಣ್ವ ರಾಸಾಯನಿಕ ಕ್ರಿಯೆಗಳಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಯಕೃತ್ತಿನ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಇದನ್ನು ಅಳೆಯುತ್ತಾರೆ.','यह एंजाइम शरीर की रासायनिक क्रियाओं में मदद करता है। इसे लिवर की जाँच में भी मापा जाता है।')
term('hba1c|hb a1c|a1c|hemoglobin a1c|haemoglobin a1c|glycated haemoglobin|glycated hemoglobin','This estimates your average blood sugar over the past two to three months.','ಇದು ಕಳೆದ ಎರಡು ಮೂರು ತಿಂಗಳ ಸರಾಸರಿ ರಕ್ತದ ಸಕ್ಕರೆ ಮಟ್ಟವನ್ನು ಅಂದಾಜಿಸುತ್ತದೆ.','यह पिछले दो से तीन महीनों की औसत रक्त शर्करा का अनुमान है।','hemoglobin-a1c-hba1c-test')
term('tsh|thyroid stimulating hormone|thyroid-stimulating hormone','TSH signals your thyroid gland to make hormones that help your body use energy.','ದೇಹ ಶಕ್ತಿ ಬಳಸಲು ನೆರವಾಗುವ ಹಾರ್ಮೋನುಗಳನ್ನು ತಯಾರಿಸಲು TSH ಥೈರಾಯ್ಡ್ ಗ್ರಂಥಿಗೆ ಸೂಚಿಸುತ್ತದೆ.','TSH थायरॉइड ग्रंथि को ऐसे हार्मोन बनाने का संकेत देता है जो शरीर को ऊर्जा इस्तेमाल करने में मदद करते हैं।','tsh-thyroid-stimulating-hormone-test')
term('vitamin d|vit d','Vitamin D helps your body absorb calcium for bones and teeth.','ಮೂಳೆ ಮತ್ತು ಹಲ್ಲುಗಳಿಗೆ ಬೇಕಾದ ಕ್ಯಾಲ್ಸಿಯಂ ಹೀರಿಕೊಳ್ಳಲು ವಿಟಮಿನ್ ಡಿ ನೆರವಾಗುತ್ತದೆ.','विटामिन डी हड्डियों और दाँतों के लिए कैल्शियम सोखने में मदद करता है।','vitamin-d-test')
term('25-hydroxyvitamin d|25-oh vitamin d|25(oh)d|vitamin d 25-oh','This form of vitamin D in the blood is used to check your vitamin D level.','ರಕ್ತದಲ್ಲಿ ವಿಟಮಿನ್ ಡಿ ಮಟ್ಟವನ್ನು ತಿಳಿಯಲು ಅದರ ಈ ರೂಪವನ್ನು ಪರೀಕ್ಷಿಸುತ್ತಾರೆ.','खून में विटामिन डी का स्तर जानने के लिए उसके इस रूप की जाँच होती है।','vitamin-d-test')
term('ferritin|serum ferritin','Ferritin stores iron. This test helps estimate your iron reserves.','ಫೆರಿಟಿನ್ ಕಬ್ಬಿಣವನ್ನು ಸಂಗ್ರಹಿಸುತ್ತದೆ. ಈ ಪರೀಕ್ಷೆ ದೇಹದ ಕಬ್ಬಿಣದ ಸಂಗ್ರಹವನ್ನು ಅಂದಾಜಿಸಲು ನೆರವಾಗುತ್ತದೆ.','फेरिटिन आयरन जमा करता है। इसकी जाँच से शरीर में जमा आयरन का अंदाज़ा मिलता है।','ferritin-blood-test')
term('crp|c-reactive protein|c reactive protein','Your liver makes this protein in response to inflammation. The result alone cannot tell you the cause.','ಉರಿಯೂತ ಉಂಟಾದಾಗ ಯಕೃತ್ತು ಈ ಪ್ರೋಟೀನ್ ತಯಾರಿಸುತ್ತದೆ. ಈ ಫಲಿತಾಂಶದಿಂದ ಮಾತ್ರ ಕಾರಣ ತಿಳಿಯುವುದಿಲ್ಲ.','सूजन होने पर लिवर यह प्रोटीन बनाता है। सिर्फ़ इस नतीजे से कारण पता नहीं चलता।','c-reactive-protein-crp-test')
term('uric acid|serum uric acid|serum urate','Your body makes this waste product as it breaks down substances called purines. Your kidneys help remove it.','ಪ್ಯೂರಿನ್‌ಗಳು ಒಡೆದಾಗ ಈ ತ್ಯಾಜ್ಯ ಉಂಟಾಗುತ್ತದೆ. ಮೂತ್ರಪಿಂಡಗಳು ಇದನ್ನು ಹೊರಹಾಕಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.','प्यूरीन टूटने पर यह अपशिष्ट बनता है। गुर्दे इसे शरीर से बाहर निकालने में मदद करते हैं।','uric-acid-test')
term('total cholesterol|cholesterol total|cholesterol, total','This measures the total amount of cholesterol, a waxy substance in your blood.','ಇದು ರಕ್ತದಲ್ಲಿನ ಕೊಲೆಸ್ಟ್ರಾಲ್ ಎಂಬ ಮೇಣದಂತಹ ವಸ್ತುವಿನ ಒಟ್ಟು ಪ್ರಮಾಣವನ್ನು ಅಳೆಯುತ್ತದೆ.','यह खून में कोलेस्ट्रॉल नाम के मोम जैसे पदार्थ की कुल मात्रा बताता है।','cholesterol-levels')
term('ldl cholesterol|ldl-c|ldl|ldl-cholesterol','LDL carries cholesterol in your blood. Too much can contribute to buildup in arteries.','LDL ರಕ್ತದಲ್ಲಿ ಕೊಲೆಸ್ಟ್ರಾಲ್ ಸಾಗಿಸುತ್ತದೆ. ಅದು ಹೆಚ್ಚಾದರೆ ಅಪಧಮನಿಗಳಲ್ಲಿ ಕೊಲೆಸ್ಟ್ರಾಲ್ ಜಮೆಯಾಗಬಹುದು.','LDL खून में कोलेस्ट्रॉल ले जाता है। अधिक होने पर यह धमनियों में जमा हो सकता है।','cholesterol-levels')
term('hdl cholesterol|hdl-c|hdl|hdl-cholesterol','HDL helps carry cholesterol back to the liver for removal.','ಕೊಲೆಸ್ಟ್ರಾಲ್ ಹೊರಹಾಕಲು HDL ಅದನ್ನು ಯಕೃತ್ತಿಗೆ ಮರಳಿ ಸಾಗಿಸುತ್ತದೆ.','HDL कोलेस्ट्रॉल को हटाने के लिए वापस लिवर तक पहुँचाता है।','cholesterol-levels')
term('triglycerides|serum triglycerides|triglyceride','These fats store energy for your body to use later.','ಈ ಕೊಬ್ಬುಗಳು ದೇಹಕ್ಕೆ ಮುಂದೆ ಬಳಸಲು ಶಕ್ತಿಯನ್ನು ಸಂಗ್ರಹಿಸುತ್ತವೆ.','ये वसा शरीर के लिए ऊर्जा जमा करके रखती हैं।','triglycerides-test')
term('sodium|serum sodium|sodium (na)','Sodium helps balance water in your body and helps nerves and muscles work.','ಸೋಡಿಯಂ ದೇಹದ ನೀರಿನ ಸಮತೋಲನ ಕಾಪಾಡಿ ನರಗಳು ಮತ್ತು ಸ್ನಾಯುಗಳು ಕೆಲಸ ಮಾಡಲು ನೆರವಾಗುತ್ತದೆ.','सोडियम शरीर में पानी का संतुलन बनाए रखने और नसों व मांसपेशियों के काम में मदद करता है।','sodium-blood-test')
term('potassium|serum potassium|potassium (k)','Potassium helps nerves and muscles work, including the muscle that keeps your heart beating.','ಹೃದಯದ ಸ್ನಾಯು ಸೇರಿದಂತೆ ಸ್ನಾಯುಗಳು ಮತ್ತು ನರಗಳು ಕೆಲಸ ಮಾಡಲು ಪೊಟ್ಯಾಸಿಯಂ ನೆರವಾಗುತ್ತದೆ.','पोटैशियम नसों और मांसपेशियों को काम करने में मदद करता है, जिनमें दिल की मांसपेशी भी शामिल है।','potassium-blood-test')
function rangeSentence(r,lang=language){
 if(singleLimit(r))return singleDescription(r,lang).slice((r[0]+' · '+gloss(r[0],lang)+' ').length)
 const [,v,u,l,h]=r,low=+v<+l
 if(!low&&+v<=+h)return {en:'This falls inside the range printed on this report.',kn:'ಇದು ಈ ವರದಿಯಲ್ಲಿ ಮುದ್ರಿಸಿರುವ ಮಿತಿಯೊಳಗಿದೆ.',hi:'यह इस रिपोर्ट में दी गई सीमा के भीतर है।'}[lang]
 const edge=low?l:h
 const diff=+Math.abs(v-edge).toFixed(6)
 const gap=(diff<0.0001?diff.toFixed(6).replace(/0+$/,''):String(diff))+' '+u
 return {en:'This is '+gap+(low?' below the lower limit':' above the upper limit')+' of '+edge+' '+u+'.',kn:'ಈ ಮೌಲ್ಯವು '+(low?'ಕೆಳಮಿತಿ ':'ಮೇಲ್ಮಿತಿ ')+edge+' '+u+' ಗಿಂತ '+gap+(low?' ಕಡಿಮೆ.':' ಹೆಚ್ಚು.'),hi:'यह '+(low?'निचली सीमा ':'ऊपरी सीमा ')+edge+' '+u+' से '+gap+(low?' कम है।':' अधिक है।')}[lang]
}
function gloss(name,lang='en'){return dictionary.get(canonical(name))?.[lang]||''}
function describe(r){
 if(singleLimit(r))return {label:statusFor(r),en:singleDescription(r,'en'),kn:singleDescription(r,'kn'),hi:singleDescription(r,'hi')}
 const [n,v,u,l,h]=r
 const i=+v<+l?0:+v>+h?2:1
 return {label:['Below','Within','Above'][i],
 en:n+'. '+gloss(n)+' Your result is '+v+' '+u+'. This is '+['below','within','above'][i]+' the reported range of '+l+' to '+h+' '+u+'.',
 kn:n+' · '+gloss(n,'kn')+' ನಿಮ್ಮ ಫಲಿತಾಂಶ '+v+' '+u+'. ವರದಿಯ ಮಿತಿ '+l+' – '+h+' '+u+'. ನಿಮ್ಮ ಫಲಿತಾಂಶ '+['ಮಿತಿಗಿಂತ ಕಡಿಮೆ','ಮಿತಿಯ ಒಳಗೆ','ಮಿತಿಗಿಂತ ಹೆಚ್ಚು'][i]+'.',
 hi:n+' · '+gloss(n,'hi')+' आपका परिणाम '+v+' '+u+' है। रिपोर्ट की सीमा '+l+' – '+h+' '+u+' है। आपका परिणाम '+['सीमा से कम','सीमा के भीतर','सीमा से अधिक'][i]+' है।'}
}
// Keep subtype counts and proportions distinct in the history matcher.
const redIndexSource='red-blood-cell-rbc-indices'
term('mch|mean corpuscular hemoglobin|mean corpuscular haemoglobin','This is how much haemoglobin one red blood cell contains on average.','ಒಂದು ಕೆಂಪು ರಕ್ತಕಣದಲ್ಲಿ ಸರಾಸರಿ ಎಷ್ಟು ಹಿಮೋಗ್ಲೋಬಿನ್ ಇದೆ ಎಂಬುದನ್ನು ಇದು ತೋರಿಸುತ್ತದೆ.','यह एक लाल रक्त कोशिका में हीमोग्लोबिन की औसत मात्रा बताता है।',redIndexSource)
term('mchc|mean corpuscular hemoglobin concentration|mean corpuscular haemoglobin concentration','This tells you how concentrated the haemoglobin is inside red blood cells.','ಕೆಂಪು ರಕ್ತಕಣಗಳಲ್ಲಿ ಹಿಮೋಗ್ಲೋಬಿನ್ ಎಷ್ಟು ಸಾಂದ್ರವಾಗಿದೆ ಎಂಬುದನ್ನು ಇದು ತೋರಿಸುತ್ತದೆ.','यह लाल रक्त कोशिकाओं में हीमोग्लोबिन की सांद्रता बताता है।',redIndexSource)
term('rdw|red cell distribution width','This describes how much your red blood cells vary in size.','ಕೆಂಪು ರಕ್ತಕಣಗಳ ಗಾತ್ರ ಎಷ್ಟು ಬದಲಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ಇದು ತೋರಿಸುತ್ತದೆ.','यह बताता है कि लाल रक्त कोशिकाओं के आकार में कितना अंतर है।','rdw-red-cell-distribution-width')
term('mpv|mean platelet volume','This is the average size of the platelets in your blood.','ಇದು ರಕ್ತದಲ್ಲಿನ ಪ್ಲೇಟ್‌ಲೆಟ್‌ಗಳ ಸರಾಸರಿ ಗಾತ್ರ.','यह खून में प्लेटलेट्स का औसत आकार बताता है।','mpv-blood-test')
term('esr|erythrocyte sedimentation rate','This measures how fast red blood cells settle in a tube. It cannot identify a cause on its own.','ಪರೀಕ್ಷಾ ನಳಿಕೆಯಲ್ಲಿ ಕೆಂಪು ರಕ್ತಕಣಗಳು ಎಷ್ಟು ಬೇಗ ಕೆಳಗಿಳಿಯುತ್ತವೆ ಎಂದು ಇದು ಅಳೆಯುತ್ತದೆ. ಇದೊಂದರಿಂದ ಕಾರಣ ತಿಳಿಯುವುದಿಲ್ಲ.','यह जाँच मापती है कि नली में लाल रक्त कोशिकाएँ कितनी तेज़ी से नीचे बैठती हैं। इससे अकेले कारण पता नहीं चलता।','erythrocyte-sedimentation-rate-esr')
for(const [name,en,kn,hi] of [
 ['neutrophils','These white blood cells help fight infections.','ಈ ಬಿಳಿ ರಕ್ತಕಣಗಳು ಸೋಂಕಿನ ವಿರುದ್ಧ ಹೋರಾಡುತ್ತವೆ.','ये सफेद रक्त कोशिकाएँ संक्रमण से लड़ती हैं।'],
 ['lymphocytes','These white blood cells help recognise and fight germs.','ಈ ಬಿಳಿ ರಕ್ತಕಣಗಳು ರೋಗಾಣುಗಳನ್ನು ಗುರುತಿಸಿ ಹೋರಾಡಲು ನೆರವಾಗುತ್ತವೆ.','ये सफेद रक्त कोशिकाएँ कीटाणुओं को पहचानने और उनसे लड़ने में मदद करती हैं।'],
 ['monocytes','These white blood cells help remove germs and dead cells.','ಈ ಬಿಳಿ ರಕ್ತಕಣಗಳು ರೋಗಾಣು ಮತ್ತು ಸತ್ತ ಜೀವಕೋಶಗಳನ್ನು ತೆಗೆದುಹಾಕಲು ನೆರವಾಗುತ್ತವೆ.','ये सफेद रक्त कोशिकाएँ कीटाणुओं और मृत कोशिकाओं को हटाने में मदद करती हैं।'],
 ['eosinophils','These white blood cells help fight parasites and take part in allergic reactions.','ಈ ಬಿಳಿ ರಕ್ತಕಣಗಳು ಪರಾವಲಂಬಿಗಳ ವಿರುದ್ಧ ಹೋರಾಡುತ್ತವೆ ಮತ್ತು ಅಲರ್ಜಿಯ ಪ್ರತಿಕ್ರಿಯೆಯಲ್ಲಿ ಭಾಗವಹಿಸುತ್ತವೆ.','ये सफेद रक्त कोशिकाएँ परजीवियों से लड़ती हैं और एलर्जी की प्रतिक्रियाओं में शामिल होती हैं।'],
 ['basophils','These white blood cells release substances during allergic reactions.','ಅಲರ್ಜಿಯ ಪ್ರತಿಕ್ರಿಯೆಯಲ್ಲಿ ಈ ಬಿಳಿ ರಕ್ತಕಣಗಳು ಕೆಲವು ವಸ್ತುಗಳನ್ನು ಬಿಡುಗಡೆ ಮಾಡುತ್ತವೆ.','एलर्जी की प्रतिक्रिया के दौरान ये सफेद रक्त कोशिकाएँ कुछ पदार्थ छोड़ती हैं।']
]){
 term(name,en,kn,hi,'blood-differential')
 const singular=name.slice(0,-1)
 term('absolute '+singular+' count|absolute '+name,en+' This is a count per volume of blood.',kn+' ಇದು ನಿರ್ದಿಷ್ಟ ಪ್ರಮಾಣದ ರಕ್ತದಲ್ಲಿರುವ ಈ ಕಣಗಳ ಸಂಖ್ಯೆ.',hi+' यह निश्चित मात्रा के खून में इन कोशिकाओं की संख्या है।','blood-differential')
 term(name+' %|'+name+'%|'+singular+' percentage',en+' This is their share of all white blood cells.',kn+' ಇದು ಎಲ್ಲಾ ಬಿಳಿ ರಕ್ತಕಣಗಳಲ್ಲಿ ಇವುಗಳ ಪಾಲು.',hi+' यह कुल सफेद रक्त कोशिकाओं में इनका हिस्सा है।','blood-differential')
}
