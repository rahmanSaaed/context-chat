# نقاط للتعمق: كورس AI Agents

ده الـ backlog بتاع المواضيع اللي عايزين نرجعلها بعمق بعد ما نخلّص الدرس اللي جت منه. كل ما يظهر موضوع جانبي في الكورس، نضيفه هنا ونكمّل الدرس من غير ما نتشتت.

- كل بند فيه: هنعمل إيه بالظبط، وجه من أنهي درس.
- لما تخلّص بند، علّم عليه `[x]` وانقله لقسم "اللي خلص" مع سطر عن اللي اتعلمته.

---

## 1. الـ SDKs والـ Providers

- [ ] **Raw fetch من غير SDK:** نعمل route `/api/chat-raw` بنفس الشات بس بـ `fetch` مباشرة على OpenRouter، ونقرا الـ SSE streaming (`data: {...}`) بإيدينا. الهدف نشوف الـ SDK بيوفّر علينا إيه بالظبط.
  _من: درس الـ Setup + سؤال "هو لازم SDK؟"_
- [ ] **Official SDK:** نعيد نفس الـ route بـ SDK بتاع `openai` ونغيّر الـ `baseURL` لـ OpenRouter. نفهم ليه OpenAI API بقى standard.
- [ ] **TanStack AI:** نعيد بناء `context-chat` بـ `@tanstack/ai` و `chat()` بدل `streamText()`، ونقارن الـ DX والـ type safety والـ streaming protocol (AG-UI مقابل UI Message Stream).
- [ ] **AI SDK بعمق:**
    - إيه اللي اتغير في v7 (`system` ← `instructions`، ESM only، Node 22)
    - `generateObject` / `Output` مع zod
    - الـ hook الجاهز `useChat` من `@ai-sdk/react` مقارنة باللي إحنا عملناه بإيدينا
    - الـ middleware (`wrapLanguageModel`)

## 2. الـ Gateways والـ Frameworks

- [ ] **LiteLLM:** نشغّله local كـ gateway بديل لـ OpenRouter، ونفهم الفرق بين gateway (سيرفر وسيط) و SDK (كود جوه المشروع).
- [ ] **Vercel AI Gateway مقابل OpenRouter:** المميزات والأسعار والـ fallback بين الموديلات.
- [ ] **Mastra:** نبني نفس الشات (أو OpenSwap) بـ Mastra ونشوف الـ memory والـ workflows والـ observability الجاهزة. مبني فوق الـ AI SDK.
- [ ] **LangChain.js / LangGraph:** نفس التجربة، ونقارن الـ abstraction بتاعه بالـ AI SDK.
- [ ] **LlamaIndex.TS:** لما نوصل لـ RAG في الكورس.

## 3. متابعات الـ Context Engineering

- [ ] **ريبوهات الـ system prompts:** نقرا system prompts حقيقية لأبلكيشنز معروفة، ونطلّع منها patterns (persona، format، rules).
  _من: درس الـ System Prompt_
- [ ] **مقارنة system prompts في الأبلكيشن:** dropdown في الـ React نختار منه persona ونقارن ردود نفس السؤال.
- [ ] **نقل الـ context module لـ `agent-loop` (OpenSwap):** بعد ما نخلّص السكشن، ننقل `services/context/` ونتعامل مع قاعدة الـ tool calls: كل tool call لازم يفضل معاه الـ tool result بتاعه وقت الـ trimming.
  _من: قرار "مشروع جديد ولا نكمّل؟"_
- [ ] **الـ Privacy على OpenRouter:** نفهم الـ data policies للموديلات المدفوعة مقابل الـ free قبل أي استخدام حقيقي.
- [ ] **عدّ الـ tokens بالأرقام الحقيقية:** نقارن عدّ `gpt-tokenizer` بالرقم اللي بيرجّعه OpenAI (`usage.inputTokens` بعد الرد، أو endpoint الـ `responses/input_tokens` قبله)، ونعرض الفرق في العدّادات.
  _من: سؤال "بنحسب الـ tokens إزاي؟"_
- [ ] **Compaction بتاع الـ providers:** نجرّب `context_management` مع `compact_threshold` في OpenAI (و compaction بتاع Claude)، ونقارنه بالتلخيص اللي هنعمله في الدرس 11: التحكم، والشفافية، والتكلفة.
  _من: سؤال "ليه نعمل كده بإيدينا؟"_
- [ ] **Rolling summary:** نطوّر الدرس 11 لملخص بحجم ثابت وأقسام ثابتة (User facts، Decisions، Current task، Open questions) بدل ملخص لملخص.
- [ ] **Long-term memory:** الحقائق المهمة عن اليوزر تتخزن لوحدها وتتحط في الـ system prompt، ومتدخلش في التلخيص أصلًا.
- [ ] **Eval للتحريف:** نحط كذا معلومة في أول المحادثة، ونلخّص كذا مرة ورا بعض، ونسأل عن كل واحدة.
  _من: سؤال "الملخص هيفضل يكبر لحد إمتى؟"_

---

## اللي خلص

| التاريخ | البند | اتعلمت إيه |
|---|---|---|
| | | |
