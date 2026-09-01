import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

const ScrollRevealText = ({ text, className, style, delayOffset = 0 }: { text: string; className: string; style?: React.CSSProperties; delayOffset?: number }) => {
  const words = text.split(" ");
  
  return (
    <span className={className} style={style}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block mr-[0.22em] select-none"
          initial={{ opacity: 0, filter: "blur(12px)", y: 15 }}
          whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
          transition={{
            duration: 0.6,
            delay: delayOffset + i * 0.015,
            ease: [0.16, 1, 0.3, 1]
          }}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

interface QuestionItem {
  q: string;
  tag: string;
  options: string[];
  hasCustomInput?: boolean;
  customOptionIndex?: number;
  customInputPlaceholder?: string;
}

export const ContactForm = () => {
  const questions: QuestionItem[] = [
    {
      q: "Would you like to know who's actually winning the conversation right now?",
      tag: "Brand Share of Voice",
      options: [
        "Yes, show me my brand vs. competitors",
        "I already track this internally",
        "Not a priority right now"
      ]
    },
    {
      q: "Would you like to receive what your entire industry/category is talking about this week?",
      tag: "Category / Industry Conversations",
      options: [
        "Yes, keep me ahead of the conversation",
        "I follow it manually already",
        "Not relevant to me"
      ]
    },
    {
      q: "Would you like intelligence across your top 5 competitors?",
      tag: "Competitive Intelligence",
      options: [
        "Yes, all 5 — not just 1 or 2",
        "We only track one main rival",
        "Not needed at this time"
      ]
    },
    {
      q: "Would you like to see what your competitors have been doing for the last 2 years?",
      tag: "Competitive Intelligence",
      options: [
        "Yes, show me the full history",
        "Last quarter is enough for us",
        "Not interested"
      ]
    },
    {
      q: "Would you like to know the next shift in your category before it happens?",
      tag: "Emerging Trends & Insights",
      options: [
        "Yes, I want to be ahead of it",
        "We usually react once it's visible",
        "Not a focus area"
      ]
    },
    {
      q: "Would you like us to prebake all your content AEO and GEO strategies so they show up on LLM’s like Chatgpt, Claude etc.?",
      tag: "AEO & GEO Strategy",
      options: [
        "Yes, I want these strategies",
        "Our team's view is enough for now",
        "Not applicable"
      ]
    },
    {
      q: "What are the countries globally that you have business interest in or is India your target market only?",
      tag: "Brand Health",
      options: [
        "India Only",
        "Other Global Markets (Specify countries / continents)"
      ],
      hasCustomInput: true,
      customOptionIndex: 1,
      customInputPlaceholder: "Mention countries / continents (e.g. US, UK, Middle East, Europe...)"
    }
  ];

  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [customMarketText, setCustomMarketText] = useState('');
  const [demoQueries, setDemoQueries] = useState('');
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null);

  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  const handleSelectOption = (qIdx: number, option: string, isCustom = false) => {
    let finalAnswer = option;
    if (isCustom && customMarketText.trim()) {
      finalAnswer = `Other Markets: ${customMarketText.trim()}`;
    }
    setAnswers(prev => ({
      ...prev,
      [qIdx]: finalAnswer
    }));
  };

  const encodeFormData = (data: Record<string, string>) => {
    return Object.keys(data)
      .map(key => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]))
      .join("&");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitResult(null);

    // Format Q&A into formatted summary string
    const formattedQuestions = questions.map((item, idx) => {
      const response = answers[idx] || "Not answered";
      return `${idx + 1}. [${item.tag}] ${item.q}\n   Answer: ${response}`;
    }).join("\n\n");

    const submissionData: Record<string, string> = {
      "form-name": "market-assessment",
      "name": fullName,
      "designation": designation,
      "company": company,
      "email": email,
      "phone": phone,
      "brand_share_of_voice": answers[0] || "Not answered",
      "category_conversations": answers[1] || "Not answered",
      "competitive_intel_top5": answers[2] || "Not answered",
      "competitive_intel_2yr_history": answers[3] || "Not answered",
      "emerging_trends": answers[4] || "Not answered",
      "aeo_geo_strategy": answers[5] || "Not answered",
      "target_market_countries": answers[6] || "Not answered",
      "demo_queries": demoQueries || "None provided",
      "assessment_summary": `MARKET INTELLIGENCE ASSESSMENT RESPONSES:\n\n${formattedQuestions}\n\n8. QUERIES BEFORE DEMO:\n${demoQueries || "None provided"}\n\nCONTACT DETAILS:\nName: ${fullName}\nDesignation: ${designation}\nCompany: ${company}\nEmail: ${email}\nPhone: ${phone}`
    };

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodeFormData(submissionData)
      });

      if (response.ok) {
        setSubmitResult({
          success: true,
          message: "Thank you! Your personalized briefing request has been received. Our analysts will prepare your preview tailored to your answers."
        });
        // Reset
        setAnswers({});
        setCustomMarketText('');
        setDemoQueries('');
        setFullName('');
        setDesignation('');
        setCompany('');
        setEmail('');
        setPhone('');
      } else {
        setSubmitResult({
          success: false,
          message: "Something went wrong submitting your briefing request. Please try again."
        });
      }
    } catch (error) {
      setSubmitResult({
        success: false,
        message: "An error occurred while sending your request. Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white text-black py-28 relative z-30 select-text overflow-hidden">
      {/* Background Subtle Gradient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-neutral-100/80 via-neutral-50/40 to-transparent blur-3xl -z-10 rounded-full" />
      </div>

      <div className="max-w-3xl w-full px-6 mx-auto relative">
        {/* Top Eyebrow Badge */}
        <motion.div 
          className="text-center mb-6"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-neutral-100/80 border border-neutral-200/90 text-neutral-700 text-xs font-bold tracking-[0.2em] uppercase select-none shadow-sm backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-neutral-900" />
            2 Years of Market Intelligence, On Demand
          </span>
        </motion.div>

        {/* Main Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-[2.25rem] sm:text-[3.25rem] font-black leading-[1.15] text-neutral-950 uppercase tracking-tight mb-4">
            <ScrollRevealText 
              text="Would you like to know where you really stand?" 
              className="font-sans font-black text-neutral-950" 
            />
          </h2>
          <motion.p 
            className="text-neutral-500 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-medium"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Answer honestly. The more we understand your reality, the sharper the picture we bring to your demo.
          </motion.p>
        </div>

        {/* Progress Tracker Bar */}
        <motion.div 
          className="bg-neutral-50/80 border border-neutral-200/90 rounded-2xl p-4 mb-10 backdrop-blur-md shadow-sm"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="flex items-center justify-between gap-4 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
              Assessment Progress
            </span>
            <span className="text-xs font-semibold text-neutral-500 tabular-nums">
              {answeredCount} / {questions.length} answered ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-neutral-200/70 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-neutral-950 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        </motion.div>

        {/* Form Container */}
        <form 
          name="market-assessment" 
          method="POST" 
          data-netlify="true" 
          data-netlify-honeypot="bot-field"
          onSubmit={handleSubmit} 
          className="flex flex-col gap-6"
        >
          {/* Netlify Hidden Form-Name & Honeypot */}
          <input type="hidden" name="form-name" value="market-assessment" />
          <p className="hidden">
            <label>
              Don’t fill this out if you're human: <input name="bot-field" />
            </label>
          </p>
          {/* Question Cards List */}
          <div className="flex flex-col gap-5">
            {questions.map((item, qIdx) => {
              const isAnswered = answers[qIdx] !== undefined;
              
              return (
                <motion.div
                  key={qIdx}
                  className={`relative p-6 sm:p-7 rounded-3xl border transition-all duration-300 ${
                    isAnswered 
                      ? 'bg-neutral-50/80 border-neutral-300/90 shadow-sm' 
                      : 'bg-white/90 border-neutral-200/80 hover:border-neutral-300/90 hover:shadow-md'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: qIdx * 0.04 }}
                >
                  {/* Card Header: Number + Tag + Question */}
                  <div className="flex items-start gap-4 mb-5">
                    <div className={`shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold border transition-colors ${
                      isAnswered 
                        ? 'bg-black text-white border-black' 
                        : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                    }`}>
                      {isAnswered ? <Check className="w-4 h-4" /> : qIdx + 1}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="inline-block px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-neutral-600 bg-neutral-100 rounded-full border border-neutral-200/70">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-neutral-900 leading-snug">
                        {item.q}
                      </h3>
                    </div>
                  </div>

                  {/* Options List */}
                  <div className="flex flex-col gap-2.5 sm:pl-12">
                    {item.options.map((opt, optIdx) => {
                      const isCustomOption = item.hasCustomInput && optIdx === item.customOptionIndex;
                      const isSelected = isCustomOption
                        ? answers[qIdx]?.startsWith("Other Markets:") || answers[qIdx] === opt
                        : answers[qIdx] === opt;
                      
                      return (
                        <div
                          key={optIdx}
                          role="button"
                          onClick={() => handleSelectOption(qIdx, opt, isCustomOption)}
                          className={`flex flex-col gap-3 p-3.5 sm:p-4 rounded-2xl border transition-all select-none ${
                            isSelected
                              ? 'bg-black text-white border-black shadow-md'
                              : 'bg-white hover:bg-neutral-50/80 border-neutral-200/90 text-neutral-800 hover:border-neutral-300'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            {/* Radio Indicator */}
                            <div className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                              isSelected 
                                ? 'border-white bg-black' 
                                : 'border-neutral-300 bg-transparent'
                            }`}>
                              {isSelected && (
                                <motion.div 
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-2 h-2 rounded-full bg-white" 
                                />
                              )}
                            </div>

                            <span className={`text-[14px] sm:text-[15px] leading-snug ${isSelected ? 'font-semibold text-white' : 'font-medium'}`}>
                              {opt}
                            </span>
                          </div>

                          {/* Custom Input Field for Option with Textbox (Question 7) */}
                          {isCustomOption && isSelected && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="pt-1 pl-8 sm:pl-8.5 pr-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="text"
                                value={customMarketText}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCustomMarketText(val);
                                  setAnswers(prev => ({
                                    ...prev,
                                    [qIdx]: val.trim() ? `Other Markets: ${val.trim()}` : opt
                                  }));
                                }}
                                placeholder={item.customInputPlaceholder || "Mention countries / continents..."}
                                className="w-full py-2.5 px-4 rounded-xl border border-neutral-700 bg-neutral-900 text-white placeholder:text-neutral-400 text-sm focus:border-white focus:outline-none transition-all cursor-text font-medium"
                                autoFocus
                              />
                            </motion.div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Section 8: Any more queries before demo */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-bold tracking-[0.2em] text-neutral-400 uppercase">
                Step 2 &bull; Additional Notes
              </span>
              <div className="flex-1 h-px bg-gradient-to-r from-neutral-200 to-transparent" />
            </div>

            <motion.div 
              className="p-6 sm:p-7 rounded-3xl border border-neutral-200/90 bg-white/90 shadow-sm"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <label 
                htmlFor="demoQueries"
                className="block text-base font-bold text-neutral-900 mb-3"
              >
                8. Any more queries before we can setup a demo?
              </label>
              <textarea
                id="demoQueries"
                value={demoQueries}
                onChange={(e) => setDemoQueries(e.target.value)}
                placeholder="Ask any questions about the demo, methodology, specific deliverables, or timelines..."
                rows={4}
                className="w-full p-4 rounded-2xl border border-neutral-200 bg-neutral-50/40 hover:bg-neutral-50/70 focus:bg-white focus:border-black text-[14px] sm:text-[15px] text-neutral-900 outline-none transition-all placeholder:text-neutral-400 font-medium resize-none cursor-text"
              />
            </motion.div>
          </div>

          {/* Section: Your Details */}
          <div className="mt-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-bold tracking-[0.2em] text-neutral-400 uppercase">
                Your Details
              </span>
              <div className="flex-1 h-px bg-gradient-to-r from-neutral-200 to-transparent" />
            </div>

            <motion.div 
              className="p-6 sm:p-7 rounded-3xl border border-neutral-200/90 bg-white/90 shadow-sm"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full py-3.5 px-5 rounded-full border border-neutral-200 bg-neutral-50/40 hover:bg-neutral-50/70 focus:bg-white focus:border-black text-[14px] sm:text-[15px] text-neutral-900 outline-none transition-all placeholder:text-neutral-400 font-semibold cursor-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Designation"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full py-3.5 px-5 rounded-full border border-neutral-200 bg-neutral-50/40 hover:bg-neutral-50/70 focus:bg-white focus:border-black text-[14px] sm:text-[15px] text-neutral-900 outline-none transition-all placeholder:text-neutral-400 font-semibold cursor-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full py-3.5 px-5 rounded-full border border-neutral-200 bg-neutral-50/40 hover:bg-neutral-50/70 focus:bg-white focus:border-black text-[14px] sm:text-[15px] text-neutral-900 outline-none transition-all placeholder:text-neutral-400 font-semibold cursor-none"
                  />
                </div>
                <div>
                  <input
                    type="email"
                    required
                    placeholder="Work email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full py-3.5 px-5 rounded-full border border-neutral-200 bg-neutral-50/40 hover:bg-neutral-50/70 focus:bg-white focus:border-black text-[14px] sm:text-[15px] text-neutral-900 outline-none transition-all placeholder:text-neutral-400 font-semibold cursor-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="tel"
                    required
                    placeholder="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full py-3.5 px-5 rounded-full border border-neutral-200 bg-neutral-50/40 hover:bg-neutral-50/70 focus:bg-white focus:border-black text-[14px] sm:text-[15px] text-neutral-900 outline-none transition-all placeholder:text-neutral-400 font-semibold cursor-none"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Submission Feedback Message */}
          <AnimatePresence>
            {submitResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`p-5 rounded-3xl text-sm font-semibold border ${
                  submitResult.success
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border-rose-200'
                }`}
              >
                {submitResult.message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Action Area */}
          <div className="text-center mt-6 flex flex-col items-center">
            <p className="text-neutral-500 text-sm max-w-md mx-auto mb-6 leading-relaxed font-medium">
              Based on your answers, our analysts will prepare a preview tailored to exactly what you want to see.
            </p>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-3 bg-black text-white hover:bg-neutral-800 px-12 py-4 rounded-full text-xs font-black tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-none shadow-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100 uppercase"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isSubmitting ? (
                <>
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  PREPARING BRIEFING...
                </>
              ) : (
                <>
                  <span>Show Me Where I Stand</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>

            <p className="text-neutral-400 text-xs mt-5">
              Your information is used only to prepare your personalized briefing. No spam, ever.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};
