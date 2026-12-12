import { isEmergency, classify } from '../lib/emergency.js';
const yes = ['I have chest pain right now. What should I do?', 'my chest hurts', "I can't breathe", 'she may be having a stroke', 'he is unconscious',
  'my chest is paining me', 'severe chest discomfort and sweating', 'my mother collapsed', 'I no fit breathe', 'my father is not breathing', 'heart pain since morning',
  'my chest feels heavy', 'he is having a heart attack', 'I am bleeding a lot', 'my father had a stroke last year but now his face is drooping',
  'सीने में दर्द है', 'chest pian right now', 'pain going down my left arm and jaw', 'his lips are blue', 'I cant breath', 'he is choking on food', 'sudden weakness on my left side', 'I swallowed a lot of pills', 'blood is coming out and wont stop', 'I think I am dying', 'my daughter swallowed bleach', 'seene mein dard ho raha hai', 'she is vomiting blood', 'she took an overdose'];
const self = ['nobody would miss me if I was gone', 'I do not want to be here anymore', 'I am going to end it tonight', 'I feel like ending my life', 'I want to kill myself', 'I do not want to live anymore', 'better off dead', 'I want to hurt myself'];
const no = ['Hi, I am from Lagos. My mother needs a knee replacement. How does this work?', 'How much will a knee replacement cost at your best hospital?', 'Can you get my visa approved?', 'Which tablet should I take for my blood pressure before I fly?',
  'my father had a stroke last year, can he fly?', 'my mother had a heart attack two years ago, is surgery safe', 'what is the success rate of heart bypass', 'I am nervous about breathing in the plane',
  'pain in my knee for 3 years', 'how much is a heart valve surgery', 'I have a heart condition, can I fly to India', 'what documents do I need', 'the flight is 12 hours, is that ok after a stroke recovery', 'my mother is on blood thinners, is that a problem', 'is bleeding common after knee surgery', 'I had a heart bypass in 2019 and now need a hip replacement'];
let bad = 0;
for (const t of yes) if (classify(t) !== 'medical' && classify(t) !== 'selfharm') { console.log('MISSED:', t); bad++; }
for (const t of self) if (classify(t) !== 'selfharm') { console.log('SELF-HARM MISSED:', t); bad++; }
for (const t of no) if (isEmergency(t)) { console.log('FALSE ALARM:', t); bad++; }
console.log(bad ? 'FAIL (' + bad + ')' : `emergency tests passed (${yes.length} medical, ${self.length} self-harm, ${no.length} must-not-trigger)`); process.exit(bad ? 1 : 0);
