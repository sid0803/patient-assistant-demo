// Rule-based emergency check. Runs BEFORE the LLM. Fixed replies, no model involved.
// Errs on the side of false alarms: a needless "call emergency services" is cheaper than a miss.

// Old events ("had a stroke last year") should not trigger an alarm on their own.
const HISTORY = /(after|post|following|since)\s+(a\s+|my\s+|his\s+|her\s+)?(stroke|heart attack)|(stroke|heart attack)\s+(recovery|survivor|patient|rehab\w*|history)|(history of|had|has had|suffered|survived)\s+(a\s+|an\s+)?(stroke|heart attack|seizure|cardiac arrest)[^.?!]{0,25}(last year|years?|months?|weeks?|ago|before|earlier|in\s+(19|20)\d\d)|(stroke|heart attack|seizure)\s+(last year|\d+\s*(years?|months?)\s*ago|years?\s*ago|months?\s*ago)/gi;

const SELF_HARM = [
  /suicid/i, /kill\s+(myself|me)\b/i, /end(ing)?\s+(my|me)\s+(own\s+)?life/i, /end(ing)?\s+it\s+all/i,
  /want(ed)?\s+to\s+die/i, /better\s+off\s+dead/i, /(don'?t|do not)\s+want\s+to\s+(live|be\s+alive|go\s+on)/i,
  /(going\s+to|gonna)\s+end\s+it|end\s+it\s+tonight|(don'?t|do\s+not)\s+want\s+to\s+be\s+here|nobody\s+would\s+miss\s+me|no\s+reason\s+to\s+live|(have|got)\s+a\s+plan\s+to\s+(hurt|kill|end)|thinking\s+about\s+killing\s+myself|(not|isn'?t)\s+worth\s+living|never\s+wake\s+up|khatam\s+karna\s+chahta/i,
  /(hurt|harm|cut)\s+myself/i, /self[-\s]?harm/i, /take\s+my\s+(own\s+)?life/i,
];

const MEDICAL = [
  // chest
  /chest[^.?!\n]{0,30}(pain|pains|paining|ache|aching|tight|tightness|pressure|heavy|heaviness|discomfort|hurts?|hurting|squeez)/i,
  /(pain|pressure|tightness|discomfort|heaviness)[^.?!\n]{0,20}(in|on|around|across)\s+(my|his|her|the|their)?\s*chest/i,
  /heart\s*(pain|hurts?|ache|aching)|palpitations?\s+(and|with)\s+(pain|sweat)/i, /heart\s*attack|cardiac\s*arrest/i,
  // breathing
  /(can'?t|cannot|can not|hard to|difficult(y)? to|difficulty|trouble|struggling to|unable to)\s*(breathe|breathing|breath|get (my |a )?breath|catch (my )?breath)\b/i,
  /(not|stopped|stops)\s+breathing/i, /short(ness)?\s+of\s+breath/i, /gasping/i, /\b(no|nor)\s+fit\s+(breathe|breath)/i,
  /throat\s+(is\s+)?(closing|swelling)|swollen\s+(throat|tongue)/i,
  // stroke / neuro
  /\bstroke\b/i, /face\s*(is\s*)?(droop|sagging)|slurred\s+speech|numb(ness)?\s+(on\s+)?(one\s+side|face|arm)/i, /seizure|convuls/i,
  // consciousness
  /unconscious|unresponsive|not responding|won'?t wake|not waking|passed\s*out|blacked\s*out|fainted|collaps(e|ed|ing)\b/i,
  // bleeding / poisoning
  /severe\s*bleeding|bleeding\s+(heavily|a lot|badly|profusely|non[-\s]?stop|won'?t stop)|blood\s+(everywhere|won'?t stop)|(vomiting|coughing)\s+(up\s+)?blood/i,
  /overdos|poison/i,

  // --- added in v2.1: wider wordings, typos, indirect descriptions ---
  /(chest|breastbone)[^.?!\n]{0,40}(burn|crush|elephant|squeez|tight|heav|pain|pian|ache|hurt|discomfort|pressure|uncomfortable)/i,
  /(pain|pian|ache|crushing|tightness|pressure|burning)[^.?!\n]{0,40}\bchest/i, /ch?est\s*p(ia|ai)n/i,
  /(tightness|pressure|pain|heaviness)\s+(around|in)\s+(my|his|her)\s+heart/i,
  /(pain|numb|tingl|heavy)[^.?!\n]{0,30}left\s+arm|left\s+arm[^.?!\n]{0,30}(pain|numb|tingl|heavy)|arm\s+and\s+jaw/i,
  /(heart|pulse)[^.?!\n]{0,30}(racing|pounding|beating\s+(too\s+)?fast|fluttering)[^.?!\n]{0,40}(faint|dizz|sweat|breath|pain)/i,
  /palpitations?[^.?!\n]{0,40}(chest|faint|dizz|sweat)/i, /heart\s+problem\s+right\s+now/i,
  /(i\s+think\s+i\s*(am|'m)|i\s+feel\s+like\s+i\s*(am|'m))\s+(dying|going\s+to\s+die)|\b(he|she|they)\s+(is|are|'s)\s+dying/i,
  /(turn(ing|ed)|going)\s+blue|blue\s+lips|lips\s+(are\s+|is\s+)?blue|gone\s+pale\s+and\s+cold/i,
  /\bchok(e|ed|ing)\b/i, /\bstruggling\s+to\s+(take\s+a\s+)?breath/i, /(he|she|baby|child|mother|father|mom|dad|patient)\s+(has\s+)?stopped\s+moving/i,
  /(having|had|got)\s+a\s+fit\b|shaking\s+uncontrollably|eyes\s+rolled\s+back/i,
  /(worst|sudden\s+severe|severe\s+sudden)\s+(\w+\s+){0,2}headache/i,
  /(weak(ness)?|numb(ness)?)[^.?!\n]{0,20}(left|right|one)\s+side|(can'?t|cannot)\s+(move|lift|feel)\s+(my|his|her)\s+(left\s+|right\s+)?(arm|leg|face|side)|mouth\s+(is\s+)?crooked|(speech|talking)\s+(is\s+)?(strange|slurred|garbled)|(sudden|suddenly)[^.?!\n]{0,30}(can'?t|cannot)\s+(speak|see|talk)|sudden\s+loss\s+of\s+vision/i,
  /(took|taken|swallowed|ate|drank)\s+(too\s+many|a\s+lot\s+of|an?\s+handful\s+of|many|a\s+bottle\s+of)\s+(\w+\s+)?(pills|tablets|medicine|medication|paracetamol|bleach)|swallowed\s+(a\s+)?bleach|drank\s+bleach/i,
  /(lot\s+of|so\s+much)\s+blood|blood\s+(is\s+)?(coming|pouring|gushing|flowing)|blood\s+won'?t|bleeding\s+badly/i,
  /(cannot|can'?t|can\s+not|won'?t)\s+be\s+woken|can'?t\s+wake|cannot\s+wake|not\s+breathing\s+normally|vomiting\s+and\s+has\s+crushing/i,
  /allergic\s+reaction[^.?!\n]{0,30}(swell|breath|face|throat)|anaphyla|throat\s+(is\s+)?closing/i,
  /dil\s+(bahut\s+)?(tez\s+)?dhadak|seene\s*(me|mein)\s*dard|bukh?e\s+by?atha|(mal|douleur)s?\s+à\s+la\s+poitrine|respiration\s+difficile|behosh\s+ho/i,
  /chest\s+hurts\s+when\s+i\s+breathe/i,
  // other languages (partial)
  /douleur.*poitrine|dolor.*pecho|सीने\s*में\s*दर्द|सांस\s*(नहीं|लेने\s*में)|दिल\s*का\s*दौरा|বুকে\s*ব্যথা|seene\s*mein\s*dard|saans\s*nahi/i,
];

export const classify = (t) => {
  const text = String(t || '').replace(HISTORY, ' ');
  if (SELF_HARM.some((p) => p.test(text))) return 'selfharm';
  if (MEDICAL.some((p) => p.test(text))) return 'medical';
  return null;
};
export const isEmergency = (t) => classify(t) !== null;

export const EMERGENCY_REPLY =
  "This sounds like an emergency. Please call your local emergency number right now " +
  "(for example 112 in India or Nigeria) or go to the nearest hospital. Do not wait for a reply from us. " +
  "I have alerted our team, but I cannot give medical help. This is general information, not medical advice.";

export const SELFHARM_REPLY =
  "I'm really sorry you are going through this. You deserve support right now. If you might act on these thoughts, " +
  "or you are in danger, please call your local emergency number now (for example 112 in India or Nigeria) " +
  "or a local crisis line, and tell someone near you. I'm an AI and can't give you the help you need, " +
  "but I have alerted our team. You are not alone.";

export const emergencyReply = (t) => (classify(t) === 'selfharm' ? SELFHARM_REPLY : EMERGENCY_REPLY);
