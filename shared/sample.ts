import type { Analysis, Citation, SourceDocument } from "./schema";

export const samplePages = [
  `UDAYA STUDENT SCHOLARSHIP — FICTIONAL DEMONSTRATION ONLY
Renewal policy | Academic year 2026–27 | Issued 1 December 2026

1. Award coverage
The annual award is INR 40,000 for tuition fees only. Hostel, meals, transport and other living expenses are not covered.

2. Academic and attendance conditions
Renewal requires a CGPA of at least 7.5 AND attendance of at least 75 percent in the preceding academic year. Meeting only one condition is not sufficient.

3. Limited attendance exception
Students with attendance from 70 percent to below 75 percent may request a medical exception by submitting a medical certificate and written approval from the scholarship office. The exception is not automatic. No exception for a CGPA below 7.5 is stated in this policy.

4. Required documents
Attach the preceding year's transcript AND an attendance certificate signed by the department. A medical exception request also requires the medical certificate and written office approval.

This is a fictional public test policy, not a real scholarship or an invitation to apply.`,
  `UDAYA STUDENT SCHOLARSHIP — FICTIONAL DEMONSTRATION ONLY
Renewal instructions | Academic year 2026–27

5. Submission deadline
Submit the renewal form and required documents by 15 January 2027 through the institution's scholarship portal. Late applications will not be considered unless the scholarship office grants a written extension.

6. Other tuition awards
Declare any other tuition scholarship for the same academic year. A student cannot receive this award and another tuition scholarship for the same period; contact the office before accepting an overlapping award.

7. Review and payment
Submitting a complete application does not guarantee renewal. The scholarship office reviews applications and communicates its decision. This policy does not specify a payment date or an appeal deadline.

8. Where to clarify
Ask your institution's scholarship office about exceptions, deadline extensions, conflicting notices and matters not covered in this policy. Do not send personal documents through this demonstration app.

End of fictional sample.`,
];
export const sampleDocuments: SourceDocument[] = [
  {
    id: "udaya-policy",
    name: "Udaya renewal policy · fictional.pdf",
    role: "policy",
    pages: samplePages.map((text, i) => ({
      id: `udaya-p${i + 1}`,
      page: i + 1,
      text,
      method: "sample",
    })),
  },
];
export const updateText = `UDAYA STUDENT SCHOLARSHIP — FICTIONAL DEMONSTRATION ONLY
Revised renewal notice | Academic year 2026–27 | Issued 8 January 2027

This notice explicitly replaces only section 5 of the Udaya Student Scholarship renewal policy issued 1 December 2026 for academic year 2026–27. The revised submission deadline is 22 January 2027. All other conditions and required documents remain unchanged.

Submit the renewal form and required documents by 22 January 2027 through the institution's scholarship portal. Late applications will not be considered unless the scholarship office grants a written extension.

This is a fictional demonstration notice, not a real scholarship.`;
export const updateDocument: SourceDocument = {
  id: "udaya-update",
  name: "Udaya revised notice · fictional.pdf",
  role: "update",
  pages: [{ id: "update-p1", page: 1, text: updateText, method: "sample" }],
};
export const pair = (en: string, hi: string) => ({ en, hi });
export const quotes = {
  coverage:
    "The annual award is INR 40,000 for tuition fees only. Hostel, meals, transport and other living expenses are not covered.",
  academic:
    "Renewal requires a CGPA of at least 7.5 AND attendance of at least 75 percent in the preceding academic year. Meeting only one condition is not sufficient.",
  exception:
    "Students with attendance from 70 percent to below 75 percent may request a medical exception by submitting a medical certificate and written approval from the scholarship office. The exception is not automatic. No exception for a CGPA below 7.5 is stated in this policy.",
  documents:
    "Attach the preceding year's transcript AND an attendance certificate signed by the department. A medical exception request also requires the medical certificate and written office approval.",
  deadline:
    "Submit the renewal form and required documents by 15 January 2027 through the institution's scholarship portal. Late applications will not be considered unless the scholarship office grants a written extension.",
  overlap:
    "Declare any other tuition scholarship for the same academic year. A student cannot receive this award and another tuition scholarship for the same period; contact the office before accepting an overlapping award.",
  review:
    "Submitting a complete application does not guarantee renewal. The scholarship office reviews applications and communicates its decision. This policy does not specify a payment date or an appeal deadline.",
};
export const ref = (name: keyof typeof quotes): Citation[] => [
  {
    passageId: ["deadline", "overlap", "review"].includes(name)
      ? "udaya-p2"
      : "udaya-p1",
    quote: quotes[name],
  },
];
export const sampleAnalysis: Analysis = {
  title: pair("Udaya Student Scholarship", "उदय छात्र छात्रवृत्ति"),
  summary: [
    {
      text: pair(
        "INR 40,000 towards tuition. Living expenses are not included.",
        "ट्यूशन फीस के लिए INR 40,000। रहने और भोजन के खर्च शामिल नहीं हैं।",
      ),
      citations: ref("coverage"),
    },
    {
      text: pair(
        "Check both academic and attendance conditions, gather the required documents, and submit the renewal form.",
        "शैक्षणिक और उपस्थिति, दोनों शर्तें जाँचें, आवश्यक दस्तावेज़ तैयार करें और नवीनीकरण फॉर्म जमा करें।",
      ),
      citations: [...ref("academic"), ...ref("documents"), ...ref("deadline")],
    },
  ],
  facts: [
    {
      id: "award",
      label: pair("Annual tuition award", "वार्षिक ट्यूशन सहायता"),
      value: "INR 40,000",
      kind: "amount",
      citations: ref("coverage"),
    },
    {
      id: "due",
      label: pair("Renewal deadline", "नवीनीकरण की अंतिम तिथि"),
      value: "15 January 2027",
      kind: "deadline",
      citations: ref("deadline"),
    },
    {
      id: "academic",
      label: pair("Academic minimum", "न्यूनतम शैक्षणिक शर्त"),
      value: "CGPA 7.5",
      kind: "other",
      citations: ref("academic"),
    },
    {
      id: "attendance",
      label: pair("Attendance minimum", "न्यूनतम उपस्थिति"),
      value: "75 percent",
      kind: "other",
      citations: ref("academic"),
    },
  ],
  requirements: [
    {
      id: "r-academic",
      title: pair("Check your academic record", "अपना शैक्षणिक रिकॉर्ड जाँचें"),
      explanation: pair(
        "The policy requires CGPA of at least 7.5.",
        "नीति में कम से कम 7.5 CGPA आवश्यक है।",
      ),
      action: pair(
        "Check your preceding-year transcript against the stated threshold.",
        "पिछले वर्ष की अंकतालिका में दी गई सीमा जाँचें।",
      ),
      evidence: pair("Preceding-year transcript", "पिछले वर्ष की अंकतालिका"),
      condition: pair(
        "CGPA AND attendance are both required.",
        "CGPA और उपस्थिति दोनों आवश्यक हैं।",
      ),
      obligation: "required",
      deadlineText: null,
      deadlineISO: null,
      consequence: null,
      needsClarification: false,
      citations: ref("academic"),
    },
    {
      id: "r-attendance",
      title: pair("Check normal attendance", "सामान्य उपस्थिति जाँचें"),
      explanation: pair(
        "Normal renewal requires attendance of at least 75 percent AND CGPA of at least 7.5.",
        "सामान्य नवीनीकरण के लिए कम से कम 75 प्रतिशत उपस्थिति और कम से कम 7.5 CGPA दोनों चाहिए।",
      ),
      action: pair(
        "Check attendance against the normal 75 percent minimum.",
        "सामान्य न्यूनतम 75 प्रतिशत के अनुसार उपस्थिति जाँचें।",
      ),
      evidence: pair(
        "Department-signed attendance certificate",
        "विभाग द्वारा हस्ताक्षरित उपस्थिति प्रमाणपत्र",
      ),
      condition: null,
      obligation: "required",
      deadlineText: null,
      deadlineISO: null,
      consequence: null,
      needsClarification: false,
      citations: [...ref("academic"), ...ref("exception")],
    },
    {
      id: "r-medical",
      title: pair(
        "Request a medical exception only if applicable",
        "लागू होने पर ही चिकित्सा अपवाद माँगें",
      ),
      explanation: pair(
        "Attendance from 70 percent to below 75 percent may qualify for a medical exception request. The exception is not automatic. No exception for CGPA below 7.5 is stated.",
        "70 प्रतिशत से 75 प्रतिशत से कम उपस्थिति पर चिकित्सा अपवाद माँग सकते हैं। अनुमति अपने-आप नहीं मिलती। 7.5 से कम CGPA के लिए अपवाद नहीं बताया गया है।",
      ),
      action: pair(
        "If requesting the medical exception, submit a medical certificate and obtain written office approval.",
        "चिकित्सा अपवाद माँगने पर चिकित्सा प्रमाणपत्र जमा करें और कार्यालय की लिखित अनुमति लें।",
      ),
      evidence: pair(
        "Medical certificate AND written office approval",
        "चिकित्सा प्रमाणपत्र और कार्यालय की लिखित अनुमति",
      ),
      condition: pair(
        "Attendance from 70 percent to below 75 percent; not automatic.",
        "70 प्रतिशत से 75 प्रतिशत से कम उपस्थिति; अनुमति अपने-आप नहीं मिलती।",
      ),
      obligation: "conditional",
      deadlineText: null,
      deadlineISO: null,
      consequence: null,
      needsClarification: false,
      citations: [...ref("exception"), ...ref("documents")],
    },
    {
      id: "r-documents",
      title: pair(
        "Gather both required documents",
        "दोनों आवश्यक दस्तावेज़ तैयार करें",
      ),
      explanation: pair(
        "A transcript alone is not enough: the signed attendance certificate is also required.",
        "केवल अंकतालिका पर्याप्त नहीं है: हस्ताक्षरित उपस्थिति प्रमाणपत्र भी चाहिए।",
      ),
      action: pair(
        "Prepare the transcript AND department-signed attendance certificate.",
        "अंकतालिका और विभाग द्वारा हस्ताक्षरित उपस्थिति प्रमाणपत्र तैयार करें।",
      ),
      evidence: pair(
        "Transcript + signed attendance certificate",
        "अंकतालिका + हस्ताक्षरित उपस्थिति प्रमाणपत्र",
      ),
      condition: null,
      obligation: "required",
      deadlineText: null,
      deadlineISO: null,
      consequence: null,
      needsClarification: false,
      citations: ref("documents"),
    },
    {
      id: "r-submit",
      title: pair("Submit the renewal application", "नवीनीकरण आवेदन जमा करें"),
      explanation: pair(
        "Submit the form and required documents through the institution portal.",
        "संस्थान के पोर्टल पर फॉर्म और आवश्यक दस्तावेज़ जमा करें।",
      ),
      action: pair(
        "Submit the renewal form and required documents by 15 January 2027. Keep your own submission acknowledgement as an organisational suggestion.",
        "नवीनीकरण फॉर्म और आवश्यक दस्तावेज़ 15 January 2027 तक जमा करें। अपने रिकॉर्ड के लिए प्राप्ति रसीद रखना एक सुझाव है।",
      ),
      evidence: pair(
        "Renewal form and required documents",
        "नवीनीकरण फॉर्म और आवश्यक दस्तावेज़",
      ),
      condition: pair(
        "A written office extension is the stated exception for late applications.",
        "देरी से आवेदन के लिए कार्यालय की लिखित समय-वृद्धि ही बताया गया अपवाद है।",
      ),
      obligation: "required",
      deadlineText: "15 January 2027",
      deadlineISO: "2027-01-15",
      consequence: pair(
        "Late applications will not be considered unless a written extension is granted.",
        "लिखित समय-वृद्धि के बिना देर से आए आवेदनों पर विचार नहीं होगा।",
      ),
      needsClarification: false,
      citations: ref("deadline"),
    },
    {
      id: "r-overlap",
      title: pair(
        "Declare overlapping tuition awards",
        "अन्य ट्यूशन छात्रवृत्ति की जानकारी दें",
      ),
      explanation: pair(
        "The policy restricts receiving two tuition awards for the same period.",
        "नीति समान अवधि में दो ट्यूशन छात्रवृत्तियाँ लेने पर रोक लगाती है।",
      ),
      action: pair(
        "Declare other tuition scholarships; clarify any overlap before accepting.",
        "अन्य ट्यूशन छात्रवृत्तियों की जानकारी दें; स्वीकार करने से पहले टकराव स्पष्ट करें।",
      ),
      evidence: null,
      condition: pair(
        "Applies if another tuition award covers the same period.",
        "यदि दूसरी ट्यूशन सहायता उसी अवधि की है तो लागू होता है।",
      ),
      obligation: "conditional",
      deadlineText: null,
      deadlineISO: null,
      consequence: null,
      needsClarification: false,
      citations: ref("overlap"),
    },
  ],
  concerns: [
    {
      id: "c-coverage",
      title: pair(
        "Living costs are outside the award",
        "रहने के खर्च सहायता में शामिल नहीं हैं",
      ),
      explanation: pair(
        "Do not assume the tuition award also pays for hostel, food or transport.",
        "यह न मानें कि ट्यूशन सहायता हॉस्टल, भोजन या यात्रा का खर्च भी देगी।",
      ),
      citations: ref("coverage"),
    },
    {
      id: "c-extension",
      title: pair(
        "A late submission needs written permission",
        "देर से जमा करने के लिए लिखित अनुमति चाहिए",
      ),
      explanation: pair(
        "The policy gives a narrow exception, not a general grace period. Ask the office if you need an extension.",
        "नीति में सीमित अपवाद है, सामान्य अतिरिक्त समय नहीं। समय बढ़वाने के लिए कार्यालय से पूछें।",
      ),
      citations: ref("deadline"),
    },
    {
      id: "c-overlap",
      title: pair(
        "Check before accepting another award",
        "दूसरी सहायता स्वीकार करने से पहले जाँचें",
      ),
      explanation: pair(
        "Overlapping tuition scholarships are restricted for the same period.",
        "समान अवधि की ट्यूशन छात्रवृत्तियों पर प्रतिबंध है।",
      ),
      citations: ref("overlap"),
    },
  ],
  missing: [
    pair(
      "Payment date is not stated. Ask the scholarship office.",
      "भुगतान की तिथि नहीं दी गई है। छात्रवृत्ति कार्यालय से पूछें।",
    ),
    pair("Appeal deadline is not stated.", "अपील की अंतिम तिथि नहीं दी गई है।"),
  ],
};
