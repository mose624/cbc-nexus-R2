/* CBE Nexus AI Academy — differentiated module study layer.
   Adds level-specific learning outcomes, guided practice and mastery checks
   to the six AI Foundations modules without replacing the existing textbook text. */
(function () {
  "use strict";
  const engine = window.CBENexusAIEnhanced;
  if (!engine || typeof engine.makeLongNotes !== "function") return;
  const base = engine.makeLongNotes;

  const modules = [
    {
      outcomes: "Define AI accurately; distinguish rule-based software from learned models; map an AI system from user need to accountable action; evaluate whether AI is appropriate for a task.",
      practice: "Choose an everyday AI feature. Draw its input–model–output–review workflow. Label which parts are observed facts and which are assumptions. Give one conventional, non-AI alternative.",
      challenge: "Compare two proposed solutions to the same problem: a deterministic rule-based system and a learned model. Defend the choice using reliability, cost, explainability, data needs and consequences of error.",
      evidence: "A labelled system map, a six-question product audit and a 150–250 word recommendation."
    },
    {
      outcomes: "Explain the machine-learning pipeline; distinguish supervised, unsupervised and reinforcement learning; identify features, labels and leakage; interpret evaluation metrics and generalisation.",
      practice: "Create a small fictional labelled dataset. Identify its features and target, describe a fair train/test split, and record at least three possible data-quality problems.",
      challenge: "Design an evaluation plan for an imbalanced classification task. Select precision, recall and an appropriate baseline; explain the costs of false positives and false negatives and how subgroup performance will be checked.",
      evidence: "A data dictionary, pipeline diagram, confusion matrix calculations and a short evaluation report."
    },
    {
      outcomes: "Describe neural-network layers and training at a conceptual level; explain tokens and next-token prediction; distinguish generation from verification; assess prompts, retrieval and hallucination risks.",
      practice: "Ask a generative tool to explain a curriculum concept at two different levels. Extract three factual claims, verify each against trusted material and correct any unsupported statement.",
      challenge: "Design a retrieval-grounded question-answering workflow for a set of approved learning documents. Specify chunking, source display, relevance checks, refusal behaviour when evidence is missing and a human evaluation protocol.",
      evidence: "Two prompt versions, a claim-verification table and a one-page grounded-answer workflow."
    },
    {
      outcomes: "Classify common AI applications; select a tool based on task requirements; design a human-reviewed workflow; measure whether AI improves quality, time or accessibility.",
      practice: "Map one repetitive task into steps. Mark the steps where AI may assist, where a person must decide, and where automation is unnecessary. Estimate time before and after a small trial.",
      challenge: "Build a comparative tool-selection matrix using task fit, accuracy, privacy, accessibility, cost, integration, auditability and exit options. Propose a limited pilot with measurable success and stop criteria.",
      evidence: "A workflow map, tool-selection matrix and before/after measurement plan."
    },
    {
      outcomes: "Recognise hallucination, bias, privacy and security risks; interpret error types; assess meaningful human oversight; apply a repeatable verification and escalation process.",
      practice: "Audit a non-sensitive AI-generated answer. Verify its claims, date, calculations and sources. Record one possible affected group and one safeguard.",
      challenge: "Conduct a structured risk assessment across data collection, model development, deployment and monitoring. Include misuse scenarios, access controls, subgroup testing, incident response and an appeal or correction route.",
      evidence: "A risk register with likelihood, impact, mitigation, owner and residual risk, plus a verified output audit."
    },
    {
      outcomes: "Define a bounded user problem; plan an AI project lifecycle; create test cases and a rubric; evaluate results; document limitations and future improvements.",
      practice: "Draft a low-risk project brief with user, problem, baseline, input, output, human approval point and three measurable success criteria. Test a paper prototype with five examples.",
      challenge: "Develop a reproducible pilot plan with at least ten test cases, baseline comparison, acceptance thresholds, privacy review, cost estimate, monitoring plan, fallback and deployment stop conditions.",
      evidence: "A project brief, workflow diagram, test log, evaluation table, risk checklist and reflective report."
    }
  ];

  const levelGuidance = {
    basic: {
      heading: "FOUNDATION PATH — BUILD UNDERSTANDING",
      instruction: "Work slowly through the explanations. Define each new term in your own words, use the examples before attempting the questions, and explain the main idea to another learner without reading.",
      task: "Complete the guided practice and produce the evidence listed below. Aim for clear explanations rather than technical jargon."
    },
    intermediate: {
      heading: "APPLICATION PATH — USE AND EXPLAIN",
      instruction: "Connect the concepts to a realistic classroom, workplace or community example. Show your reasoning, compare alternatives and use evidence to justify your decisions.",
      task: "Complete the guided practice, then add a labelled example, calculation or comparison that demonstrates how the concept works in context."
    },
    advanced: {
      heading: "ADVANCED PATH — ANALYSE AND DESIGN",
      instruction: "Interrogate assumptions, identify edge cases and evaluate trade-offs. Where possible, quantify performance, specify constraints and distinguish evidence from opinion.",
      task: "Complete the challenge task and submit a defensible design or evaluation. State limitations, risks, success thresholds and what evidence would change your conclusion."
    }
  };

  engine.makeLongNotes = function (slug, course, module, level) {
    const original = base.apply(this, arguments);
    if (slug !== "ai-foundations" || typeof original !== "string") return original;
    const index = course && Array.isArray(course.modules) ? course.modules.indexOf(module) : -1;
    if (index < 0 || !modules[index]) return original;
    const detail = modules[index];
    const selected = levelGuidance[String(level || "basic").toLowerCase()] || levelGuidance.basic;
    return original + "\n\n# MODULE LEARNING PATH AND MASTERY TASKS\n\n## Learning outcomes\nBy the end of this module, you should be able to:\n" +
      detail.outcomes.split("; ").map(item => "- " + item).join("\n") +
      "\n\n## " + selected.heading + "\n" + selected.instruction + "\n\n" + selected.task +
      "\n\n## Guided practice\n" + detail.practice +
      "\n\n## " + (String(level || "basic").toLowerCase() === "advanced" ? "Challenge investigation" : "Apply your learning") +
      "\n" + (String(level || "basic").toLowerCase() === "advanced" ? detail.challenge : "Use the module ideas to complete this task: " + detail.practice) +
      "\n\n## Required evidence for your learning portfolio\n" + detail.evidence +
      "\n\n## Mastery self-check\nBefore moving on, confirm that you can explain the key terms without copying; apply the ideas to a new example; identify at least one limitation or risk; justify a decision with evidence; and explain when human review is needed. If any statement is difficult, revisit the relevant section and improve your portfolio evidence.\n";
  };
  window.CBENexusAIModuleDepth = { edition: "Differentiated module study layer 1", modules: modules.length };
})();