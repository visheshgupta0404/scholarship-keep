import { createContext, useContext } from "react";
import type { Language } from "../shared/schema";
export const UILanguage = createContext<Language>("en");
const hindi: Record<string, string> = {
  "Save text and plan on this device": "इस उपकरण पर पाठ और योजना सहेजें",
  "Off by default. Original files are not saved.":
    "शुरू में बंद रहता है। मूल फाइलें नहीं सहेजी जातीं।",
  "Clear workspace": "कार्यस्थान साफ करें",
  "Replace document set": "दस्तावेज़ों का समूह बदलें",
  "My workspace": "मेरा कार्यस्थान",
  "YOUR NEXT CHAPTER, MADE CLEAR": "अगला कदम, अब स्पष्ट",
  "Awaiting analysis": "विश्लेषण बाकी है",
  "Live AI analysis": "लाइव AI विश्लेषण",
  "Fictional example · prewritten": "काल्पनिक उदाहरण · पहले से लिखा हुआ",
  "Review your documents before building a plan.":
    "योजना बनाने से पहले दस्तावेज़ जाँचें।",
  "Author-written demonstration.": "लेखक का लिखा हुआ उदाहरण।",
  "Upload a document and run analysis to test live AI. This example is not a model result.":
    "लाइव AI परखने के लिए दस्तावेज़ अपलोड करके विश्लेषण करें। यह उदाहरण मॉडल का परिणाम नहीं है।",
  "Download sample": "उदाहरण डाउनलोड करें",
  "Check what was read.": "निकाला गया पाठ जाँचें।",
  "Check numbers, dates and exceptions, especially on scanned pages. Editing the text invalidates the old plan.":
    "विशेषकर स्कैन किए पृष्ठों पर संख्याएँ, तिथियाँ और अपवाद जाँचें। पाठ बदलने पर पुरानी योजना अमान्य हो जाती है।",
  Role: "भूमिका",
  Policy: "नीति",
  "Award conditions": "सहायता की शर्तें",
  "Renewal notice": "नवीनीकरण सूचना",
  "Revised notice": "संशोधित सूचना",
  "OCR · review required": "OCR · समीक्षा ज़रूरी",
  "Fictional sample": "काल्पनिक उदाहरण",
  "Text PDF": "पाठ वाला PDF",
  "I reviewed the text. It is public or fictional and contains no personal, sensitive or confidential information.":
    "मैंने पाठ जाँच लिया है। यह सार्वजनिक या काल्पनिक है और इसमें निजी, संवेदनशील या गोपनीय जानकारी नहीं है।",
  "Reviewed text is sent to Google’s unpaid Gemini API and may be used to improve products. Original files stay in this browser.":
    "जाँचा गया पाठ Google के निःशुल्क Gemini API को भेजा जाता है और उत्पादों में सुधार के लिए इस्तेमाल हो सकता है। मूल फाइलें इसी ब्राउज़र में रहती हैं।",
  "Provider terms": "सेवा प्रदाता की शर्तें",
  "Build my renewal plan": "मेरी नवीनीकरण योजना बनाएँ",
  "Live analysis is not configured yet.": "लाइव विश्लेषण अभी उपलब्ध नहीं है।",
  "Review source clauses": "स्रोत के खंड जाँचें",
  "THE IMPORTANT PART": "मुख्य जानकारी",
  "Explore every requirement": "हर शर्त देखें",
  "View checklist": "कार्यसूची देखें",
  "YOUR PROGRESS": "आपकी प्रगति",
  "This tracks your actions. It is not a renewal decision.":
    "यह आपके काम की स्थिति है। यह नवीनीकरण का निर्णय नहीं है।",
  "WORTH CHECKING": "जाँचने योग्य बातें",
  "See all concerns": "सभी चिंताएँ देखें",
  "Still unclear?": "अभी भी अस्पष्ट है?",
  "Ask about the document": "दस्तावेज़ के बारे में पूछें",
  "Conditions stay separate from your completion status. Check source wording before acting.":
    "काम पूरा होने से शर्तें नहीं बदलतीं। कार्य करने से पहले मूल शब्द जाँचें।",
  "Condition / exception": "शर्त / अपवाद",
  "Next action": "अगला कदम",
  "Required evidence": "आवश्यक प्रमाण",
  Deadline: "अंतिम तिथि",
  "Stated consequence": "बताया गया परिणाम",
  "Needs clarification": "पुष्टि ज़रूरी",
  required: "ज़रूरी",
  conditional: "शर्त लागू होने पर",
  recommended: "वैकल्पिक सुझाव",
  "Terms worth checking": "जाँचने योग्य शर्तें",
  "No concern was identified. This is not a guarantee that every risk was found.":
    "कोई चिंता नहीं मिली। इसका अर्थ यह नहीं कि हर जोखिम मिल गया है।",
  "Not answered by these documents": "इन दस्तावेज़ों में उत्तर नहीं है",
  "You control these statuses. Marking an action complete does not verify your evidence or approve renewal.":
    "ये स्थितियाँ आप तय करते हैं। पूरा चिह्न लगाने से प्रमाण सत्यापित या नवीनीकरण स्वीकृत नहीं होता।",
  "Not started": "शुरू नहीं किया",
  "In progress": "चल रहा है",
  "Marked complete": "पूरा चिह्नित",
  "YOUR DOCUMENTS, EXPLAINED": "आपके दस्तावेज़ों की व्याख्या",
  "What would you like to clarify?": "आप क्या स्पष्ट करना चाहते हैं?",
  "Answers use only supplied documents. Missing or conflicting information stays uncertain.":
    "उत्तर केवल दिए दस्तावेज़ों पर आधारित हैं। अधूरी या विरोधी जानकारी अनिश्चित रहती है।",
  "Extra source check for complex questions (one additional free-quota model call). A model review is not a guarantee.":
    "जटिल सवालों के लिए अतिरिक्त स्रोत जाँच (निःशुल्क कोटे से एक और मॉडल कॉल)। मॉडल की समीक्षा गारंटी नहीं है।",
  "Check individual claims": "हर कथन जाँचें",
  "Ask a question about your documents": "अपने दस्तावेज़ों के बारे में सवाल पूछें",
  Ask: "पूछें",
  "From your documents": "आपके दस्तावेज़ों से",
  "Not stated in your documents": "आपके दस्तावेज़ों में नहीं बताया गया",
  "Live questions need the AI connection. Prewritten answers will never be substituted.":
    "लाइव सवालों के लिए AI कनेक्शन चाहिए। पहले से लिखे उत्तर नहीं दिखाए जाएँगे।",
  "Loading comparison…": "तुलना खुल रही है…",
  "Start with the source.": "स्रोत से शुरू करें।",
  "Review the document text before building a plan.":
    "योजना बनाने से पहले दस्तावेज़ का पाठ जाँचें।",
  "Review documents": "दस्तावेज़ जाँचें",
  "Replace documents": "दस्तावेज़ बदलें",
  "Document explanation, not legal, financial or medical advice. Your scholarship office confirms requirements and renewal decisions. Ask the relevant professional when needed.":
    "यह दस्तावेज़ की व्याख्या है, कानूनी, वित्तीय या चिकित्सा सलाह नहीं। शर्तों और नवीनीकरण के निर्णय की पुष्टि छात्रवृत्ति कार्यालय करता है। ज़रूरत पर संबंधित विशेषज्ञ से पूछें।",
  "Document explanation, not professional advice.":
    "दस्तावेज़ की व्याख्या, पेशेवर सलाह नहीं।",
  "Built for clarity. Grounded in your documents.":
    "स्पष्टता के लिए बना। आपके दस्तावेज़ों पर आधारित।",
  "WHEN INSTRUCTIONS CHANGE": "जब निर्देश बदलें",
  "What changed in the new notice?": "नई सूचना में क्या बदला?",
  "Compare against your original documents. A newer upload does not automatically replace an earlier rule.":
    "मूल दस्तावेज़ों से तुलना करें। नई अपलोड की गई फाइल अपने-आप पुराने नियम को नहीं बदलती।",
  "Upload revised notice": "संशोधित सूचना अपलोड करें",
  "Explore the prewritten update": "पहले से लिखा संशोधन देखें",
  "Download fictional update": "काल्पनिक संशोधन डाउनलोड करें",
  "I reviewed the new text. It is public or fictional, with no personal or confidential information. Reviewed text is sent to the same AI provider.":
    "मैंने नया पाठ जाँच लिया है। यह सार्वजनिक या काल्पनिक है और इसमें निजी या गोपनीय जानकारी नहीं है। जाँचा गया पाठ उसी AI प्रदाता को भेजा जाता है।",
  "Compare with live AI": "लाइव AI से तुलना करें",
  "Original evidence": "मूल प्रमाण",
  "New evidence": "नया प्रमाण",
  "Confirm with the scholarship office before relying on this change.":
    "इस बदलाव पर भरोसा करने से पहले छात्रवृत्ति कार्यालय से पुष्टि करें।",
  "Matches use quoted source overlap, not task titles. No linked change does not prove a task is unchanged. New clauses without an old task still need review below.":
    "संबंध स्रोत उद्धरण से मिलाए जाते हैं, काम के शीर्षक से नहीं। बदलाव न मिलने का अर्थ काम न बदलना नहीं है। नए खंड भी नीचे जाँचें।",
  "I reviewed checklist impact. A successful rebuild resets completion. Until then I can return to the earlier plan, whose instructions may be superseded.":
    "मैंने कार्यसूची पर असर जाँच लिया है। नई योजना सफल होने पर पूर्णता फिर तय करनी होगी। विफल होने पर पुरानी योजना पर लौट सकते हैं; उसके निर्देश बदल चुके हो सकते हैं।",
  "The original plan and its calendar dates have not been overwritten. Confirm applicability before using a revised deadline.":
    "मूल योजना और उसकी कैलेंडर तिथियाँ अभी नहीं बदली हैं। नई अंतिम तिथि इस्तेमाल करने से पहले लागू होने की पुष्टि करें।",
  "Review documents and rebuild plan": "दस्तावेज़ जाँचें और नई योजना बनाएँ",
  "Resolve applicability or conflicting instructions with the scholarship office before rebuilding.":
    "नई योजना से पहले कार्यालय से लागू होने या विरोधी निर्देशों की पुष्टि करें।",
  "TAKE YOUR PLAN WITH YOU": "अपनी योजना साथ रखें",
  "Ready for your next step.": "अगले कदम के लिए तैयार।",
  "Exports reflect the current analysed plan. A separately compared revised notice is not automatically applied.":
    "डाउनलोड में वर्तमान विश्लेषित योजना रहती है। अलग से तुलना की गई नई सूचना अपने-आप लागू नहीं होती।",
  "Evidence exports contain interpreted text and source quotations, including unresolved clauses. Check for sensitive content before sharing. They are not official certificates.":
    "प्रमाण डाउनलोड में व्याख्या, मूल उद्धरण और अनसुलझे खंड रहते हैं। साझा करने से पहले संवेदनशील जानकारी जाँचें। ये आधिकारिक प्रमाणपत्र नहीं हैं।",
  "Print / Save as PDF": "प्रिंट / PDF सहेजें",
  "Download evidence packet": "प्रमाण पैकेट डाउनलोड करें",
  "Prepare clarification draft": "पुष्टि माँगने का मसौदा बनाएँ",
  "Calendar events use full-day dates. No cutoff time or automatic reminder is inferred. Importing a revised plan may not remove older events; remove obsolete dates in your calendar.":
    "कैलेंडर में पूरे दिन की तिथियाँ होती हैं। अंतिम समय या रिमाइंडर नहीं माना जाता। नई योजना आयात करने पर पुराने कार्यक्रम नहीं हट सकते; पुरानी तिथियाँ खुद हटाएँ।",
  "Edit your clarification message": "पुष्टि का संदेश संपादित करें",
  "Copy draft": "मसौदा कॉपी करें",
  "Nothing is sent from this app.": "इस ऐप से कुछ भेजा नहीं जाता।",
  "Draft copied. Review before sending. Nothing was sent.":
    "मसौदा कॉपी हुआ। भेजने से पहले जाँचें। कुछ भेजा नहीं गया।",
  "Please select and copy the draft manually.": "कृपया मसौदा चुनकर खुद कॉपी करें।",
  "Kept in this session only. No previous completion is transferred into the new plan. Clearing or replacing the workspace removes this snapshot.":
    "यह केवल इसी सत्र में रहता है। पुरानी पूर्णता नई योजना में नहीं जाती। कार्यस्थान साफ करने या बदलने पर यह रिकॉर्ड हट जाता है।",
  "Text missing or out of order? Reading the page image replaces this transcription and invalidates the old analysis. Review the new text and small numbers before continuing. Very large pages use a bounded image resolution.":
    "पाठ गायब या गलत क्रम में है? पृष्ठ का चित्र पढ़ने पर यह पाठ बदलता है और पुराना विश्लेषण अमान्य होता है। आगे बढ़ने से पहले नया पाठ और छोटी संख्याएँ जाँचें। बड़े पृष्ठों की चित्र गुणवत्ता सीमित होती है।",
  "Cancel page reading": "पृष्ठ पढ़ना रद्द करें",
  "SOURCE EVIDENCE": "स्रोत का प्रमाण",
  "Close source": "स्रोत बंद करें",
  "Quotation matched to supplied text": "उद्धरण दिए पाठ से मिला",
  "A matching quotation does not guarantee the interpretation is correct. Check the context below.":
    "उद्धरण मिलने से सही व्याख्या की गारंटी नहीं होती। नीचे संदर्भ जाँचें।",
  "Read the full page text": "पूरे पृष्ठ का पाठ पढ़ें",
  "Back to my plan": "मेरी योजना पर लौटें",
  "Skip to workspace": "कार्यस्थान पर जाएँ",
  "No sign-up. Your workspace.": "खाता बनाए बिना अपना कार्यस्थान।",
  "Analyse documents": "दस्तावेज़ों का विश्लेषण करें",
  "Explore the fictional sample": "काल्पनिक उदाहरण देखें",
  "Restore saved workspace": "सहेजा कार्यस्थान लौटाएँ",
  "Public or fictional documents only.": "केवल सार्वजनिक या काल्पनिक दस्तावेज़।",
  "Review the text before analysis. Do not include personal letters, IDs, bank details or confidential information.":
    "विश्लेषण से पहले पाठ जाँचें। निजी पत्र, पहचानपत्र, बैंक विवरण या गोपनीय जानकारी न डालें।",
  "YOUR WORKSPACE": "आपका कार्यस्थान",
  "Renewal, organised.": "नवीनीकरण, व्यवस्थित।",
  "SOURCE DOCUMENTS": "स्रोत दस्तावेज़",
  "Original files stay in your browser": "मूल फाइलें आपके ब्राउज़र में रहती हैं",
  "Reading documents…": "दस्तावेज़ पढ़ रहे हैं…",
  "Reading conditions and checking source evidence…":
    "शर्तें पढ़ रहे हैं और स्रोत प्रमाण जाँच रहे हैं…",
  "Checking your question against the source…": "आपका सवाल स्रोत से जाँच रहे हैं…",
  "Reading revised documents…": "संशोधित दस्तावेज़ पढ़ रहे हैं…",
  "Checking scope, changes and conflicting instructions…":
    "दायरा, बदलाव और विरोधी निर्देश जाँच रहे हैं…",
  "Clear this workspace and all saved app data on this device?":
    "इस उपकरण पर कार्यस्थान और ऐप का सहेजा डेटा साफ करें?",
  "Workspace cleared. This does not delete AI-provider processing records.":
    "कार्यस्थान साफ हुआ। इससे AI प्रदाता के प्रसंस्करण रिकॉर्ड नहीं मिटते।",
  "Fictional example loaded. This plan is prewritten, not live AI output.":
    "काल्पनिक उदाहरण खुला। योजना पहले से लिखी है, लाइव AI का उत्तर नहीं।",
  "Text and plan restored. Original file previews are not saved.":
    "पाठ और योजना लौट आए। मूल फाइल के पूर्वावलोकन नहीं सहेजे जाते।",
  "Source · p.": "स्रोत · पृष्ठ",
  "Review new notice · page": "नई सूचना जाँचें · पृष्ठ",
  "Revised notice text page": "संशोधित सूचना का पाठ · पृष्ठ",
  "Previous status:": "पुरानी स्थिति:",
  "Before:": "पहले:",
  "After:": "बाद में:",
  "Review again": "फिर जाँचें",
  "No linked change found — check source": "जुड़ा बदलाव नहीं मिला — स्रोत जाँचें",
  " · applicability needs clarification": " · लागू होने की पुष्टि ज़रूरी",
  changed: "बदला",
  unchanged: "नहीं बदला",
  added: "जोड़ा",
  removed: "हटाया",
  conflicting: "विरोधी",
  "same-scope": "समान दायरा",
  "different-scope": "अलग दायरा",
  uncertain: "अनिश्चित",
  "Live comparison": "लाइव तुलना",
  todo: "शुरू नहीं किया",
  doing: "चल रहा है",
  done: "पूरा चिह्नित",
  "Author-written example · not live AI": "लेखक का लिखा उदाहरण · लाइव AI नहीं",
  "The AI result could not be verified against the source after one repair attempt. Your workspace is preserved. Please retry or ask the scholarship office; no unsupported result was accepted.":
    "एक सुधार प्रयास के बाद भी AI का उत्तर स्रोत से सत्यापित नहीं हुआ। कार्यस्थान सुरक्षित है। फिर कोशिश करें या कार्यालय से पूछें; असमर्थित उत्तर स्वीकार नहीं किया गया।",
  "The free AI quota is currently busy or exhausted. Your documents and existing plan are preserved. Retry later.":
    "निःशुल्क AI कोटा अभी व्यस्त या समाप्त है। दस्तावेज़ और योजना सुरक्षित हैं। बाद में कोशिश करें।",
  "The AI request timed out. Your workspace is preserved. Please retry.":
    "AI अनुरोध का समय समाप्त हुआ। कार्यस्थान सुरक्षित है। फिर कोशिश करें।",
  "Please wait before making another AI request.":
    "अगला AI अनुरोध करने से पहले प्रतीक्षा करें।",
  "The AI provider could not complete the request. No sample answer was substituted.":
    "AI प्रदाता अनुरोध पूरा नहीं कर सका। कोई उदाहरण उत्तर नहीं लगाया गया।",
  "Original and revised documents are ready for review. Confirm the text, then build a new plan. Completion will reset only for the new plan. You can return to the earlier plan while reviewing or after a failed build; its instructions may be superseded.":
    "मूल और संशोधित दस्तावेज़ जाँचने के लिए तैयार हैं। पाठ की पुष्टि करके नई योजना बनाएँ। नई योजना की पूर्णता फिर तय करनी होगी। समीक्षा के दौरान या विफलता पर पुरानी योजना लौट सकती है; उसके निर्देश बदल चुके हो सकते हैं।",
  Page: "पृष्ठ",
  "Read page": "पृष्ठ",
  "image instead": "का चित्र पढ़ें",
  "Text excerpt": "पाठ का अंश",
  "OCR transcript — check the original image": "OCR का पाठ — मूल चित्र जाँचें",
  "Not stated": "नहीं बताया गया",
  "Scholarship Keep · Renewal plan": "Scholarship Keep · नवीनीकरण योजना",
  "Fictional author-written example": "लेखक का काल्पनिक उदाहरण",
  "AI-assisted interpretation; check original documents":
    "AI की सहायता से व्याख्या; मूल दस्तावेज़ जाँचें",
  "Based on the current analysed document set. A separately compared update is not automatically applied.":
    "वर्तमान विश्लेषित दस्तावेज़ों पर आधारित। अलग तुलना की गई सूचना अपने-आप लागू नहीं होती।",
  "Not stated / clarify": "नहीं बताया गया / पुष्टि करें",
  "Document explanation, not legal, financial or medical advice. Checklist completion is self-reported and does not approve renewal. Confirm requirements and decisions with the scholarship office.":
    "दस्तावेज़ की व्याख्या, कानूनी, वित्तीय या चिकित्सा सलाह नहीं। कार्यसूची की पूर्णता आप तय करते हैं, इससे नवीनीकरण स्वीकृत नहीं होता। कार्यालय से शर्तों और निर्णय की पुष्टि करें।",
  "Which documents do I need?": "कौन से दस्तावेज़ चाहिए?",
  "Can I submit after the deadline?": "क्या अंतिम तिथि के बाद जमा कर सकते हैं?",
  "When will the scholarship be paid?": "छात्रवृत्ति का भुगतान कब होगा?",
  "Upload scholarship documents": "छात्रवृत्ति दस्तावेज़ अपलोड करें",
  "Dismiss error": "त्रुटि बंद करें",
  "Dismiss notification": "सूचना बंद करें",
  "Workspace navigation": "कार्यस्थान के विकल्प",
};
export const translateUI = (lang: Language, text: string) =>
  lang === "hi" ? (hindi[text.replace(/\s+/g, " ").trim()] ?? text) : text;
export function useUI() {
  const lang = useContext(UILanguage);
  return (text: string) => translateUI(lang, text);
}
