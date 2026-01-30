import { Level } from "@/types/platform";
const placeholderThumbnail = '/placeholder.svg';

export const level3: Level = {
  id: 3,
  name: "Non-Negotiable Rules - Your Program's Boundaries",
  description:
    "What boundaries must exist for the program to function?",
  learningProgress: 0,
  executionProgress: 0,
  isUnlocked: false,
  isCompleted: false,
  completionCriteria: [
    "5-10 non-negotiable rules clearly written",
    "Each rule has clear consequences",
    "Rules connect to foundation statement",
    "Draft resident handbook outline complete",
  ],
  whatYoureBuilding:
    "You're designing a program model that serves residents effectively while attracting the funding needed to sustain operations. This is where mission meets business strategy.",
  whyThisMatters:
    "Programs that can't attract funding eventually close. Programs that sacrifice mission for funding lose their purpose. This level teaches you to design for both impact and sustainability.",
  lessons: [
    {
      id: "3-1",
      title: "The Purpose of Rules",
      description:
        "Identify the one binary, observable rule that protects your ability to deliver your Level 2 measurable outcomes.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v3-1-1",
          url: "#coming-soon",
          title: "Choose Your One Rule",
          duration: "4 min",
          description:
            "Learn how to identify the single rule that protects your program's ability to deliver transformation.",
          transcript: `
            Programs don't fail because of bad people. They fail because of missing boundaries.
            You've defined success in Level 2. Now you protect it with ONE rule.
            Not ten rules. Not a handbook full of policies. ONE rule that protects your ability to deliver the measurable outcomes you promised.
            Here's how to choose it:
            Ask yourself: "What single behavior, if allowed, would destroy my ability to deliver my Level 2 outcomes?"
            Not what annoys you. Not what you prefer. What would make it impossible to keep your measurable promise?
            Watch these examples:
            Example 1:
            Level 2 outcome: "Residents save $2,000 in 12 months"
            Rule that protects it: "Pay program fee by the 5th of each month"
            Why: If they can't manage one monthly payment, they won't build savings discipline.
            Example 2:
            Level 2 outcome: "Maintain employment for 6 consecutive months"
            Rule that protects it: "Attend weekly accountability meeting"
            Why: Without weekly check-ins, employment challenges go unaddressed until it's too late.
            Example 3:
            Level 2 outcome: "Pass all drug tests for 6 months"
            Rule that protects it: "No drugs or alcohol on property"
            Why: Can't maintain sobriety if the environment enables use.
            See the connection?
            Your rule isn't arbitrary. It's structural. It protects the transformation you promised.
            Your rule must be:
            Binary (either they follow it or they don't—no gray area)
            Observable (you can verify compliance)
            Enforceable (you can actually enforce it within 24 hours)
            Here are examples of GOOD rules:
            ✓ "No drugs or alcohol on property"
            ✓ "Attend weekly case management meeting"
            ✓ "Pay program fee by the 5th of each month"
            ✓ "Complete assigned chores by Friday 6 PM"
            ✓ "No overnight guests without 24-hour advance approval"
            Here are examples of BAD rules:
            ✗ "Be respectful" - Not binary. Respect is subjective.
            ✗ "Try your best" - Not observable. Can't verify effort.
            ✗ "Have a positive attitude" - Not enforceable. Attitude is internal.
            ✗ "Keep the house clean" - Not binary. What counts as clean?
            Your turn.
            Complete this sentence:
            "The one rule that protects my ability to deliver my Level 2 outcomes is: ___________"
            Make it binary. Make it observable. Make it directly tied to your measurable promise.
            Submit your rule in the app.
            Next lesson.
          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What boundary am I afraid to set because I don't want to seem harsh?",
            context:
              `
              There's probably a rule you know you need but you're avoiding.
              Maybe it's about substances.
              Maybe it's about money.
              Maybe it's about attendance.

              What boundary are you scared to draw? Why?
              `,
            guidance:
              `Write about the fear of being seen as strict or unkind.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r3-1-1",
          title: "Rule Selection Worksheet",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-1-2",
          title: "Binary vs. Subjective Rules Reference",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-1-3",
          title: "Common Program Rules by Type",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Choose Your One Rule",
        instructions:
          `Write your one rule. Make it binary (yes/no), observable (camera could verify), and enforceable (you can actually follow through).
          `,
        submissionTypes: ["text"],
        placeholder: "Submit your one rule here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "3-2",
      title: "Identifying Your Non-Negotiables",
      description:
        "Create a two-sentence enforcement script that allows you to uphold your rule without apology, explanation, or negotiation.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v3-2-1",
          url: "#coming-soon",
          title: "Write Your Enforcement Script",
          duration: "4 min",
          description:
            "Master the art of neutral enforcement by using a simple two-sentence script without adding extra words.",
          transcript: `
            You have your rule. Now you need a script to enforce it.
            Most programs fail at enforcement because they add too many words.
            They apologize. They explain. They justify. They negotiate. They turn "no" into a 20-minute conversation.
            Here's your enforcement script. Memorize it:
            "That broke the [rule name]. You know the consequence."
            That's it. Two sentences. Then stop talking.
            Watch how this works in real situations:
            Scenario 1:
            Resident shows up 20 minutes late to mandatory weekly meeting.
            ❌ WEAK ENFORCEMENT:
            "I know you're really busy and I understand life happens, but we need you to be on time because it disrupts the whole group when people come in late and honestly I hate having to bring this up but the rule is..."
            ✅ STRONG ENFORCEMENT:
            "That broke the attendance rule. You know the consequence."
            [Silence. End of conversation.]
            Scenario 2:
            Resident's program fee is 3 days late.
            ❌ WEAK ENFORCEMENT:
            "I'm so sorry to bother you about this, but I noticed your payment is late. Is everything okay? Do you need help? Maybe we can work something out this time?"
            ✅ STRONG ENFORCEMENT:
            "That broke the payment deadline rule. You know the consequence."
            [Silence. End of conversation.]
            See the difference?
            No apology. No explanation. No justification. No negotiation.
            The rule exists. They knew it. They broke it. There's a consequence.
            This isn't mean. This is structural.
            When you add words, you're saying the rule is negotiable. When you hold the script, you're saying the structure is solid.
            Here's your action:
            Write your enforcement script using this exact template:
            "That broke the [your rule name]. You know the consequence."
            Then practice saying it out loud 10 times without adding ANY extra words.
            No "I'm sorry but..."
            No "You know I don't like doing this..."
            No "Let me explain why..."
            Just the script. Nothing more.
            Submit your script in the app.
            Next.
          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "Why do I feel like I need to explain or apologize when enforcing a boundary?",
            context:
              `When you imagine saying "That broke the rule. You know the consequence," what emotion comes up?
              Guilt? Fear of rejection? Worry about being seen as cold?
              `,
            guidance:
              `
              Write about why neutral enforcement feels harsh to you—even when it's protecting the structure that serves residents.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r3-2-1",
          title: "Enforcement Script Template",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-2-2",
          title: "What NOT to Add to Your Script",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-2-3",
          title: "Enforcement Role-Play Scenarios",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Write Your Enforcement Script",
        instructions:
          `Write your enforcement script using this exact template: "That broke the [your rule name]. You know the consequence."
            Practice saying it out loud ten times without adding ANY extra words.
          `,
        submissionTypes: ["text"],
        placeholder: "Submit your enforcement script (2 sentences max) here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "3-3",
      title: "Writing Clear, Enforceable Rules",
      description:
        "Define clear, specific consequences for rule violations that are pre-announced, consistent, and immediate.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v3-3-1",
          url: "#coming-soon",
          title: "Define the Consequence",
          duration: "4 min",
          description:
            "Learn how to create enforceable consequences that residents know in advance and you can implement within 24 hours.",
          transcript: `
            A rule without a consequence is a suggestion.
            Your consequence must be three things:
            1. PRE-ANNOUNCED - Residents know it before they break the rule
            2. CONSISTENT - Same consequence every time, for every person
            3. IMMEDIATE - Enforced within 24 hours of the violation
            Watch how this works:
            Rule: "No drugs or alcohol on property"
            Consequence: "Immediate program exit"
            Rule: "Attend weekly meeting"
            Consequence:
            1st miss: Written warning
            2nd miss: Program review meeting
            3rd miss: 30-day notice to exit
            Rule: "Pay program fee by the 5th"
            Consequence:
            Paid 6th-10th: $25 late fee
            Not paid by 10th: Program review
            Not paid by 15th: 30-day exit notice
            See the pattern?
            Consequences are specific. Residents know exactly what happens if they break the rule.
            No surprises. No "we'll figure it out." No case-by-case decisions.
            The rule exists. The consequence exists. You enforce both.
            Here's what makes a consequence enforceable:
            ✓ Specific - Not "there will be consequences" but "this exact thing happens"
            ✓ Realistic - You can actually enforce it (don't threaten consequences you won't follow through on)
            ✓ Proportional - Fits the severity of the rule
            ✓ Equal - Applied the same way for everyone, no exceptions
            Your turn.
            Define the consequence for breaking your rule.
            If it's a zero-tolerance rule (like violence or drug dealing), the consequence is immediate exit.
            If it's a three-strike rule (like attendance or chores), define what happens at strike 1, strike 2, and strike 3.
            If it's a financial rule (like late payment), define the financial consequence.
            Make it specific. Make it something you'll actually enforce.
            Submit your consequence in the app.
            Almost done.
          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What consequence am I afraid to actually enforce? Why?",
            context:
              `Maybe it's exit from the program.
              Maybe it's a financial penalty.
              Maybe it's loss of a privilege.
              What consequence do you know you need but you're scared to follow through on?
              What are you afraid will happen if you enforce it?

              `,
            guidance:
              `Write about the fear of being the person who makes someone leave.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r3-3-1",
          title: "Consequence Definition Worksheet",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-3-2",
          title: "Consequence Examples by Rule Type",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-3-3",
          title: "24-Hour Enforcement Protocol",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Define the Consequence",
        instructions:
          `Write your consequence. Must be: pre-announced, consistent, immediate (within 24 hours).
            Examples: immediate exit, three-strike system, financial penalty\
          `,
        submissionTypes: ["text"],
        placeholder: "Submit your consequence with timing here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "3-4",
      title: "The Resident Handbook Foundation",
      description:
        "Practice neutral enforcement in three different scenarios using only your script—no emotion, no negotiation, no exceptions.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v3-4-1",
          url: "#coming-soon",
          title: "Practice Neutral Enforcement",
          duration: "5 min",
          description:
            "Record yourself enforcing your rule without adding apologetic or emotional language in three challenging scenarios.",
          transcript: `
            You have the rule. You have the script. You have the consequence.
            Now comes the hardest part: enforcing without emotion.
            Most people fail here. When it's time to enforce, they:
            Add apologetic words
            Show guilt or anger
            Negotiate or soften
            Make exceptions "just this once"
            That's how rules become suggestions.
            Neutral enforcement looks like this:
            No emotion. Not angry. Not apologetic. Just factual.
            No negotiation. They broke the rule. The consequence applies.
            No exceptions. Same rule, same consequence, every time, for everyone.
            Listen to the difference:
            EMOTIONAL ENFORCEMENT:
            "I'm really disappointed in you. You knew this rule and you broke it anyway. I don't understand why you would do this to yourself. This is your future we're talking about."
            NEUTRAL ENFORCEMENT:
            "That broke the attendance rule. You know the consequence."
            See it?
            One is about YOUR feelings. One is about THE STRUCTURE.
            Enforcement isn't personal. It's structural.
            The rule exists to protect the program's ability to deliver transformation. When residents break it, you enforce it. Not because you're angry. Not because you're disappointed. Because the structure requires it.
            Here's your final action for Level 3:
            Practice neutral enforcement.
            Record yourself enforcing your rule in 3 different scenarios:
            Resident apologizes and begs for grace
            Resident argues the rule is unfair
            Resident ignores you and walks away
            In ALL 3 scenarios, use ONLY your 2-sentence script.
            No additions. No emotion. No negotiations.
            Submit your 3 recordings in the app.
            That's Level 3 complete.
            You now know how to set a boundary and enforce it without apology.
            This protects everything you're building.

          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What will people think of me when I enforce rules without softening them?",
            context:
              `You're about to become the person who holds boundaries neutrally.
              Some people will call you strict.
              Some will call you cold.
              Some will say you don't care.
              What judgment are you most afraid of? Why does it matter so much what they think?
              `,
            guidance:
              `Write about the fear of being misunderstood when you enforce structure.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r3-4-1",
          title: "Neutral Enforcement Practice Scenarios",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-4-2",
          title: "Enforcement Body Language & Tone Guide",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-4-3",
          title: "Enforcement Documentation Template",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Practice Neutral Enforcement",
        instructions:
          `Record yourself enforcing the rule in three scenarios using your script. Each recording 30-60 seconds. No emotion. No negotiation. No exceptions.
          `,
        submissionTypes: ["file"],
        placeholder: "Upload your enforcement recordings...",
        required: true,
        acceptedFileTypes: [
          "audio/*",
          "video/*",
          ".mp3",
          ".mp4",
          ".m4a",
          ".wav",
          ".webm",
        ],
        minFiles: 3,
        maxFiles: 3,
      },
    },
    {
      id: "3-5",
      title: "Level 3 Complete",
      description:
        "Reflect on your journey through Level 3 and confirm you're ready for Level 4. Your boundary is now clear and you can enforce it without apology.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        // insert cute animation here
      ],
      objectives: [
        "Lesson 3.1: Chosen ONE binary, observable rule tied to Level 2 outcomes",
        "Lesson 3.2: Written 2-sentence enforcement script with zero additions",
        "Lesson 3.3: Defined specific consequence (1st, 2nd, 3rd violation if applicable)",
        "Lesson 3.4: Practiced and recorded neutral enforcement in 3 scenarios",
      ],
      keyTakeaways: [
        "Your program has one unbreakable rule that protects measurable outcomes",
        "You can enforce boundaries in 2 sentences without apology or negotiation",
        "Consequences are pre-announced, consistent, and immediate",
        "Neutral enforcement protects the structure that serves residents",
      ],
      resources: [
        {
          id: "r3-5-1",
          title: "Level 3 Completion Certificate",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r3-5-2",
          title: "Level 4 Preview Guide",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "20 min",
      completionChecklist: {
        heading: "Level 3 Completion Checklist",
        readyWhenLabel: "You are ready for Level 4 when:",
        readyWhen: `You can state your rule, enforce it in 2 sentences, and implement the consequence within 24 hours—without guilt, negotiation, or softening.`,
        items: [
          "One enforceable rule that protects measurable outcomes from Level 2",
          "Enforcement script delivered in under 10 seconds with no apologies",
          "Consequence that can be implemented within 24 hours",
          "Three enforcement recordings with neutral tone and no additions",
        ],
      },
      useJournalEntry: true,
      journalPrompts: {
        title: "Final Reflection",
        introduction:
          "Go to your electronic journal and reflect on completing Level 3:",
        prompts: [
          {
            question:
              "Now that I have one unbreakable rule, what does that change about how I see my role as a leader?",
            context: `
                You went from:
                Level 1: "I want to help people" (your story and foundation)
                Level 2: "Here's what success looks like" (measurable outcomes)
                Level 3: "Here's the boundary that protects that success" (one rule)
                How does it feel to be the person who holds the line?
                Does setting and enforcing this boundary make you feel more like a leader—or more isolated?
                Does it feel empowering to have structure—or scary to be responsible for enforcing it?
              `,
            guidance:
              "Write about what it means to protect transformation through boundaries.",
          },
        ],
      },
    },
  ],
  executionTasks: [
    {
      id: "e3-1",
      title: "Submit Your One Rule",
      description:
        "Write your one binary, observable, enforceable rule that protects your Level 2 outcomes.",
      proofType: "text",
      linkedLessonId: "3-1",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e3-2",
      title: "Submit Your Enforcement Script",
      description:
        'Write your 2-sentence enforcement script: "That broke the [rule]. You know the consequence."',
      proofType: "text",
      linkedLessonId: "3-2",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e3-3",
      title: "Submit Your Consequence Definition",
      description:
        "Define the specific consequence for breaking your rule (immediate exit, three-strike system, or financial penalty).",
      proofType: "text",
      linkedLessonId: "3-3",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e3-4",
      title: "Submit Neutral Enforcement Recordings",
      description:
        "Record yourself enforcing your rule in 3 scenarios using only your script. Each recording 30-60 seconds.",
      proofType: "file",
      linkedLessonId: "3-4",
      isCompleted: false,
      status: "not_started",
    },
  ],
};
