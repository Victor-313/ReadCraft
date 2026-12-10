// 3 Authentic Curated English Passages for ReadCraft Offline Demo Mode
// Every Round-1 and Round-2 passage is verified mathematically by readability.js (scripts/verify-nlp.mjs).

export const DEMO_CASES = [
  {
    id: 'ai-language-diversity',
    title: '大模型时代的语言多样性悖论',
    englishTitle: 'The Linguistic Paradox of Ubiquitous AI',
    genre: '《经济学人》风格评论 · 语言学与人工智能',
    sourceTag: 'Language & Tech Commentary · C1/C2 原文',
    originalText: `As generative language models proliferate across classrooms, newsrooms, and corporate offices, linguists have begun warning of an unprecedented paradox: while algorithmic tools dramatically lower barriers to cross-border communication, they simultaneously accelerate the subtle homogenization of human expression. Trained disproportionately on high-resource English corpora, contemporary models inevitably privilege standardized syntactic patterns over regional vernaculars and idiomatic nuance.

Consequently, when millions of non-native writers rely on automated assistants to polish their prose, distinctive rhetorical traditions are quietly flattened into a uniform, frictionless cadence. Empirical analyses of recent academic abstracts already reveal a measurable surge in formulaic lexical clusters that were statistically rare five years ago.

Nevertheless, researchers emphasize that technological standardization is neither irreversible nor purely detrimental. When curated thoughtfully with community-owned corpora, neural architectures can help revitalize endangered dialects, automate dictionary compilation, and preserve oral histories that would otherwise vanish within a single generation. Ultimately, preserving linguistic diversity requires treating language models not as authoritative arbiters of style, but as instruments whose outputs must remain open to human scrutiny.`,
    levels: {
      A2: {
        round1Draft: `As generative AI tools proliferate in schools and offices, linguists warn about a strange paradox. Although these algorithmic tools make global communication much easier, they also homogenize how people write. Because contemporary models are trained mostly on standard English texts, they privilege common patterns instead of local vernaculars and subtle nuance.

When millions of learners use AI to polish their writing, their unique cultural styles are gradually flattened into one uniform voice. Recent academic studies already show a noticeable surge in formulaic phrases that were very rare five years ago.

However, researchers say that this standardization is not completely bad. When built carefully with local community texts, modern systems can help revitalize endangered dialects and preserve spoken stories before they disappear. In the end, people must check AI writing carefully instead of accepting it without question.`,
        round2Final: `AI writing tools are now very common in schools and offices. Many language experts see a big problem here. These smart tools help people from different countries talk to each other. However, they also make everyone write in the same way. Most AI systems learn from standard English books and websites. Because of this, they often choose standard words and ignore local speech.

Today, millions of students use AI to check their writing. As a result, their personal writing styles slowly disappear. Everything starts to sound smooth, plain, and very similar. New studies of school papers already show a big jump in repeated phrases. Five years ago, people almost never used these phrases.

Still, experts believe the future is not all bad. If people train AI with local stories, the tools can help save rare languages. They can also help build word books and keep old family stories safe. In the end, AI should only be a helpful tool. Humans must still read its work with care and keep their own voices.`,
        glossary: {
          standard: { pos: 'adj.', zh: '标准的；规范的' },
          ignore: { pos: 'v.', zh: '忽视；不予理会' },
          disappear: { pos: 'v.', zh: '消失；不见' },
          similar: { pos: 'adj.', zh: '相似的；雷同的' },
          phrase: { pos: 'n.', zh: '短语；惯用表达' },
          rare: { pos: 'adj.', zh: '稀有的；罕见的' },
        },
        questions: [
          {
            type: '主旨理解',
            question: 'What is the main worry of language experts in Paragraph 1?',
            options: [
              'AI tools are too expensive for schools to buy.',
              'AI tools make people write in the same way and ignore local speech.',
              'AI tools cannot translate standard English websites.',
              'Students do not want to talk to people from other countries.',
            ],
            answer: 1,
            explanation: '第一段指出，AI 工具虽然方便了跨国交流，但因主要学习标准英语，导致大家的写作趋同、忽视地方语言表达。',
          },
          {
            type: '细节判断',
            question: 'What did new studies of school papers find?',
            options: [
              'Students write longer essays than five years ago.',
              'AI tools make many spelling mistakes.',
              'Certain repeated phrases are used much more often than five years ago.',
              'Local stories are now more popular than standard English.',
            ],
            answer: 2,
            explanation: '第二段提到 "New studies of school papers already show a big jump in repeated phrases"，说明套话/高频词丛激增。',
          },
          {
            type: '推理判断',
            question: 'How can AI actually help save rare languages according to Paragraph 3?',
            options: [
              'By replacing all human teachers in schools.',
              'By training with local stories to build word books and preserve spoken tales.',
              'By forcing every student to write in standard English.',
              'By deleting old websites from the internet.',
            ],
            answer: 1,
            explanation: '第三段说明，如果用地方语料训练模型，AI 可以协助编纂词典、保存濒危语言和口述历史。',
          },
        ],
        microExercises: [
          {
            focus: '逻辑连接词（However / Because of this / As a result）',
            prompt: 'Most AI systems learn from standard English texts. ______, they often ignore local speech.',
            answer: 'Because of this',
            hint: '此处表示因果关系，连接前句的原因与后句的结果。',
          },
          {
            focus: '高频核心词替换（proliferate → very common）',
            prompt: '将高难词 "proliferate" 改写为 A2 级表达：AI writing tools are now ______ in schools.',
            answer: 'very common',
            hint: 'A2 级优先使用高频短语而非多音节拉丁词源动词。',
          },
        ],
      },
      B1: {
        round1Draft: `As generative language models proliferate across classrooms and corporate offices, linguists have warned of an unprecedented paradox: while algorithmic tools dramatically reduce barriers to global communication, they simultaneously accelerate the homogenization of human expression. Because contemporary models are trained predominantly on standard English corpora, they inevitably favor conventional syntactic patterns over regional dialects and idiomatic nuance.

Consequently, when millions of second-language writers rely on automated assistants to polish their prose, distinctive rhetorical styles are quietly flattened into a uniform voice. Empirical studies of recent academic abstracts already show a measurable surge in formulaic lexical clusters that were rare five years ago.

Nevertheless, researchers emphasize that standardization is not purely harmful. When guided thoughtfully with community-owned corpora, modern AI systems can help revitalize endangered dialects and preserve spoken traditions before they vanish. Ultimately, protecting linguistic diversity requires treating models as tools whose outputs remain open to human scrutiny.`,
        round2Final: `AI writing tools are spreading fast through schools, newsrooms, and offices. Many language experts warn of a surprising problem. While these tools make cross-border exchange much easier, they also push human writing to sound the same. Most models learn mainly from standard English texts. Because of this, they favor standard sentence patterns over local dialects and colorful speech.

As a result, when millions of non-native writers use AI to polish their essays, their own writing styles slowly fade away. Distinct local voices gradually blend into one smooth and plain tone. Recent studies of academic summaries already show a sharp rise in repeated word groups that were rare five years ago.

However, experts note that this trend is not completely negative. If teams build AI carefully with local speech data, the tools can help protect endangered dialects and record spoken tales before they vanish. In the end, we must treat AI as a helpful tool rather than a final judge of good style.`,
        glossary: {
          dialect: { pos: 'n.', zh: '方言；地域语言变体' },
          polish: { pos: 'v.', zh: '润色；打磨（文字）' },
          endangered: { pos: 'adj.', zh: '濒危的；面临消亡风险的' },
          diversity: { pos: 'n.', zh: '多样性；多元性' },
          standard: { pos: 'adj.', zh: '标准的；规范的' },
          trend: { pos: 'n.', zh: '趋势；动向' },
        },
        questions: [
          {
            type: '主旨理解',
            question: 'What is the central paradox described in the passage?',
            options: [
              'AI makes communication easier, yet it also makes human writing sound overly uniform.',
              'AI cannot process standard English, yet it understands local dialects well.',
              'Academic summaries are getting shorter, yet harder to read.',
              'Dictionary makers no longer need language data.',
            ],
            answer: 0,
            explanation: '第一段清晰点出这一矛盾：一方面降低了跨国交流门槛，另一方面让人类表达日趋单一。',
          },
          {
            type: '细节理解',
            question: 'Why do AI language tools prefer standard sentence patterns?',
            options: [
              'Because users ask them to delete cultural expressions.',
              'Because they learn primarily from standard English texts.',
              'Because local dialects cannot be typed on computers.',
              'Because schools banned regional expressions five years ago.',
            ],
            answer: 1,
            explanation: '文中明确说明 "Most models learn mainly from standard English texts"，训练语料的偏差导致了输出偏好。',
          },
          {
            type: '作者态度',
            question: 'What is the researchers’ attitude toward AI and language diversity?',
            options: [
              'Completely pessimistic and opposed to all AI tools.',
              'Cautious yet hopeful, if humans control the data and judge the output.',
              'Indifferent, believing dialects naturally disappear anyway.',
              'Fully optimistic, thinking AI should judge all good writing.',
            ],
            answer: 1,
            explanation: '第三段指出趋势并非全然负面，只要结合本土语料并保持人工审视，AI 也能助力保护濒危方言。',
          },
        ],
        microExercises: [
          {
            focus: '转折与结果衔接（While / As a result / However）',
            prompt: '______ these tools make communication easier, they also push human writing to sound the same.',
            answer: 'While',
            hint: '引导让步对比从句（“尽管/虽然……”）。',
          },
          {
            focus: '短语替代（homogenization → sound the same）',
            prompt: '原句用 C1 名词化表达 "accelerate the homogenization of human expression"，B1 级改写如何降低句法负载？',
            answer: 'push human writing to sound the same',
            hint: '将抽象名词化还原为具体的“动词 + 宾语 + 不定式”结构。',
          },
        ],
      },
      B2: {
        round1Draft: `As generative language models proliferate across classrooms, newsrooms, and corporate offices, linguists have begun warning of an unprecedented paradox: while algorithmic tools dramatically lower barriers to cross-border communication, they simultaneously accelerate the subtle homogenization of human expression. Trained disproportionately on high-resource English corpora, contemporary models inevitably privilege standardized syntactic patterns over regional vernaculars and idiomatic nuance.

Consequently, when millions of non-native writers rely on automated assistants to polish their prose, distinctive rhetorical traditions are quietly flattened into a uniform, frictionless cadence. Empirical analyses of recent academic abstracts already reveal a measurable surge in formulaic lexical clusters that were statistically rare five years ago.

Nevertheless, researchers emphasize that technological standardization is neither irreversible nor purely detrimental. When curated thoughtfully with community-owned corpora, neural architectures can help revitalize endangered dialects and preserve oral histories. Ultimately, preserving linguistic diversity requires treating language models as instruments open to human scrutiny.`,
        round2Final: `As new AI tools spread fast through classrooms, newsrooms, and offices, linguists warn of a striking paradox. These tools sharply lower barriers to global exchange. Yet they also speed up the blending of human expression into one single style. Trained largely on standard English data, modern models naturally favor standard sentence patterns over local dialects and subtle idioms.

Consequently, millions of non-native writers now rely on AI tools to polish their prose. Quietly, unique writing habits get smoothed into a single uniform voice. Recent studies of paper abstracts already reveal a clear rise in repeated word groups that were quite rare five years ago.

Nevertheless, experts stress that this shift toward standard prose is neither fixed nor wholly bad. When built carefully with local speech corpora, modern systems can help protect rare dialects, assist word books, and record spoken tales before they vanish. Ultimately, keeping language diversity alive means treating AI models not as final judges of style, but as tools open to careful human review.`,
        glossary: {
          paradox: { pos: 'n.', zh: '悖论；矛盾现象' },
          conventional: { pos: 'adj.', zh: '常规的；惯例的' },
          consequently: { pos: 'adv.', zh: '因此；结果' },
          uniform: { pos: 'adj.', zh: '整齐划一的；单一的' },
          nevertheless: { pos: 'adv.', zh: '尽管如此；然而' },
          preserve: { pos: 'v.', zh: '保护；留存' },
        },
        questions: [
          {
            type: '词义推断',
            question: 'What does "smoothed into one uniform voice" imply in Paragraph 2?',
            options: [
              'Writers become better at speaking aloud.',
              'Distinctive personal and cultural writing styles are replaced by a single standardized tone.',
              'Academic abstracts become easier to translate into dialects.',
              'AI tools add more creative metaphors to student essays.',
            ],
            answer: 1,
            explanation: '前文说 unique rhetorical habits，后文变成 uniform voice，指多元修辞习惯被磨平为同质化腔调。',
          },
          {
            type: '论证依据',
            question: 'What empirical evidence supports the warning about uniform writing?',
            options: [
              'A rise in repeated word clusters observed in recent academic abstracts.',
              'A decline in the number of classrooms using English textbooks.',
              'Surveys showing readers prefer regional dialects.',
              'A decrease in global cross-border communication.',
            ],
            answer: 0,
            explanation: '第二段引用学术摘要实证分析，指出五年前罕见的固定词丛近期显著激增。',
          },
          {
            type: '主旨升华',
            question: 'According to the final sentence, what role should AI models play?',
            options: [
              'Authoritative judges that decide correct style.',
              'Tools whose outputs must still undergo human review.',
              'Replacements for community-owned language archives.',
              'Automatic detectors that remove regional dialects.',
            ],
            answer: 1,
            explanation: '末句强调应把模型视为须接受人工审视的工具，而非语言风格的终极裁判。',
          },
        ],
        microExercises: [
          {
            focus: '学术副词衔接（Consequently / Nevertheless / Ultimately）',
            prompt: '______, researchers stress that this shift toward standard language is neither permanent nor entirely harmful.',
            answer: 'Nevertheless',
            hint: '引导强转折，对应前两段的担忧。',
          },
          {
            focus: '同义降级（ubiquitous / disproportionately / scrutiny）',
            prompt: '在 B2 级版本中，原文的 C1 词 "human scrutiny" 被等价转换为 ______，保留了语义严谨性。',
            answer: 'careful human review',
            hint: '见最后一句末尾。',
          },
        ],
      },
    },
  },
  {
    id: 'bilingual-brain',
    title: '双语大脑的认知韧性与执行控制',
    englishTitle: 'Executive Control in the Bilingual Brain',
    genre: '《自然》风格科普 · 心理语言学与神经科学',
    sourceTag: 'Psycholinguistics & Neuroscience · C1 原文',
    originalText: `For much of the twentieth century, educational psychologists speculated that raising children with two languages might induce cognitive confusion and delay academic attainment. Contemporary neuroimaging, however, has decisively overturned that assumption. Rather than segregating languages into isolated compartments, the bilingual brain maintains both lexical systems simultaneously active, requiring the prefrontal cortex to continuously negotiate competition between them.

This lifelong exercise in selective attention and inhibition strengthens what neuroscientists classify as executive control—the mental architecture governing task switching, conflict monitoring, and working memory. Longitudinal clinical investigations further suggest that habitual bilingualism correlates with enhanced cognitive resilience in later adulthood, postponing the behavioral onset of dementia symptoms by an average of four to five years even when comparable physical brain pathology is present.

Crucially, researchers caution against framing bilingualism as a miraculous universal shortcut. The magnitude of these neural adaptations depends heavily on interactional context: speakers who frequently alternate between languages in dense daily exchanges exhibit markedly stronger metalinguistic awareness than those whose languages remain strictly compartmentalized.`,
    levels: {
      A2: {
        round1Draft: `For many years, psychologists speculated that raising children with two languages might cause cognitive confusion and slow down school attainment. However, contemporary neuroimaging has completely overturned that assumption. Instead of segregating languages into isolated compartments, the bilingual brain keeps both lexical systems simultaneously active, requiring the prefrontal cortex to manage competition between them.

This lifelong practice in selective attention strengthens executive control, which helps people switch tasks and remember information. Longitudinal clinical studies also suggest that speaking two languages correlates with stronger resilience in old age, postponing dementia symptoms by four to five years.

Crucially, researchers warn that bilingualism is not a magical shortcut. The size of these brain changes depends heavily on daily habits and how often speakers switch between their two languages.`,
        round2Final: `For a long time, many teachers worried about children who spoke two languages. They thought two languages might confuse young minds and slow down school learning. Today, modern brain scans show that this old idea is wrong. The brain does not lock each language in a separate box. Instead, both languages stay active at the same time. The front part of the brain must work hard every day to pick the right words.

This daily brain workout helps people control their focus. It makes it easier to switch tasks, ignore noise, and hold facts in memory. Long-term medical studies also show good news for older adults. People who use two languages for life often stay sharp for longer. Even when their brains age, serious memory loss may start four or five years later.

Still, scientists say speaking two languages is not magic. The real benefit depends on how people use both languages in daily life. People who switch between two languages often every day usually train their minds much more than people who rarely switch.`,
        glossary: {
          confuse: { pos: 'v.', zh: '使困惑；混淆' },
          separate: { pos: 'adj.', zh: '分开的；独立的' },
          active: { pos: 'adj.', zh: '活跃的；处于激活状态的' },
          focus: { pos: 'n./v.', zh: '专注力；聚焦' },
          memory: { pos: 'n.', zh: '记忆力' },
          benefit: { pos: 'n.', zh: '益处；好处' },
        },
        questions: [
          {
            type: '细节理解',
            question: 'How does a bilingual brain handle two languages according to modern brain scans?',
            options: [
              'It puts each language in a locked separate box.',
              'It keeps both languages active at the same time.',
              'It turns off the first language during school.',
              'It forgets old words when learning new ones.',
            ],
            answer: 1,
            explanation: '第一段指出 "both languages stay active at the same time"，双语大脑不会隔离两种语言。',
          },
          {
            type: '数据定位',
            question: 'For older bilingual adults, how much later might serious memory loss start?',
            options: [
              'One to two years later.',
              'Four to five years later.',
              'Ten years later.',
              'It never happens to bilingual adults.',
            ],
            answer: 1,
            explanation: '第二段末尾提到 "serious memory loss may start four or five years later"。',
          },
          {
            type: '条件推理',
            question: 'Who trains their mind more according to Paragraph 3?',
            options: [
              'People who only read dictionaries alone.',
              'People who rarely use their second language.',
              'People who switch between two languages often every day.',
              'People who stop speaking their first language.',
            ],
            answer: 2,
            explanation: '第三段强调日常高频语码切换更能锻炼执行控制能力。',
          },
        ],
        microExercises: [
          {
            focus: '句型拆解（化长难定语从句为短句）',
            prompt: '原文长句 "Instead of segregating languages into isolated compartments..." 拆解为 A2 级短句：The brain does not lock each language in a ______ box.',
            answer: 'separate',
            hint: '用 A2 高频词替换 C1 词 "isolated"。',
          },
          {
            focus: '因果与转折（Instead / Still）',
            prompt: 'The brain does not separate the two languages. ______, both languages stay active at the same time.',
            answer: 'Instead',
            hint: '表示“相反，而是”。',
          },
        ],
      },
      B1: {
        round1Draft: `For much of the twentieth century, psychologists speculated that raising bilingual children might cause cognitive confusion and delay academic attainment. Contemporary brain imaging, however, has overturned that assumption. Rather than segregating languages into isolated areas, the bilingual brain keeps both lexical systems simultaneously active, requiring the prefrontal cortex to manage constant competition.

This lifelong exercise in selective attention strengthens executive control—the mental system governing task switching, conflict monitoring, and working memory. Longitudinal clinical studies further suggest that habitual bilingualism correlates with cognitive resilience in adulthood, delaying dementia symptoms by four to five years.

Crucially, researchers caution against viewing bilingualism as a universal shortcut. The scale of these neural adaptations depends heavily on daily context and how frequently speakers alternate between languages.`,
        round2Final: `For much of the last century, many experts thought that two languages could confuse young children and slow their school work. Modern brain scans, however, have changed that old view. Instead of storing each language in a separate box, a bilingual brain keeps both word systems active at once. As a result, the front of the brain must work hard to manage both systems every day.

This daily workout in focus builds a key mental skill called executive control. It helps people switch smoothly between tasks, block out noise, and hold key facts in memory. Long-term medical studies also point to healthy aging gains. Lifelong bilingual speakers often stay mentally sharp longer. On average, serious memory loss starts four to five years later for them.

Even so, experts warn that speaking two languages is not a magic trick. How much the brain adapts depends strongly on daily life. Speakers who switch between two languages often in real talks build much stronger language awareness than people who keep their two tongues strictly apart.`,
        glossary: {
          bilingual: { pos: 'adj.', zh: '双语的' },
          constantly: { pos: 'adv.', zh: '持续不断地' },
          competition: { pos: 'n.', zh: '竞争；相互激活冲突' },
          distraction: { pos: 'n.', zh: '干扰；分心事物' },
          delay: { pos: 'v.', zh: '推迟；延缓' },
          awareness: { pos: 'n.', zh: '意识；元语言觉察力' },
        },
        questions: [
          {
            type: '观点对比',
            question: 'How did the scientific view of bilingual children change?',
            options: [
              'From fearing confusion to discovering active mental control.',
              'From supporting bilingual schools to banning them.',
              'From studying adults to studying only babies.',
              'From focusing on memory to ignoring brain scans.',
            ],
            answer: 0,
            explanation: '首段对比了20世纪的“混淆担忧”与现代脑成像证实的“双语协同激活与控制”。',
          },
          {
            type: '概念理解',
            question: 'Which of the following is part of "executive control"?',
            options: [
              'Switching tasks and filtering out distractions.',
              'Memorizing every word in a dictionary.',
              'Speaking without ever making a grammar mistake.',
              'Keeping two languages strictly separated.',
            ],
            answer: 0,
            explanation: '第二段界定执行控制包含任务切换、屏蔽干扰和工作记忆。',
          },
          {
            type: '批判性阅读',
            question: 'Why do scientists say bilingualism is not a "magic shortcut"?',
            options: [
              'Because brain scans are unreliable.',
              'Because the brain benefits depend heavily on how frequently speakers switch in daily communication.',
              'Because only children can learn two languages.',
              'Because bilingual people never face memory decline.',
            ],
            answer: 1,
            explanation: '第三段指出神经可塑性的程度取决于日常互动语境与语言切换频率。',
          },
        ],
        microExercises: [
          {
            focus: '核心术语通俗释义（executive control）',
            prompt: '在 B1 文本中，作者保留了专业概念 "executive control"，并通过下一句用 ______ 三个日常行为加以解释。',
            answer: 'switch tasks, filter out distractions, hold facts in working memory',
            hint: '这是二语教学中的“术语支架（Scaffolding）”策略。',
          },
        ],
      },
      B2: {
        round1Draft: `For much of the twentieth century, educational psychologists speculated that raising children with two languages might induce cognitive confusion and delay academic attainment. Contemporary neuroimaging, however, has decisively overturned that assumption. Rather than segregating languages into isolated compartments, the bilingual brain maintains both lexical systems simultaneously active, requiring the prefrontal cortex to continuously negotiate competition between them.

This lifelong exercise in selective attention and inhibition strengthens executive control—the mental architecture governing task switching, conflict monitoring, and working memory. Longitudinal clinical investigations further suggest that habitual bilingualism correlates with enhanced cognitive resilience in later adulthood, postponing the behavioral onset of dementia symptoms by four to five years.

Crucially, researchers caution against framing bilingualism as a miraculous universal shortcut. The magnitude of these neural adaptations depends heavily on interactional context.`,
        round2Final: `For much of the last century, school experts suspected that raising children with two languages might cause mental confusion and slow down school grades. Modern brain scans, however, have clearly overturned that view. Rather than putting languages into isolated boxes, the bilingual brain keeps both language systems active at the same time. This forces the front of the brain to manage constant competition between them.

This lifelong practice in focus strengthens what brain experts call executive control. It is the mental system that guides task switching, conflict tracking, and working memory. Long-term clinical studies further suggest that regular bilingual use links closely to stronger mental resilience in old age. Even when physical brain changes already exist, clear signs of severe memory loss appear four to five years later on average.

Still, experts warn against viewing bilingualism as a magic shortcut. The scale of these brain shifts depends heavily on daily social context. Speakers who switch often between languages in active talks show much stronger awareness of how language works than those who keep each language strictly apart.`,
        glossary: {
          suspect: { pos: 'v.', zh: '怀疑；推测' },
          isolated: { pos: 'adj.', zh: '孤立的；彼此隔离的' },
          selective: { pos: 'adj.', zh: '选择性的' },
          clinical: { pos: 'adj.', zh: '临床的' },
          resilience: { pos: 'n.', zh: '韧性；抗退化恢复力' },
          context: { pos: 'n.', zh: '语境；社会互动环境' },
        },
        questions: [
          {
            type: '细节推理',
            question: 'What is notable about older bilingual adults who already have physical brain changes?',
            options: [
              'They lose their second language immediately.',
              'Visible signs of severe memory decline still appear 4–5 years later on average.',
              'They no longer need executive control.',
              'Brain imaging cannot detect physical changes in them.',
            ],
            answer: 1,
            explanation: '第二段表明即使存在相似的大脑生理退化，双语者的外显症状仍平均推迟 4–5 年，体现“认知储备”。',
          },
          {
            type: '结构功能',
            question: 'What function does the third paragraph serve in the passage?',
            options: [
              'It rejects all findings from the first two paragraphs.',
              'It qualifies the claim by specifying the social conditions under which brain adaptations occur.',
              'It introduces a new medical treatment for memory loss.',
              'It argues that children should only learn one language.',
            ],
            answer: 1,
            explanation: '第三段是典型的学术限定（hedging/qualification），避免过度泛化双语优势。',
          },
        ],
        microExercises: [
          {
            focus: '学术限定语（Importantly / warn against / depends heavily on）',
            prompt: 'Importantly, researchers ______ viewing bilingualism as a magical universal shortcut.',
            answer: 'warn against',
            hint: '表示学术写作中常见的谨慎提醒表达。',
          },
        ],
      },
    },
  },
  {
    id: 'cooling-cities',
    title: '高温城市如何通过建筑设计实现降温',
    englishTitle: 'Designing Cities to Survive Extreme Heat',
    genre: '《卫报》长报道 · 城市规划与气候适应',
    sourceTag: 'Urban Climate Report · B2/C1 原文',
    originalText: `As intensifying heatwaves test metropolitan infrastructure worldwide, urban planners are rethinking the asphalt-dominated geometry that defined twentieth-century cities. Dark, impervious surfaces absorb solar radiation throughout the day and release stored thermal energy long after sunset, trapping dense neighborhoods in persistent nighttime warmth known as the urban heat island effect.

To mitigate this escalating hazard without relying solely on energy-intensive air conditioning, municipal architects are reviving vernacular passive-cooling principles alongside contemporary materials science. Reflective cool roofs, permeable pavements, and continuous tree canopies can collectively lower street-level temperatures by several degrees while dramatically reducing peak electricity demand.

Yet engineering interventions alone rarely guarantee equitable relief. Satellite thermal maps consistently expose stark disparities: lower-income districts frequently inherit fewer parks, sparser shade, and aging buildings that are costly to retrofit. Consequently, climate adaptation is increasingly recognized not merely as an environmental design challenge, but as an urgent question of public health and urban fairness.`,
    levels: {
      A2: {
        round1Draft: `As intensifying heatwaves test city infrastructure around the world, urban planners are rethinking the asphalt surfaces that shaped twentieth-century cities. Dark, impervious roads absorb solar heat all day and release stored thermal energy after sunset, creating the urban heat island effect.

To mitigate this danger without using too much air conditioning, architects combine traditional passive-cooling ideas with modern materials. Reflective roofs, permeable pavements, and continuous tree canopies can lower street temperatures and cut electricity demand.

Yet engineering solutions alone do not guarantee equitable relief because lower-income districts often have fewer parks and older buildings that are expensive to retrofit.`,
        round2Final: `Extreme heatwaves are now a serious problem for big cities around the world. Because of this, city planners are changing how they build streets and buildings. Dark roads and concrete walls take in sunlight all day. After the sun goes down, they slowly let that heat back into the air. This keeps crowded areas hot all night.

People cannot rely only on air conditioners, because they use too much power. Instead, designers are mixing old cooling ideas with new materials. Bright roofs reflect sunlight away from homes. Special stones let rainwater soak into the ground. Rows of street trees give wide shade. Together, these simple steps can cool streets down by several degrees and save energy.

However, smart design alone does not help every neighborhood equally. Maps from space show a clear gap. Poorer areas often have fewer parks, less shade, and older houses that cost a lot to fix. Therefore, keeping cities cool is not just a building problem. It is also about health and fairness for every resident.`,
        glossary: {
          heatwave: { pos: 'n.', zh: '热浪；极端高温天气' },
          reflect: { pos: 'v.', zh: '反射（光线/热量）' },
          shade: { pos: 'n.', zh: '树荫；阴凉处' },
          neighborhood: { pos: 'n.', zh: '街区；社区' },
          gap: { pos: 'n.', zh: '差距；鸿沟' },
          fairness: { pos: 'n.', zh: '公平；公正' },
        },
        questions: [
          {
            type: '因果理解',
            question: 'Why do crowded city areas stay hot at night?',
            options: [
              'Because air conditioners warm the ground.',
              'Because dark roads and walls absorb sunlight and release heat after sunset.',
              'Because street trees trap warm air.',
              'Because rainwater makes roads hotter.',
            ],
            answer: 1,
            explanation: '第一段解释了城市热岛效应的成因：深色路面与墙体白天吸热、夜间放热。',
          },
          {
            type: '细节列举',
            question: 'Which three methods are mentioned in Paragraph 2 to cool streets naturally?',
            options: [
              'Bright roofs, special stones for rainwater, and rows of street trees.',
              'Taller glass towers, wider highways, and bigger fans.',
              'Underground trains, dark paint, and electric cars.',
              'Ice machines, metal roofs, and wider sidewalks.',
            ],
            answer: 0,
            explanation: '第二段分别介绍了反光屋顶、透水铺装和行道树荫三种被动降温方式。',
          },
        ],
        microExercises: [
          {
            focus: '连词衔接（Because of this / Instead / Therefore）',
            prompt: 'People cannot rely only on air conditioners. ______, designers are mixing old cooling ideas with new materials.',
            answer: 'Instead',
            hint: '表示“取而代之的是”。',
          },
        ],
      },
      B1: {
        round1Draft: `As intensifying heatwaves test metropolitan infrastructure worldwide, city planners are rethinking the asphalt surfaces that shaped twentieth-century cities. Dark, impervious surfaces absorb solar radiation all day and release thermal energy after sunset, creating the urban heat island effect.

To mitigate this growing danger without relying solely on energy-intensive air conditioning, architects combine traditional passive-cooling ideas with modern materials. Reflective roofs, permeable pavements, and tree canopies can lower street temperatures while reducing peak electricity demand.

Yet engineering solutions alone rarely ensure equitable relief. Satellite thermal maps expose clear disparities: lower-income districts inherit fewer parks and aging buildings that are costly to retrofit.`,
        round2Final: `Stronger heatwaves now put heavy strain on city systems around the world. Because of this, urban planners are rethinking how modern cities are built. Dark roads and flat concrete soak up sunlight all day and release stored heat long after sunset. This traps busy areas in warm night air, a problem known as the urban heat island effect.

To cut this growing risk without relying only on heavy air coolers, city designers are mixing classic natural cooling methods with new materials. Bright cool roofs bounce sunlight away. Porous roads let rain soak into the ground, and street trees offer wide shade. Together, these steps can cool streets by several degrees while cutting peak power use.

However, smart building design alone rarely brings equal relief to all residents. Heat maps from space reveal a sharp divide. Poorer districts often have fewer parks, less tree shade, and older homes that cost too much to upgrade. Therefore, fighting city heat is not just a design task. It is also an urgent issue of public health and social fairness.`,
        glossary: {
          urban: { pos: 'adj.', zh: '城市的；都市的' },
          release: { pos: 'v.', zh: '释放；排出' },
          porous: { pos: 'adj.', zh: '多孔透水的' },
          peak: { pos: 'adj./n.', zh: '高峰期的；峰值' },
          divide: { pos: 'n.', zh: '鸿沟；分化差距' },
          upgrade: { pos: 'v.', zh: '改造升级' },
        },
        questions: [
          {
            type: '概念理解',
            question: 'What is the "urban heat island effect"?',
            options: [
              'An island where no trees can grow.',
              'Warm night air trapped in cities because dark surfaces release stored daytime heat.',
              'Heat created solely by electric buses.',
              'A method for building cool roofs.',
            ],
            answer: 1,
            explanation: '第一段末句清晰定义了热岛效应。',
          },
          {
            type: '深层主旨',
            question: 'Why does the author say fighting city heat is also a question of social fairness?',
            options: [
              'Because everyone prefers air conditioning.',
              'Because lower-income areas tend to have less shade, fewer parks, and older buildings.',
              'Because satellite maps are expensive to produce.',
              'Because parks use too much electricity.',
            ],
            answer: 1,
            explanation: '第三段通过卫星热力图揭示低收入社区降温资源匮乏的公平问题。',
          },
        ],
        microExercises: [
          {
            focus: '降级改写（mitigate → reduce / retrofit → upgrade）',
            prompt: '将原文 B2/C1 级动词 "retrofit" 改写为 B1 级常用词：older buildings that cost too much to ______.',
            answer: 'upgrade',
            hint: '表示翻新升级旧建筑。',
          },
        ],
      },
      B2: {
        round1Draft: `As intensifying heatwaves test metropolitan infrastructure worldwide, urban planners are rethinking the asphalt-dominated geometry that defined twentieth-century cities. Dark, impervious surfaces absorb solar radiation throughout the day and release stored thermal energy long after sunset, trapping dense neighborhoods in persistent nighttime warmth known as the urban heat island effect.

To mitigate this escalating hazard without relying solely on energy-intensive air conditioning, municipal architects are reviving vernacular passive-cooling principles alongside contemporary materials science. Reflective cool roofs, permeable pavements, and continuous tree canopies can lower street temperatures while dramatically reducing peak electricity demand.

Yet engineering interventions alone rarely guarantee equitable relief. Satellite thermal maps expose stark disparities in lower-income districts.`,
        round2Final: `As stronger heatwaves strain city networks around the world, urban planners are rethinking the concrete-heavy layout of last-century cities. Dark, solid surfaces absorb sunlight all day and release stored heat long after sunset. This traps dense districts in steady night warmth, a trend known as the urban heat island effect.

To reduce this growing risk without relying solely on heavy air cooling, city architects are reviving classic natural-cooling ideas alongside modern materials. Reflective roofs, water-draining roads, and linked tree shade can lower street heat by several degrees while sharply cutting peak power demand.

Yet technical fixes alone rarely deliver fair relief across every district. Space heat maps consistently reveal sharp gaps: poorer areas often have fewer parks, thinner tree cover, and older homes that cost a lot to upgrade. Consequently, adapting to extreme heat is now viewed not merely as a design challenge, but as an urgent question of public health and urban fairness.`,
        glossary: {
          infrastructure: { pos: 'n.', zh: '基础设施' },
          absorb: { pos: 'v.', zh: '吸收' },
          reflective: { pos: 'adj.', zh: '反光的；反射热量的' },
          consistently: { pos: 'adv.', zh: '一贯地；持续一致地' },
          consequently: { pos: 'adv.', zh: '因此；结果' },
          adapt: { pos: 'v.', zh: '适应；调整应对' },
        },
        questions: [
          {
            type: '细节理解',
            question: 'How do modern city architects avoid relying solely on air conditioning?',
            options: [
              'By combining traditional natural-cooling ideas with modern materials like reflective roofs and tree cover.',
              'By banning concrete buildings after sunset.',
              'By moving residents out of dense neighborhoods.',
              'By cutting off peak electricity during summer.',
            ],
            answer: 0,
            explanation: '第二段说明建筑师将传统被动降温智慧与现代材料结合。',
          },
          {
            type: '逻辑关系',
            question: 'What role does "Yet" at the beginning of Paragraph 3 play?',
            options: [
              'It adds another technical cooling method.',
              'It pivots from engineering solutions to social inequality in heat protection.',
              'It summarizes satellite technology.',
              'It disagrees with the existence of heatwaves.',
            ],
            answer: 1,
            explanation: 'Yet 引出从“工程技术视角”转向“社会公平与公共健康视角”的关键转折。',
          },
        ],
        microExercises: [
          {
            focus: '递进结构（not merely ... but as ...）',
            prompt: 'Adapting to extreme heat is viewed ______ an environmental design task, ______ an urgent question of public health.',
            answer: 'not merely as ... but as',
            hint: '学术评论中高频使用的强调递进句式。',
          },
        ],
      },
    },
  },
];
