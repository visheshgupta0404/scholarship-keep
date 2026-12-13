import { ConditionLogic } from "./ConditionLogic";
import { useEffect, useRef, useState } from "react";
import { Volume2, Square, ArrowLeft, ArrowRight } from "lucide-react";
import type {
  Analysis,
  Citation,
  Language,
  SourceDocument,
} from "../../shared/schema";
import { Evidence } from "./Evidence";

export function ReadingTools({
  analysis,
  documents,
  lang,
  simple,
  onSimple,
  onSource,
}: {
  analysis: Analysis;
  documents: SourceDocument[];
  lang: Language;
  simple: boolean;
  onSimple: (value: boolean) => void;
  onSource: (citation: Citation) => void;
}) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");
  const [index, setIndex] = useState(0);
  const generation = useRef(0);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener("voiceschanged", update);
    return () => {
      generation.current++;
      synth.cancel();
      synth.removeEventListener("voiceschanged", update);
    };
  }, [supported]);
  useEffect(() => {
    generation.current++;
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
    setMessage("");
    setIndex(0);
  }, [analysis, lang, simple, supported]);
  const matching = voices.filter(
    (v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang,
  );
  const voice = matching.find((v) => v.localService) ?? matching[0];
  const r = analysis.requirements[index];
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  function stop() {
    generation.current++;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }
  function read() {
    if (!supported || !voice) return;
    window.speechSynthesis.cancel();
    const token = ++generation.current;
    const text =
      simple && r
        ? [
            r.action[lang],
            r.explanation[lang],
            r.condition?.[lang],
            ...(r.logic ?? []).flatMap((g) => [
              g.operator === "all"
                ? lang === "en"
                  ? "All conditions"
                  : "सभी शर्तें"
                : g.operator === "any"
                  ? lang === "en"
                    ? "One alternative"
                    : "कोई एक विकल्प"
                  : lang === "en"
                    ? "Conditional exception"
                    : "शर्त के साथ अपवाद",
              ...g.items.map((item) => item[lang]),
            ]),
            r.evidence?.[lang],
            r.deadlineText,
            r.consequence?.[lang],
          ]
            .filter(Boolean)
            .join(". ")
        : analysis.summary.map((s) => s.text[lang]).join(". ");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.rate = 0.85;
    utterance.onend = () => {
      if (token === generation.current) setSpeaking(false);
    };
    utterance.onerror = () => {
      if (token === generation.current) {
        setSpeaking(false);
        setMessage(
          t(
            "Read-aloud could not start. Try your device's accessibility reader.",
            "आवाज़ शुरू नहीं हुई। अपने उपकरण के स्क्रीन रीडर का उपयोग करें।",
          ),
        );
      }
    };
    setSpeaking(true);
    setMessage("");
    window.speechSynthesis.speak(utterance);
  }
  return (
    <section
      className="panel reading-tools"
      aria-label={t("Reading options", "पढ़ने के विकल्प")}
    >
      <div className="section-heading">
        <h2>{t("Make it easier to read", "आसानी से पढ़ें")}</h2>
        <button
          className="button secondary"
          aria-pressed={simple}
          onClick={() => onSimple(!simple)}
        >
          {simple
            ? t("Show full view", "पूरी जानकारी दिखाएँ")
            : t("Simple view", "सरल रूप")}
        </button>
      </div>
      <div className="comparison-actions">
        <button
          className="text-button"
          disabled={!supported || !voice}
          onClick={speaking ? stop : read}
        >
          {speaking ? <Square size={16} /> : <Volume2 size={16} />}
          {speaking
            ? t("Stop reading", "पढ़ना रोकें")
            : simple
              ? t("Read this step aloud", "यह कदम सुनें")
              : t("Read summary aloud", "सारांश सुनें")}
        </button>
        <span className="small muted">
          {voice
            ? t(
                "Uses your browser's voice. Check the source before acting.",
                "ब्राउज़र की आवाज़। निर्णय से पहले स्रोत देखें।",
              )
            : t(
                "No voice for this language is available on this device.",
                "इस उपकरण पर इस भाषा की आवाज़ उपलब्ध नहीं है।",
              )}
        </span>
      </div>
      {message ? <p role="status">{message}</p> : null}
      {simple ? (
        <div className="simple-step">
          <p>
            {t(
              "One action at a time. Conditions still apply.",
              "एक समय में एक कदम। सभी शर्तें लागू हैं।",
            )}
          </p>
          {r ? (
            <>
              <span className="pill neutral">
                {index + 1} / {analysis.requirements.length} ·{" "}
                {r.obligation === "conditional"
                  ? t("Only if this applies", "यदि लागू हो")
                  : r.obligation === "recommended"
                    ? t("Optional suggestion", "वैकल्पिक सुझाव")
                    : t("Required", "ज़रूरी")}
              </span>
              <h3>{r.action[lang]}</h3>
              <p>{r.explanation[lang]}</p>
              <ConditionLogic
                requirement={r}
                lang={lang}
                documents={documents}
                onOpen={onSource}
              />
              {r.condition ? (
                <p>
                  <strong>{t("When:", "कब:")}</strong> {r.condition[lang]}
                </p>
              ) : null}
              <p>
                <strong>{t("What to gather:", "क्या इकट्ठा करें:")}</strong>{" "}
                {r.evidence?.[lang] ??
                  t("Not stated in the document.", "दस्तावेज़ में नहीं बताया गया।")}
              </p>
              <p>
                <strong>{t("By:", "अंतिम तिथि:")}</strong>{" "}
                {r.deadlineText ??
                  t(
                    "No date stated for this step.",
                    "इस कदम की तिथि नहीं दी गई।",
                  )}
              </p>
              {r.consequence ? (
                <p>
                  <strong>{t("If missed:", "नहीं करने पर:")}</strong>{" "}
                  {r.consequence[lang]}
                </p>
              ) : null}
              {r.needsClarification ? (
                <p className="clarification-note">
                  {t(
                    "Ask the scholarship office before relying on this step.",
                    "इस कदम पर भरोसा करने से पहले छात्रवृत्ति कार्यालय से पूछें।",
                  )}
                </p>
              ) : null}
              <Evidence
                refs={r.citations}
                documents={documents}
                onOpen={onSource}
              />
              <div className="comparison-actions">
                <button
                  className="button secondary"
                  disabled={index === 0}
                  onClick={() => {
                    stop();
                    setIndex(index - 1);
                  }}
                >
                  <ArrowLeft size={16} />
                  {t("Previous step", "पिछला कदम")}
                </button>
                <button
                  className="button secondary"
                  disabled={index >= analysis.requirements.length - 1}
                  onClick={() => {
                    stop();
                    setIndex(index + 1);
                  }}
                >
                  {t("Next step", "अगला कदम")}
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <p>
              {t(
                "No actionable steps were extracted. Check the original document.",
                "कोई कदम नहीं मिला। मूल दस्तावेज़ देखें।",
              )}
            </p>
          )}
          <p className="small muted">
            {t(
              "Open Requirements for all warnings. This view does not mark tasks complete or approve renewal.",
              "सभी चेतावनियों के लिए आवश्यक शर्तें खोलें। यह रूप काम पूरे या नवीनीकरण स्वीकृत नहीं करता।",
            )}
          </p>
          {analysis.concerns.length ? (
            <aside className="attention-card">
              <h3>
                {t("Keep these warnings in mind", "इन चेतावनियों पर ध्यान दें")}
              </h3>
              {analysis.concerns.map((c) => (
                <div key={c.id}>
                  <strong>{c.title[lang]}</strong>
                  <p>{c.explanation[lang]}</p>
                  <Evidence
                    refs={c.citations}
                    documents={documents}
                    onOpen={onSource}
                  />
                </div>
              ))}
            </aside>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
